from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


SERVICE_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(SERVICE_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    port: int = Field(default=8001, alias="PORT")
    openai_api_key: str = Field(default="", alias="OPENAI_API_KEY")
    openai_chat_model: str = Field(default="gpt-4o-mini", alias="OPENAI_CHAT_MODEL")
    openai_embedding_model: str = Field(
        default="text-embedding-3-small", alias="OPENAI_EMBEDDING_MODEL"
    )
    pinecone_api_key: str = Field(default="", alias="PINECONE_API_KEY")
    pinecone_index: str = Field(default="spider-os-karen", alias="PINECONE_INDEX")
    pinecone_namespace: str = Field(default="public-portfolio", alias="PINECONE_NAMESPACE")
    redis_url: str = Field(default="", alias="REDIS_URL")
    ai_service_secret: str = Field(default="", alias="AI_SERVICE_SECRET")
    cors_origin: str = Field(
        default="http://localhost:4000,http://localhost:5173", alias="CORS_ORIGIN"
    )

    # Safeguards & API Spend Limits
    max_query_length: int = Field(default=500, alias="MAX_QUERY_LENGTH")
    max_history_turns: int = Field(default=6, alias="MAX_HISTORY_TURNS")
    max_context_chars: int = 3200
    max_output_tokens: int = Field(default=450, alias="MAX_OUTPUT_TOKENS")
    max_requests_per_minute: int = Field(default=12, alias="MAX_REQUESTS_PER_MINUTE")
    max_daily_requests: int = Field(default=40, alias="MAX_DAILY_REQUESTS")
    max_daily_tokens: int = Field(default=50000, alias="MAX_DAILY_TOKENS")
    cache_ttl_seconds: int = Field(default=3600, alias="CACHE_TTL_SECONDS")

    @property
    def approved_manifest_path(self) -> Path:
        return SERVICE_ROOT / "data" / "approved" / "approved_manifest.json"

    @property
    def ingested_chunks_path(self) -> Path:
        return SERVICE_ROOT / "data" / "ingested_chunks.json"

    @property
    def has_openai(self) -> bool:
        return bool(self.openai_api_key.strip())

    @property
    def has_pinecone(self) -> bool:
        return bool(self.pinecone_api_key.strip() and self.pinecone_index.strip())

    @property
    def has_redis(self) -> bool:
        return bool(self.redis_url.strip())


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

