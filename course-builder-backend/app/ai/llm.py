import logging
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from app.core.config import settings

logger = logging.getLogger(__name__)

chat_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.7,
    convert_system_message_to_human=False,
)

course_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.5,
    convert_system_message_to_human=False,
)

tutor_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.3,
    convert_system_message_to_human=False,
)


def _extract_text(response) -> str:
    content = getattr(response, "content", response)
    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, dict) and "text" in item:
                parts.append(item["text"])
            else:
                parts.append(str(item))
        return "\n".join(parts)
    return content or ""


async def invoke_course_llm(prompt: str) -> str:
    response = await course_llm.ainvoke(prompt)
    return _extract_text(response)


async def invoke_chat_llm(prompt: str) -> str:
    response = await chat_llm.ainvoke(prompt)
    return _extract_text(response)


async def invoke_tutor_llm(messages) -> str:
    response = await tutor_llm.ainvoke(messages)
    return _extract_text(response)


def get_embeddings_model(model_name: str = "models/gemini-embedding-001") -> GoogleGenerativeAIEmbeddings:
    return GoogleGenerativeAIEmbeddings(
        model=model_name,
        google_api_key=settings.GEMINI_API_KEY,
    )