"""
app/config.py
─────────────
Centralised settings loaded from environment variables / .env file.
All secrets live here — never hardcoded anywhere else.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import List

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    # ── Application ───────────────────────────────────────────────────────────
    APP_NAME: str = "LinkFlow"
    DEBUG: bool = False

    # ── Security ──────────────────────────────────────────────────────────────
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # ── Database ──────────────────────────────────────────────────────────────
    DATABASE_URL: str = "sqlite:///./linkflow.db"

    # ── CORS ──────────────────────────────────────────────────────────────────
    # Stored in .env as a JSON array string: ["http://localhost:3000"]
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    # ── Short links ───────────────────────────────────────────────────────────
    BASE_URL: str = "http://localhost:8000"

    @model_validator(mode="after")
    def auto_detect_render_url(self) -> "Settings":
        """Automatically use Render's production URL if deployed there."""
        import os
        render_url = os.environ.get("RENDER_EXTERNAL_URL")
        if render_url and (not self.BASE_URL or self.BASE_URL == "http://localhost:8000"):
            self.BASE_URL = render_url.rstrip("/")
        elif isinstance(self.BASE_URL, str):
            self.BASE_URL = self.BASE_URL.rstrip("/")
        return self

    # ── Google OAuth ──────────────────────────────────────────────────────────
    GOOGLE_CLIENT_ID: str = ""

    # ── Email Settings (SMTP) ─────────────────────────────────────────────────
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    FRONTEND_URL: str = "http://localhost:3000"

    @field_validator("FRONTEND_URL", mode="after")
    @classmethod
    def normalize_frontend_url(cls, v: str) -> str:
        return v.rstrip("/") if isinstance(v, str) else v

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        """Allow CORS_ORIGINS to be a JSON string or a real list."""
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                # Fallback: treat comma-separated string
                return [origin.strip() for origin in v.split(",")]
        return v

    @field_validator("DATABASE_URL", mode="after")
    @classmethod
    def fix_postgres_url(cls, v: str) -> str:
        """Render uses postgres:// but SQLAlchemy requires postgresql://"""
        if v and v.startswith("postgres://"):
            return v.replace("postgres://", "postgresql://", 1)
        return v


# Singleton — import this everywhere
settings = Settings()
