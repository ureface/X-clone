import requests
from fastapi import HTTPException, status
from app.api.llm.ollama_provider import OllamaProvider
from app.core.config import settings


def get_ai_reply(user_message: str) -> str:
    provider = OllamaProvider(model=settings.OLLAMA_MODEL, base_url=settings.OLLAMA_URL)

    try:
        result = provider.chat(messages=[{"role": "user", "content": user_message}])
    except (ConnectionError, ValueError, requests.exceptions.RequestException) as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"AI model unavailable: {e}",
        )

    if result["type"] != "message":
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unexpected AI response type: {result['type']}",
        )

    return result["content"]
