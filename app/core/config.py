from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHMS: list[str] = ["HS256"]
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REDIS_URL: str = "redis://redis:6379"
    OLLAMA_URL: str = "http://ollama:11434"
    OLLAMA_MODEL: str = "gemma3:1b"

    DEBUG: bool = False
    smtp_host: str = "localhost"
    smtp_port: int = 8025
    smtp_user: str
    smtp_user_tls: bool = False
    smtp_user_ssl: bool = False

    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
