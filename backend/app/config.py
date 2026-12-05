"""Application configuration for LabelLens AI backend."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

_BACKEND_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
if _BACKEND_ENV_PATH.exists():
    load_dotenv(dotenv_path=_BACKEND_ENV_PATH, override=False)


def _parse_origins(raw: str) -> list[str]:
    origins = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
    base = origins or ["http://localhost:5173", "http://127.0.0.1:5173"]
    for env_key in ("VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL"):
        host = os.getenv(env_key, "").strip().rstrip("/")
        if host:
            origin = host if host.startswith(("http://", "https://")) else f"https://{host}"
            if origin not in base:
                base.append(origin)
    return base


@dataclass(frozen=True)
class Settings:
    app_name: str = "LabelLens AI API"
    app_version: str = "1.0.0"
    gemini_api_key: str = field(default_factory=lambda: os.getenv("GEMINI_API_KEY", "").strip())
    gemini_model: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip())
    max_file_size_mb: int = field(default_factory=lambda: int(os.getenv("MAX_FILE_SIZE_MB", "10")))
    max_images_per_request: int = field(default_factory=lambda: int(os.getenv("MAX_IMAGES_PER_REQUEST", "5")))
    max_image_dimension: int = field(default_factory=lambda: int(os.getenv("MAX_IMAGE_DIMENSION", "2048")))
    allowed_origins: list[str] = field(
        default_factory=lambda: _parse_origins(os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"))
    )
    request_timeout_seconds: float = field(default_factory=lambda: float(os.getenv("REQUEST_TIMEOUT_SECONDS", "45")))

    @property
    def max_file_size_bytes(self) -> int:
        return self.max_file_size_mb * 1024 * 1024


def get_settings() -> Settings:
    return Settings()
