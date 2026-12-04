import asyncio
import logging
import uuid
from typing import Any

from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    FieldCondition,
    Filter,
    MatchValue,
    PayloadSchemaType,
    PointStruct,
    VectorParams,
)

from app.ai.llm import get_embeddings_model
from app.core.config import settings
from app.services.transcript_service import fetch_module_transcripts

logger = logging.getLogger(__name__)

_qdrant_client: QdrantClient | None = None
_embedding_model_name: str | None = None


def get_qdrant_client() -> QdrantClient:
    global _qdrant_client
    if _qdrant_client is None:
        if not settings.QDRANT_URL:
            raise RuntimeError("QDRANT_URL is not configured in .env")
        _qdrant_client = QdrantClient(
            url=settings.QDRANT_URL,
            api_key=settings.QDRANT_API_KEY or None,
            timeout=30,
        )
    return _qdrant_client


def chunk_text(text: str, chunk_size: int = 900, overlap: int = 150) -> list[str]:
    clean = " ".join((text or "").split())
    if not clean:
        return []
    if len(clean) <= chunk_size:
        return [clean]

    chunks = []
    start = 0
    step = max(1, chunk_size - overlap)
    while start < len(clean):
        end = start + chunk_size
        chunk = clean[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= len(clean):
            break
        start += step
    return chunks


def _embed_texts_sync(texts: list[str]) -> list[list[float]]:
    global _embedding_model_name
    candidates = (
        [_embedding_model_name]
        if _embedding_model_name
        else ["models/gemini-embedding-001", "models/text-embedding-004"]
    )
    last_err = None
    for model_name in candidates:
        try:
            emb = get_embeddings_model(model_name)
            vectors = emb.embed_documents(texts)
            _embedding_model_name = model_name
            return vectors
        except Exception as exc:
            last_err = exc
            logger.warning("Embedding model %s failed: %s", model_name, exc)
    raise RuntimeError(f"All embedding models failed: {last_err}")


def _embed_query_sync(query: str) -> list[float]:
    global _embedding_model_name
    candidates = (
        [_embedding_model_name]
        if _embedding_model_name
        else ["models/gemini-embedding-001", "models/text-embedding-004"]
    )
    last_err = None
    for model_name in candidates:
        try:
            emb = get_embeddings_model(model_name)
            vec = emb.embed_query(query)
            _embedding_model_name = model_name
            return vec
        except Exception as exc:
            last_err = exc
            logger.warning("Query embedding model %s failed: %s", model_name, exc)
    raise RuntimeError(f"All query embedding models failed: {last_err}")


def _ensure_collection_and_indexes_sync(vector_size: int) -> None:
    client = get_qdrant_client()
    collection = settings.QDRANT_COLLECTION

    if not client.collection_exists(collection):
        client.create_collection(
            collection_name=collection,
            vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
        )
        logger.info("Created Qdrant collection '%s' (dim=%d)", collection, vector_size)

    # Required by Qdrant Cloud for filtered searches
    for field_name, schema in (
        ("course_id", PayloadSchemaType.KEYWORD),
        ("module_index", PayloadSchemaType.INTEGER),
        ("source_type", PayloadSchemaType.KEYWORD),
    ):
        try:
            client.create_payload_index(
                collection_name=collection,
                field_name=field_name,
                field_schema=schema,
            )
        except Exception:
            # Index already exists
            pass


def _deterministic_point_id(
    course_id: str,
    module_index: int,
    source_type: str,
    source_key: str,
    chunk_idx: int,
) -> str:
    raw = f"{course_id}:{module_index}:{source_type}:{source_key}:{chunk_idx}"
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, raw))


