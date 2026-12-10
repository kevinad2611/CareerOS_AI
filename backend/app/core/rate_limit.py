import logging
import time
from collections.abc import Callable, Coroutine
from typing import Any

from fastapi import Request, status
from redis.asyncio import Redis
from redis.exceptions import RedisError

from app.core.config import get_settings
from app.core.exceptions import AppException

logger = logging.getLogger(__name__)


class RateLimiter:
    """Sliding-window rate limiter backed by Redis (supports TLS rediss:// for Upstash)."""

    def __init__(self, redis_client: Redis | None = None) -> None:
        self._redis = redis_client

    def _get_client(self) -> Redis:
        if self._redis is None:
            settings = get_settings()
            self._redis = Redis.from_url(
                settings.redis_url,
                decode_responses=True,
                socket_connect_timeout=2,
                socket_timeout=2,
            )
        return self._redis

    async def check_limit(self, key: str, max_requests: int, window_seconds: int) -> None:
        settings = get_settings()
        try:
            client = self._get_client()
            now_ms = int(time.time() * 1000)
            window_start_ms = now_ms - window_seconds * 1000
            redis_key = f"rl:{key}"

            async with client.pipeline(transaction=True) as pipe:
                pipe.zremrangebyscore(redis_key, 0, window_start_ms)
                pipe.zadd(redis_key, {str(now_ms): now_ms})
                pipe.zcard(redis_key)
                pipe.expire(redis_key, window_seconds)
                results = await pipe.execute()

            request_count = int(results[2])
        except (RedisError, OSError) as exc:
            if settings.app_env == "development":
                logger.warning("Redis unavailable in development; skipping rate limit: %s", exc)
                return
            raise

        if request_count > max_requests:
            raise AppException(
                code="RATE_LIMIT_EXCEEDED",
                message="Too many requests. Please try again later.",
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            )


def rate_limit_dependency(
    scope: str,
    max_requests: int,
    window_seconds: int = 60,
) -> Callable[[Request], Coroutine[Any, Any, None]]:
    limiter = RateLimiter()

    async def _enforce(request: Request) -> None:
        client_ip = request.client.host if request.client else "unknown"
        await limiter.check_limit(
            key=f"{scope}:{client_ip}",
            max_requests=max_requests,
            window_seconds=window_seconds,
        )

    return _enforce
