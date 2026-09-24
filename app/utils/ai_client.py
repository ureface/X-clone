from app.api.llm.ollama_provider import OllamaProvider
from app.core.config import settings


def get_ai_reply(user_message: str) -> str:
    provider = OllamaProvider(model=settings.OLLAMA_MODEL, base_url=settings.OLLAMA_URL)
    result = provider.chat(messages=[{"role": "user", "content": user_message}])

    if result["type"] != "message":
        raise RuntimeError(f"Unexpected AI response type: {result['type']}")

    return result["content"]