async def upsert_documents_to_qdrant(docs: list[dict[str, Any]]) -> int:
    """
    Each doc: { text, course_id, module_index, module_title, source_type, source_title, source_url }
    """
    if not docs:
        return 0

    texts = [d["text"] for d in docs]
    # Batch in groups of 50 to avoid payload/rate limits
    all_vectors: list[list[float]] = []
    for i in range(0, len(texts), 50):
        batch = texts[i : i + 50]
        vecs = await asyncio.to_thread(_embed_texts_sync, batch)
        all_vectors.extend(vecs)

    if not all_vectors:
        return 0

    await asyncio.to_thread(_ensure_collection_and_indexes_sync, len(all_vectors[0]))

    points: list[PointStruct] = []
    for doc, vec in zip(docs, all_vectors):
        point_id = _deterministic_point_id(
            doc["course_id"],
            doc["module_index"],
            doc["source_type"],
            doc.get("source_key", doc.get("source_title", "")),
            doc.get("chunk_index", 0),
        )
        points.append(
            PointStruct(
                id=point_id,
                vector=vec,
                payload={
                    "text": doc["text"],
                    "course_id": doc["course_id"],
                    "module_index": doc["module_index"],
                    "module_title": doc["module_title"],
                    "source_type": doc["source_type"],
                    "source_title": doc["source_title"],
                    "source_url": doc.get("source_url", ""),
                },
            )
        )

    client = get_qdrant_client()
    for i in range(0, len(points), 100):
        batch_points = points[i : i + 100]
        await asyncio.to_thread(
            client.upsert,
            collection_name=settings.QDRANT_COLLECTION,
            points=batch_points,
        )

    return len(points)


async def index_course_in_qdrant(course: dict[str, Any]) -> int:
    """
    Ingests course overview, all modules (outcomes, videos + YouTube transcripts),
    and any already-generated module notes into Qdrant Cloud.
    """
    course_id = str(course.get("id") or "")
    if not course_id:
        raise ValueError("Course is missing an 'id'")

    docs_to_embed: list[dict[str, Any]] = []

    # 1. Course-level overview
    course_overview = (
        f"Course Title: {course.get('title', '')}\n"
        f"Course Summary: {course.get('summary', '')}"
    ).strip()
    for idx, ch in enumerate(chunk_text(course_overview)):
        docs_to_embed.append(
            {
                "text": ch,
                "course_id": course_id,
                "module_index": -1,
                "module_title": "Course Overview",
                "source_type": "course_overview",
                "source_title": course.get("title") or "Course Overview",
                "source_url": "",
                "source_key": "overview",
                "chunk_index": idx,
            }
        )

    modules = course.get("modules", []) or []

    # Fetch transcripts for all modules concurrently
    transcript_tasks = [
        fetch_module_transcripts(m.get("videos", []) or [], max_chars_per_video=12000)
        for m in modules
    ]
    all_module_transcripts = await asyncio.gather(*transcript_tasks)

    for m_idx, (module, enriched_videos) in enumerate(
        zip(modules, all_module_transcripts)
    ):
        m_title = module.get("title", f"Module {m_idx + 1}")
        outcomes_str = "\n- ".join(module.get("outcomes", []) or [])
        module_meta = (
            f"Module {m_idx + 1}: {m_title}\n"
            f"Duration: {module.get('duration', '')}\n"
            f"Description: {module.get('description', '')}\n"
            f"Learning Outcomes:\n- {outcomes_str}"
        )

        for idx, ch in enumerate(chunk_text(module_meta)):
            docs_to_embed.append(
                {
                    "text": ch,
                    "course_id": course_id,
                    "module_index": m_idx,
                    "module_title": m_title,
                    "source_type": "module_overview",
                    "source_title": m_title,
                    "source_url": "",
                    "source_key": f"mod_{m_idx}_meta",
                    "chunk_index": idx,
                }
            )

        # Video metadata + transcript chunks
        for v_idx, vid in enumerate(enriched_videos):
            v_title = vid.get("title", "Video")
            v_url = vid.get("url", "")
            transcript = vid.get("transcript", "")

            if transcript:
                header = f"[Module: {m_title} | Video: {v_title}]\n"
                for idx, ch in enumerate(chunk_text(transcript, chunk_size=1000, overlap=150)):
                    docs_to_embed.append(
                        {
                            "text": header + ch,
                            "course_id": course_id,
                            "module_index": m_idx,
                            "module_title": m_title,
                            "source_type": "video_transcript",
                            "source_title": v_title,
                            "source_url": v_url,
                            "source_key": f"mod_{m_idx}_vid_{v_idx}",
                            "chunk_index": idx,
                        }
                    )
            else:
                # Fallback if captions are unavailable
                fallback = (
                    f"Module: {m_title}\nVideo Title: {v_title}\n"
                    f"Why Chosen: {vid.get('whyChosen', '')}"
                )
                docs_to_embed.append(
                    {
                        "text": fallback,
                        "course_id": course_id,
                        "module_index": m_idx,
                        "module_title": m_title,
                        "source_type": "video_summary",
                        "source_title": v_title,
                        "source_url": v_url,
                        "source_key": f"mod_{m_idx}_vid_{v_idx}",
                        "chunk_index": 0,
                    }
                )

        # Existing generated study notes (if any)
        materials = module.get("materials") or {}
        if materials.get("notes") or materials.get("summary"):
            notes_blob = (
                f"Module {m_idx + 1} Study Notes ({m_title}):\n"
                f"{materials.get('summary', '')}\n\n{materials.get('notes', '')}"
            )
            for idx, ch in enumerate(chunk_text(notes_blob)):
                docs_to_embed.append(
                    {
                        "text": ch,
                        "course_id": course_id,
                        "module_index": m_idx,
                        "module_title": m_title,
                        "source_type": "module_notes",
                        "source_title": f"{m_title} — Study Notes",
                        "source_url": "",
                        "source_key": f"mod_{m_idx}_notes",
                        "chunk_index": idx,
                    }
                )

    return await upsert_documents_to_qdrant(docs_to_embed)


