from __future__ import annotations

from fastapi import APIRouter

from app.core.config import get_settings
from app.core.db import check_db
from app.core.redis_client import check_redis

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    settings = get_settings()
    db_ok = check_db()
    redis_ok = check_redis()
    overall = "ok" if db_ok else "degraded"
    return {
        "data": {
            "status": overall,
            "service": settings.app_name,
            "env": settings.app_env,
            "phase": 1,
            "checks": {
                "database": db_ok,
                "redis": redis_ok,
            },
        }
    }
