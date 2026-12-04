import logging
from typing import Any

from app.ai.llm import invoke_course_llm
from app.ai.parsers import extract_json_block
from app.services.transcript_service import fetch_module_transcripts

logger = logging.getLogger(__name__)


def _build_materials_prompt(
    course_title: str,
    module: dict[str, Any],
    enriched_videos: list[dict[str, Any]],
) -> str:
    video_context_parts = []
    for i, vid in enumerate(enriched_videos, start=1):
        transcript_excerpt = (vid.get("transcript") or "")[:3500]
        video_context_parts.append(
            f"Video {i}: {vid.get('title', '')}\n"
            f"URL: {vid.get('url', '')}\n"
            f"Reason Chosen: {vid.get('whyChosen', '')}\n"
            f"Transcript Excerpt: {transcript_excerpt or 'Not available'}"
        )

    videos_block = "\n\n---\n\n".join(video_context_parts) or "No videos assigned."
    outcomes_block = "\n".join(f"- {o}" for o in (module.get("outcomes") or []))

    return f"""
You are LeetAI, an expert curriculum designer and educator.
Generate structured, high-value study materials for ONE course module based on its
outcomes and curated YouTube video transcripts.

COURSE TITLE: {course_title}
MODULE TITLE: {module.get("title", "")}
MODULE DESCRIPTION: {module.get("description", "")}
DURATION: {module.get("duration", "")}
LEARNING OUTCOMES:
{outcomes_block}

CURATED VIDEOS & TRANSCRIPT EXCERPTS:
{videos_block}

OUTPUT STRICT JSON with this EXACT schema:
{{
  "summary": "2-4 sentence executive summary of this module",
  "notes": "Well-structured study notes in Markdown (use ## headings, bullet points, and short code/concept examples covering every learning outcome)",
  "flashcards": [
    {{
      "front": "Clear concept or interview question",
      "back": "Concise, accurate answer"
    }}
  ],
  "quiz": [
    {{
      "question": "Multiple-choice question testing applied understanding",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Brief explanation of why this option is correct"
    }}
  ],
  "assignment": {{
    "title": "Practical hands-on mini-project or exercise title",
    "description": "Clear problem statement applying the module's outcomes",
    "deliverables": ["Deliverable 1", "Deliverable 2", "Deliverable 3"],
    "estimatedTime": "e.g. 2-3 hours"
  }}
}}

RULES:
- Include 6 to 8 flashcards.
- Include exactly 5 quiz questions, each with 4 options and valid 0-based correctIndex (0..3).
- Ground the notes, flashcards, and quiz directly in the module outcomes and video transcripts where available.
- Return ONLY valid JSON. No extra text outside the JSON object.
""".strip()


async def generate_module_materials(
    course: dict[str, Any],
    module_index: int,
) -> dict[str, Any]:
    modules = course.get("modules") or []
    if module_index < 0 or module_index >= len(modules):
        raise IndexError("Module index out of range")

    module = modules[module_index]
    videos = module.get("videos") or []

    # Fetch transcripts so notes & quizzes reflect the actual videos
    enriched_videos = await fetch_module_transcripts(videos, max_chars_per_video=4000)

    prompt = _build_materials_prompt(
        course_title=course.get("title") or "Course",
        module=module,
        enriched_videos=enriched_videos,
    )

    raw = await invoke_course_llm(prompt)
    parsed = extract_json_block(raw)

    if not isinstance(parsed, dict) or not parsed.get("notes"):
        raise ValueError("Invalid study materials JSON returned by LLM")

    # Normalize & validate quiz correctIndex bounds
    cleaned_quiz = []
    for q in parsed.get("quiz") or []:
        options = q.get("options") or []
        if len(options) < 2:
            continue
        idx = int(q.get("correctIndex", 0) or 0)
        if idx < 0 or idx >= len(options):
            idx = 0
        cleaned_quiz.append(
            {
                "question": str(q.get("question", "")),
                "options": [str(o) for o in options],
                "correctIndex": idx,
                "explanation": str(q.get("explanation", "")),
            }
        )

    return {
        "summary": str(parsed.get("summary", "")),
        "notes": str(parsed.get("notes", "")),
        "flashcards": [
            {"front": str(f.get("front", "")), "back": str(f.get("back", ""))}
            for f in (parsed.get("flashcards") or [])
            if f.get("front") and f.get("back")
        ],
        "quiz": cleaned_quiz,
        "assignment": parsed.get("assignment"),
    }