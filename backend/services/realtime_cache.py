"""
Real-time Cache Service
For tools that need tick-by-tick data (30-second refresh)
Separate from the 3-minute batch cache
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Callable
from functools import lru_cache
import time

# Real-time cache settings
REALTIME_CACHE_SECONDS = 30  # Refresh every 30 seconds

class RealtimeCache:
    """
    Fast cache for real-time/tick-by-tick data.
    30-second refresh for options, charts, live prices.
    """
    
    _instance = None
    _caches: Dict[str, Dict] = {}  # Multiple caches for different data types
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._caches = {}
        return cls._instance
    
    def get(self, cache_key: str) -> Optional[Dict]:
        """Get data from cache if valid (within 30 seconds)"""
        if cache_key not in self._caches:
            return None
        
        cache_entry = self._caches[cache_key]
        if not cache_entry.get('timestamp'):
            return None
        
        age = (datetime.now() - cache_entry['timestamp']).total_seconds()
        if age < REALTIME_CACHE_SECONDS:
            return cache_entry.get('data')
        
        return None
    
    def set(self, cache_key: str, data: Any):
        """Store data in cache"""
        self._caches[cache_key] = {
            'data': data,
            'timestamp': datetime.now()
        }
    
    def get_or_none(self, cache_key: str) -> tuple:
        """Get data and cache info"""
        if cache_key not in self._caches:
            return None, None
        
        cache_entry = self._caches[cache_key]
        timestamp = cache_entry.get('timestamp')
        if not timestamp:
            return None, None
        
        age = (datetime.now() - timestamp).total_seconds()
        is_valid = age < REALTIME_CACHE_SECONDS
        
        return cache_entry.get('data') if is_valid else None, {
            'age_seconds': round(age, 1),
            'is_valid': is_valid,
            'expires_in': max(0, REALTIME_CACHE_SECONDS - age)
        }
    
    def invalidate(self, cache_key: str):
        """Invalidate a specific cache entry"""
        if cache_key in self._caches:
            del self._caches[cache_key]
    
    def invalidate_all(self):
        """Clear all real-time caches"""
        self._caches = {}
    
    def get_status(self) -> Dict:
        """Get status of all real-time caches"""
        now = datetime.now()
        status = {
            'cache_type': 'realtime',
            'refresh_seconds': REALTIME_CACHE_SECONDS,
            'total_entries': len(self._caches),
            'entries': {}
        }
        
        for key, entry in self._caches.items():
            timestamp = entry.get('timestamp')
            if timestamp:
                age = (now - timestamp).total_seconds()
                status['entries'][key] = {
                    'age_seconds': round(age, 1),
                    'is_valid': age < REALTIME_CACHE_SECONDS,
                    'expires_in': max(0, round(REALTIME_CACHE_SECONDS - age, 1)),
                    'last_update': timestamp.strftime('%H:%M:%S')
                }
        
        return status


# Singleton instance
realtime_cache = RealtimeCache()


def get_realtime_cache() -> RealtimeCache:
    """Get the singleton realtime cache instance"""
    return realtime_cache


# Decorator for automatic caching
def cache_realtime(cache_key_func):
    """
    Decorator to automatically cache function results for 30 seconds.
    cache_key_func: Function that generates cache key from function args
    """
    def decorator(func):
        async def wrapper(*args, **kwargs):
            cache_key = cache_key_func(*args, **kwargs)
            
            # Check cache first
            cached_data = realtime_cache.get(cache_key)
            if cached_data is not None:
                logging.debug(f"Realtime cache HIT: {cache_key}")
                return cached_data
            
            # Fetch fresh data
            logging.debug(f"Realtime cache MISS: {cache_key}")
            result = await func(*args, **kwargs)
            
            # Store in cache
            if result is not None:
                realtime_cache.set(cache_key, result)
            
            return result
        
        return wrapper
    return decorator


# Pre-defined cache key generators
def option_chain_key(symbol: str) -> str:
    return f"option_chain:{symbol.upper()}"

def stock_detail_key(symbol: str) -> str:
    return f"stock:{symbol.upper()}"

def iv_skew_key(symbol: str) -> str:
    return f"iv_skew:{symbol.upper()}"

def gex_key(symbol: str) -> str:
    return f"gex:{symbol.upper()}"

def chart_data_key(symbol: str, timeframe: str = "1d") -> str:
    return f"chart:{symbol.upper()}:{timeframe}"

def signals_key(symbol: str) -> str:
    return f"signals:{symbol.upper()}"
