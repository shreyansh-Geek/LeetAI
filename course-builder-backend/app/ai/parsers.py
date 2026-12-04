import json
import re


def _strip_outer_fences(text: str) -> str:
    s = text.strip()
    if s.startswith("```"):
        # Remove opening ```json or ``` line
        s = re.sub(r"^```[a-zA-Z0-9_-]*\s*", "", s)
        # Remove only the final closing ```
        s = re.sub(r"\s*```\s*$", "", s)
    return s.strip()


def extract_json_block(text: str):
    """
    Safely extract the first JSON object from an LLM response,
    tolerating outer markdown fences and unescaped newlines in strings.
    """
    if not text:
        raise ValueError("Empty LLM response")

    cleaned = _strip_outer_fences(text)

    # 1. Direct parse (strict=False allows literal newlines/tabs inside strings)
    for candidate in (text.strip(), cleaned):
        try:
            return json.loads(candidate, strict=False)
        except Exception:
            pass

    # 2. Slice from first '{' to last '}' (safe even when notes contain ``` code blocks)
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        return json.loads(cleaned[start : end + 1], strict=False)

    raise ValueError("Could not extract valid JSON from model output")