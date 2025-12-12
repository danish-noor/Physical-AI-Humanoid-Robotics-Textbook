from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # Database settings
    database_url: str = os.getenv("DATABASE_URL", "postgresql+asyncpg://user:password@localhost/textbook_db")

    # AI service settings
    openai_api_key: Optional[str] = os.getenv("OPENAI_API_KEY")
    ai_model: str = os.getenv("AI_MODEL", "gpt-4")

    # File storage settings
    file_storage_path: str = os.getenv("FILE_STORAGE_PATH", "./storage")

    # Application settings
    app_name: str = "Textbook Generation API"
    app_version: str = "0.1.0"
    debug: bool = os.getenv("DEBUG", "False").lower() == "true"

    # Security settings
    secret_key: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

    # Performance settings
    max_content_size: int = int(os.getenv("MAX_CONTENT_SIZE", "10485760"))  # 10MB in bytes
    generation_timeout: int = int(os.getenv("GENERATION_TIMEOUT", "300"))  # 5 minutes in seconds


settings = Settings()