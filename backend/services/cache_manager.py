# backend/services/cache_manager.py
"""
Multi-tier Cache Manager for Money Saarthi
L1: In-Memory (TTLCache), L2: Redis (optional), L3: MongoDB
"""

import json
import hashlib
import asyncio
from typing import Dict, Any, Optional, Callable
from datetime import datetime
import logging
from functools import wraps
from cachetools import TTLCache
import os

logger = logging.getLogger(__name__)

class CacheManager:
    """
    Cache Hierarchy: L1=Memory, L2=Redis (optional), L3=MongoDB
    
    Cache TTL Configuration:
    - market_quote: 5 seconds (real-time data)
    - scanner_results: 30 seconds (scanner computations)
    - sector_data: 60 seconds (sector performance)
    - historical_candles: 300 seconds (5 minutes)
    - symbol_master: 3600 seconds (1 hour)
    - option_chain: 10 seconds
    """
    
    CACHE_TIMES = {
        "market_quote": 5,
        "scanner_results": 30,
        "sector_data": 60,
        "historical_candles": 300,
        "symbol_master": 3600,
        "option_chain": 10,
        "index_data": 15,
        "fii_dii_data": 300
    }
    
    def __init__(self, redis_url: str = None, max_memory_items: int = 10000):
        """
        Initialize cache manager
        
        Args:
            redis_url: Redis connection URL (optional)
            max_memory_items: Max items in memory cache
        """
        self.redis_client = None
        self.redis_url = redis_url or os.environ.get('REDIS_URL')
        
        # L1 Memory caches by type
        self._memory_caches: Dict[str, TTLCache] = {}
        self.max_memory_items = max_memory_items
        
        # Initialize memory caches for each type
        for cache_type, ttl in self.CACHE_TIMES.items():
            self._memory_caches[cache_type] = TTLCache(
                maxsize=max_memory_items // len(self.CACHE_TIMES),
                ttl=ttl
            )
        
        # General purpose cache
        self._memory_caches["general"] = TTLCache(maxsize=1000, ttl=60)
        
        # Stats
        self._stats = {
            "hits": 0,
            "misses": 0,
            "l1_hits": 0,
            "l2_hits": 0
        }
    
    async def init_redis(self):
        """Initialize Redis connection if URL provided"""
        if self.redis_url:
            try:
                import redis.asyncio as redis
                self.redis_client = redis.from_url(
                    self.redis_url,
                    encoding="utf-8",
                    decode_responses=True
                )
                await self.redis_client.ping()
                logger.info("Redis cache connected")
            except ImportError:
                logger.warning("redis package not installed, using memory-only cache")
            except Exception as e:
                logger.warning(f"Redis connection failed, using memory-only: {e}")
                self.redis_client = None
    
    def _get_cache_key(self, prefix: str, params: Dict) -> str:
        """Generate consistent cache key from prefix and params"""
        params_str = json.dumps(params, sort_keys=True, default=str)
        params_hash = hashlib.md5(params_str.encode()).hexdigest()[:12]
        return f"{prefix}:{params_hash}"
    
    async def get(
        self, 
        cache_type: str, 
        key: str,
        params: Dict = None
    ) -> Optional[Any]:
        """
        Get value from cache (L1 -> L2)
        
        Args:
            cache_type: Type of data (for TTL selection)
            key: Cache key or prefix
            params: Optional params to generate full key
        
        Returns:
            Cached value or None
        """
        full_key = self._get_cache_key(key, params) if params else key
        
        # L1: Memory cache
        memory_cache = self._memory_caches.get(cache_type, self._memory_caches["general"])
        if full_key in memory_cache:
            self._stats["hits"] += 1
            self._stats["l1_hits"] += 1
            return memory_cache[full_key]
        
        # L2: Redis cache
        if self.redis_client:
            try:
                cached = await self.redis_client.get(full_key)
                if cached:
                    self._stats["hits"] += 1
                    self._stats["l2_hits"] += 1
                    value = json.loads(cached)
                    # Populate L1 cache
                    memory_cache[full_key] = value
                    return value
            except Exception as e:
                logger.debug(f"Redis get error: {e}")
        
        self._stats["misses"] += 1
        return None
    
    async def set(
        self, 
        cache_type: str, 
        key: str, 
        value: Any,
        params: Dict = None,
        ttl: int = None
    ):
        """
        Set value in cache (L1 and L2)
        
        Args:
            cache_type: Type of data (for TTL selection)
            key: Cache key or prefix
            value: Value to cache
            params: Optional params to generate full key
            ttl: Override TTL (seconds)
        """
        full_key = self._get_cache_key(key, params) if params else key
        cache_ttl = ttl or self.CACHE_TIMES.get(cache_type, 60)
        
        # L1: Memory cache
        memory_cache = self._memory_caches.get(cache_type, self._memory_caches["general"])
        memory_cache[full_key] = value
        
        # L2: Redis cache
        if self.redis_client:
            try:
                await self.redis_client.setex(
                    full_key, 
                    cache_ttl, 
                    json.dumps(value, default=str)
                )
            except Exception as e:
                logger.debug(f"Redis set error: {e}")
    
    async def delete(self, cache_type: str, key: str, params: Dict = None):
        """Delete from all cache levels"""
        full_key = self._get_cache_key(key, params) if params else key
        
        # L1: Memory
        memory_cache = self._memory_caches.get(cache_type, self._memory_caches["general"])
        if full_key in memory_cache:
            del memory_cache[full_key]
        
        # L2: Redis
        if self.redis_client:
            try:
                await self.redis_client.delete(full_key)
            except Exception as e:
                logger.debug(f"Redis delete error: {e}")
    
    async def clear(self, cache_type: str = None):
        """Clear cache (specific type or all)"""
        if cache_type:
            if cache_type in self._memory_caches:
                self._memory_caches[cache_type].clear()
        else:
            for cache in self._memory_caches.values():
                cache.clear()
        
        # Note: Redis clear would require pattern-based deletion
        logger.info(f"Cache cleared: {cache_type or 'all'}")
    
    def get_stats(self) -> Dict:
        """Get cache statistics"""
        total = self._stats["hits"] + self._stats["misses"]
        return {
            "total_requests": total,
            "hits": self._stats["hits"],
            "misses": self._stats["misses"],
            "hit_rate": (self._stats["hits"] / total * 100) if total > 0 else 0,
            "l1_hit_rate": (self._stats["l1_hits"] / self._stats["hits"] * 100) if self._stats["hits"] > 0 else 0,
            "l2_hit_rate": (self._stats["l2_hits"] / self._stats["hits"] * 100) if self._stats["hits"] > 0 else 0,
            "memory_items": sum(len(c) for c in self._memory_caches.values())
        }
    
    # Decorator for caching function results
    def cached(self, cache_type: str, key_prefix: str = None, ttl: int = None):
        """
        Decorator to cache function results
        
        Usage:
            @cache_manager.cached("scanner_results", "day_gainers")
            async def get_day_gainers(filters: Dict):
                ...
        """
        def decorator(func: Callable):
            @wraps(func)
            async def wrapper(*args, **kwargs):
                # Generate cache key from function name and args
                prefix = key_prefix or func.__name__
                cache_params = {
                    "args": str(args),
                    "kwargs": str(sorted(kwargs.items()))
                }
                
                # Try cache first
                cached_value = await self.get(cache_type, prefix, cache_params)
                if cached_value is not None:
                    return cached_value
                
                # Compute and cache
                result = await func(*args, **kwargs)
                await self.set(cache_type, prefix, result, cache_params, ttl)
                
                return result
            return wrapper
        return decorator


