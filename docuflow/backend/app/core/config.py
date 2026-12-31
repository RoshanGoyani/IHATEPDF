from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "DocuFlow"
    app_env: str = "development"
    app_debug: bool = True
    secret_key: str = "dev-only-change-in-production-min-32-chars"
    cors_origins: str = "http://localhost:3000,http://localhost:8080"

    database_url: str = "sqlite:///./docuflow_dev.db"
    redis_url: str = "redis://localhost:6379/0"
    celery_broker_url: str = "redis://localhost:6379/1"
    celery_result_backend: str = "redis://localhost:6379/2"

    storage_backend: str = "local"
    s3_endpoint_url: str = ""
    s3_access_key: str = ""
    s3_secret_key: str = ""
    s3_bucket: str = "docuflow-files"
    s3_region: str = "us-east-1"

    max_upload_mb: int = 50
    temp_retention_hours: int = 2
    conversion_timeout_seconds: int = 90

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