async def index_module_notes_in_qdrant(
    course_id: str,
    module_index: int,
    module_title: str,
    materials: dict[str, Any],
) -> int:
    notes_blob = (
        f"Module {module_index + 1} Study Notes ({module_title}):\n"
        f"{materials.get('summary', '')}\n\n{materials.get('notes', '')}"
    )
    docs = [
        {
            "text": ch,
            "course_id": course_id,
            "module_index": module_index,
            "module_title": module_title,
            "source_type": "module_notes",
            "source_title": f"{module_title} — Study Notes",
            "source_url": "",
            "source_key": f"mod_{module_index}_notes",
            "chunk_index": idx,
        }
        for idx, ch in enumerate(chunk_text(notes_blob))
    ]
    return await upsert_documents_to_qdrant(docs)


async def count_course_chunks(course_id: str) -> int:
    def _count():
        client = get_qdrant_client()
        if not client.collection_exists(settings.QDRANT_COLLECTION):
            return 0
        res = client.count(
            collection_name=settings.QDRANT_COLLECTION,
            count_filter=Filter(
                must=[FieldCondition(key="course_id", match=MatchValue(value=course_id))]
            ),
            exact=True,
        )
        return res.count

    return await asyncio.to_thread(_count)


async def retrieve_course_chunks(
    course_id: str,
    query: str,
    module_index: int | None = None,
    top_k: int = 6,
) -> list[dict[str, Any]]:
    query_vec = await asyncio.to_thread(_embed_query_sync, query)

    must_conditions = [
        FieldCondition(key="course_id", match=MatchValue(value=course_id))
    ]
    if module_index is not None:
        must_conditions.append(
            FieldCondition(key="module_index", match=MatchValue(value=module_index))
        )

    q_filter = Filter(must=must_conditions)

    def _search():
        client = get_qdrant_client()
        if not client.collection_exists(settings.QDRANT_COLLECTION):
            return []
        if hasattr(client, "query_points"):
            res = client.query_points(
                collection_name=settings.QDRANT_COLLECTION,
                query=query_vec,
                query_filter=q_filter,
                limit=top_k,
                with_payload=True,
            )
            return res.points
        return client.search(
            collection_name=settings.QDRANT_COLLECTION,
            query_vector=query_vec,
            query_filter=q_filter,
            limit=top_k,
            with_payload=True,
        )

    hits = await asyncio.to_thread(_search)
    results = []
    for hit in hits:
        payload = hit.payload or {}
        results.append(
            {
                "text": payload.get("text", ""),
                "score": float(getattr(hit, "score", 0.0) or 0.0),
                "module_index": payload.get("module_index"),
                "module_title": payload.get("module_title", ""),
                "source_type": payload.get("source_type", ""),
                "source_title": payload.get("source_title", ""),
                "source_url": payload.get("source_url", ""),
            }
        )
    return results