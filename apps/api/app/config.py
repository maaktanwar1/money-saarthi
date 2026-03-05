from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_ENV: str = "development"
    DEBUG: bool = False

    # Database (PostgreSQL via Supabase)
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/moneysaarthi"

    # Redis (Upstash)
    REDIS_URL: str = "redis://localhost:6379"

    # Auth
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    JWT_SECRET: str = "dev-secret-change-in-production-please"
    JWT_EXPIRY_HOURS: int = 168  # 7 days

    # Data Sources
    DHAN_API_KEY: str = ""
    DHAN_CLIENT_ID: str = ""

    # AI
    ANTHROPIC_API_KEY: str = ""

    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "https://moneysaarthi.in",
        "https://www.moneysaarthi.in",
    ]

    # Admin
    SUPER_ADMIN_EMAIL: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