# Scanner-specific cache methods
class ScannerCacheManager(CacheManager):
    """Extended cache manager with scanner-specific methods"""
    
    async def get_scanner_results(
        self, 
        scanner_type: str, 
        filters: Dict
    ) -> Optional[Dict]:
        """
        Get cached scanner results
        
        Args:
            scanner_type: Type of scanner (day_gainers, swing, etc.)
            filters: Scanner filter parameters
        
        Returns:
            Cached scanner results or None
        """
        return await self.get("scanner_results", f"scanner:{scanner_type}", filters)
    
    async def set_scanner_results(
        self, 
        scanner_type: str, 
        filters: Dict, 
        results: Dict
    ):
        """Cache scanner results for 30 seconds"""
        await self.set("scanner_results", f"scanner:{scanner_type}", results, filters)
    
    async def get_market_quote(self, security_id: str) -> Optional[Dict]:
        """Get cached market quote (5 second TTL)"""
        return await self.get("market_quote", f"quote:{security_id}")
    
    async def set_market_quote(self, security_id: str, quote: Dict):
        """Cache market quote"""
        await self.set("market_quote", f"quote:{security_id}", quote)
    
    async def get_option_chain(
        self, 
        underlying: str, 
        expiry: str
    ) -> Optional[Dict]:
        """Get cached option chain"""
        return await self.get("option_chain", f"oc:{underlying}:{expiry}")
    
    async def set_option_chain(
        self, 
        underlying: str, 
        expiry: str, 
        chain: Dict
    ):
        """Cache option chain"""
        await self.set("option_chain", f"oc:{underlying}:{expiry}", chain)


# Singleton instance
_cache_manager: Optional[ScannerCacheManager] = None

def get_cache_manager() -> ScannerCacheManager:
    """Get or create cache manager singleton"""
    global _cache_manager
    if _cache_manager is None:
        _cache_manager = ScannerCacheManager()
    return _cache_manager
