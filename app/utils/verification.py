import secrets
from app.core.redis import redis_client


CODE_TTL = 600
MAX_ATTEMPTS = 5

async def create_verification_code(email: str) -> str:
    code = f"{secrets.randbelow(10**6):06d}"
    await redis_client.setex(f"verify:code:{email}", CODE_TTL, code)
    await redis_client.delete(f"verify:attempts:{email}")
    return code

async def check_verification_code(email: str, code: str) -> bool:
    attempts_key = f"verify:attempts:{email}"
    attempts = await redis_client.incr(attempts_key)
    if attempts == 1:
        await redis_client.expire(attempts_key, CODE_TTL)
    if attempts > MAX_ATTEMPTS:
        return False

    stored = await redis_client.get(f"verify:code:{email}")
    if not stored or not secrets.compare_digest(stored, code):
        return False

    await redis_client.delete(f"verify:code:{email}", attempts_key)
    return True
