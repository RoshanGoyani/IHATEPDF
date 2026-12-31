from __future__ import annotations

import redis

from app.core.config import get_settings


def check_redis() -> bool:
    settings = get_settings()
    try:
        client = redis.from_url(settings.redis_url, socket_connect_timeout=1.5, socket_timeout=1.5)
        return bool(client.ping())
    except Exception:
        return False
