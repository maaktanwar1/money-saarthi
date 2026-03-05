import json
import redis.asyncio as redis
from typing import Optional, Any, Callable
from functools import wraps
from app.config import settings

_redis: Optional[redis.Redis] = None


async def init_cache():
    """Initialize Redis connection on app startup."""
    global _redis
    try:
        _redis = redis.from_url(settings.REDIS_URL, decode_responses=True)
        await _redis.ping()
    except Exception:
        _redis = None


async def close_cache():
    """Close Redis connection on app shutdown."""
    if _redis:
        await _redis.close()


async def get_cached(key: str) -> Optional[Any]:
    """Retrieve a cached value by key."""
    if not _redis:
        return None
    try:
        val = await _redis.get(key)
        return json.loads(val) if val else None
    except Exception:
        return None


async def set_cached(key: str, value: Any, ttl_seconds: int = 30):
    """Set a cached value with TTL."""
    if not _redis:
        return
    try:
        await _redis.set(key, json.dumps(value, default=str), ex=ttl_seconds)
    except Exception:
        pass


def cached(key_prefix: str, ttl: int = 30):
    """Decorator: @cached("scanner:gainers", ttl=30)
    
    Builds a stable cache key from function args (excluding `self`) and kwargs.
    """
    def decorator(func: Callable):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Skip `self` (args[0]) for methods — use only real parameters
            cache_args = args[1:] if args else args
            key_parts = f"{str(cache_args)}:{str(sorted(kwargs.items()))}"
            cache_key = f"{key_prefix}:{hash(key_parts)}"
            cached_result = await get_cached(cache_key)
            if cached_result is not None:
                return cached_result
            result = await func(*args, **kwargs)
            if result is not None:
                await set_cached(cache_key, result, ttl)
            return result
        return wrapper
    return decorator
