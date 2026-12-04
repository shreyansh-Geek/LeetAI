import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from langchain_core.messages import HumanMessage, SystemMessage
from pydantic import BaseModel

from app.ai.llm import invoke_tutor_llm
from app.core.security import get_current_user
from app.repositories.course_repository import CourseRepository
from app.services.qdrant_rag_service import (
    count_course_chunks,
    index_course_in_qdrant,
    retrieve_course_chunks,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/tutor", tags=["AI Tutor"])
course_repo = CourseRepository()


class TutorHistoryItem(BaseModel):
    role: str
    text: str


class TutorAskRequest(BaseModel):
    course_id: str
    question: str
    module_index: Optional[int] = None
    history: List[TutorHistoryItem] = []


@router.get("/status/{course_id}")
async def get_tutor_status(
    course_id: str,
    current_user: dict = Depends(get_current_user),
):
    course = await course_repo.get_course_by_id(course_id, str(current_user["_id"]))
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    chunks = await count_course_chunks(course_id)
    return {"course_id": course_id, "indexed": chunks > 0, "chunk_count": chunks}


@router.post("/index/{course_id}")
async def index_course(
    course_id: str,
    current_user: dict = Depends(get_current_user),
):
    user_id = str(current_user["_id"])
    course = await course_repo.get_course_by_id(course_id, user_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    chunk_count = await index_course_in_qdrant(course)
    await course_repo.mark_course_rag_indexed(course_id, user_id, chunk_count)
    return {"course_id": course_id, "indexed": True, "chunk_count": chunk_count}


@router.post("/ask")
async def ask_tutor(
    req: TutorAskRequest,
    current_user: dict = Depends(get_current_user),
):
    user_id = str(current_user["_id"])
    course = await course_repo.get_course_by_id(req.course_id, user_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    # Auto-index on first question if this course is not yet in Qdrant Cloud
    existing_chunks = await count_course_chunks(req.course_id)
    if existing_chunks == 0:
        logger.info("Auto-indexing course %s into Qdrant Cloud...", req.course_id)
        indexed_count = await index_course_in_qdrant(course)
        await course_repo.mark_course_rag_indexed(req.course_id, user_id, indexed_count)

    # Retrieve relevant chunks (module-scoped first, then fallback to full course if sparse)
    chunks = await retrieve_course_chunks(
        course_id=req.course_id,
        query=req.question,
        module_index=req.module_index,
        top_k=6,
    )
    if req.module_index is not None and len(chunks) < 3:
        course_wide = await retrieve_course_chunks(
            course_id=req.course_id,
            query=req.question,
            module_index=None,
            top_k=6,
        )
        seen_texts = {c["text"] for c in chunks}
        for c in course_wide:
            if c["text"] not in seen_texts:
                chunks.append(c)

    context_blocks = []
    for i, c in enumerate(chunks[:6], start=1):
        context_blocks.append(
            f"[Source {i} | {c['source_type']} | Module: {c['module_title']} | {c['source_title']}]\n"
            f"{c['text']}"
        )
    context_str = "\n\n---\n\n".join(context_blocks) or "No indexed course context found."

    recent_history = "\n".join(
        f"{h.role.capitalize()}: {h.text}" for h in req.history[-6:]
    )

    system_prompt = f"""
You are LeetAI's Context-Aware Personalized Tutor for the course "{course.get('title', 'Course')}".

STRICT GROUNDING RULES:
1. Answer the learner's question using ONLY the retrieved course context below (video transcripts, module descriptions, and study notes).
2. If the context does not contain enough information to fully answer, state clearly what is covered in the curated course materials and what is not covered, rather than making up facts about the videos.
3. Reference the relevant module or video title naturally when helpful.
4. Keep explanations clear, pedagogical, and well-formatted (short paragraphs, bullet points, or concise code snippets when appropriate).

RETRIEVED COURSE CONTEXT:
{context_str}
""".strip()

    user_prompt = (
        f"RECENT CONVERSATION:\n{recent_history}\n\nLEARNER QUESTION:\n{req.question}"
        if recent_history
        else f"LEARNER QUESTION:\n{req.question}"
    )

    answer = await invoke_tutor_llm(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_prompt),
        ]
    )

    # Deduplicate source citations
    sources = []
    seen_sources = set()
    for c in chunks[:6]:
        key = (c["source_title"], c["source_url"], c["source_type"])
        if key not in seen_sources:
            seen_sources.add(key)
            sources.append(
                {
                    "title": c["source_title"],
                    "url": c["source_url"],
                    "type": c["source_type"],
                    "moduleTitle": c["module_title"],
                }
            )

    return {
        "answer": answer,
        "sources": sources,
    }