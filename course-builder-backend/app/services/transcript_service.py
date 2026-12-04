import asyncio
import logging
import re
from urllib.parse import parse_qs, urlparse
from youtube_transcript_api import YouTubeTranscriptApi

logger = logging.getLogger(__name__)

YOUTUBE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
PREFERRED_LANGS = ["en", "en-US", "en-GB", "en-IN", "hi"]


def extract_youtube_id(url: str | None) -> str | None:
    if not isinstance(url, str) or not url.strip():
        return None
    raw = url.strip()
    if YOUTUBE_ID_RE.fullmatch(raw):
        return raw

    parsed = urlparse(raw if "://" in raw else f"https://{raw}")
    host = (parsed.hostname or "").lower()
    video_id = None

    if host in ("youtu.be", "www.youtu.be"):
        video_id = parsed.path.strip("/").split("/")[0]
    elif host.endswith("youtube.com") or host.endswith("youtube-nocookie.com"):
        if parsed.path == "/watch":
            video_id = parse_qs(parsed.query).get("v", [None])[0]
        elif parsed.path.startswith(("/embed/", "/shorts/", "/live/")):
            parts = parsed.path.strip("/").split("/")
            if len(parts) >= 2:
                video_id = parts[1]

    return video_id if video_id and YOUTUBE_ID_RE.fullmatch(video_id) else None


def _segments_to_text(segments) -> str:
    parts = []
    for seg in segments:
        if isinstance(seg, dict):
            txt = seg.get("text", "")
        else:
            txt = getattr(seg, "text", "")
        txt = (txt or "").replace("\n", " ").strip()
        if txt:
            parts.append(txt)
    return " ".join(parts)


def _fetch_transcript_sync(video_id: str, max_chars: int = 18000) -> str:
    # Compatible with both youtube-transcript-api <1.0 and >=1.0
    try:
        if hasattr(YouTubeTranscriptApi, "get_transcript"):
            segments = YouTubeTranscriptApi.get_transcript(
                video_id, languages=PREFERRED_LANGS
            )
            return _segments_to_text(segments)[:max_chars]
        else:
            api = YouTubeTranscriptApi()
            segments = api.fetch(video_id, languages=PREFERRED_LANGS)
            return _segments_to_text(segments)[:max_chars]
    except Exception:
        # Fallback: pick any available transcript (manual or auto-generated)
        try:
            if hasattr(YouTubeTranscriptApi, "list_transcripts"):
                t_list = YouTubeTranscriptApi.list_transcripts(video_id)
                for transcript in t_list:
                    return _segments_to_text(transcript.fetch())[:max_chars]
            else:
                api = YouTubeTranscriptApi()
                t_list = api.list(video_id)
                for transcript in t_list:
                    return _segments_to_text(transcript.fetch())[:max_chars]
        except Exception as exc:
            logger.debug("No transcript available for %s: %s", video_id, exc)
    return ""


async def fetch_video_transcript(url: str, max_chars: int = 18000) -> str:
    video_id = extract_youtube_id(url)
    if not video_id:
        return ""
    return await asyncio.to_thread(_fetch_transcript_sync, video_id, max_chars)


async def fetch_module_transcripts(
    videos: list[dict],
    max_chars_per_video: int = 12000,
) -> list[dict]:
    async def _one(video: dict):
        url = video.get("url", "")
        transcript = await fetch_video_transcript(url, max_chars=max_chars_per_video)
        return {
            "title": video.get("title", ""),
            "url": url,
            "whyChosen": video.get("whyChosen", ""),
            "transcript": transcript,
        }

    if not videos:
        return []
    return await asyncio.gather(*[_one(v) for v in videos])