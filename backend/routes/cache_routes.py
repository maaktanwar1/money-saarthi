"""
Cache API Routes
Endpoints to manage the centralized data cache.
"""

from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Optional
from datetime import datetime
import logging

router = APIRouter(prefix="/cache", tags=["Data Cache"])


# This will be set from server.py
_fetch_function = None
_cache_instance = None


def init_cache_routes(fetch_func, cache):
    """Initialize the routes with the fetch function and cache instance"""
    global _fetch_function, _cache_instance
    _fetch_function = fetch_func
    _cache_instance = cache


@router.get("/status")
async def get_cache_status():
    """
    Get current cache status including:
    - Last fetch time
    - Stock count
    - Cache validity
    - Time remaining until expiry
    """
    if not _cache_instance:
        raise HTTPException(status_code=500, detail="Cache not initialized")
    
    return {
        "status": "ok",
        "cache_info": _cache_instance.get_cache_info(),
        "timestamp": datetime.now().isoformat()
    }


@router.post("/refresh")
async def refresh_cache(force: bool = False, background_tasks: BackgroundTasks = None):
    """
    Manually trigger a cache refresh.
    
    - force=false: Only refresh if cache is expired
    - force=true: Force refresh even if cache is valid
    """
    if not _cache_instance or not _fetch_function:
        raise HTTPException(status_code=500, detail="Cache not initialized")
    
    # Start fetch in background to not block the request
    result = await _cache_instance.fetch_and_cache(_fetch_function, force=force)
    
    return {
        "result": result,
        "timestamp": datetime.now().isoformat()
    }


@router.get("/stocks")
async def get_cached_stocks(
    limit: Optional[int] = None,
    filter_type: Optional[str] = None  # 'gainers', 'losers', 'high_volume'
):
    """
    Get stocks from cache with optional filtering.
    
    filter_type options:
    - gainers: Stocks with positive change
    - losers: Stocks with negative change  
    - high_volume: Stocks with volume > 1.3x average
    """
    if not _cache_instance:
        raise HTTPException(status_code=500, detail="Cache not initialized")
    
    # Check if cache is valid, if not return warning
    cache_info = _cache_instance.get_cache_info()
    
    if filter_type == 'gainers':
        stocks = _cache_instance.get_gainers(limit or 15)
    elif filter_type == 'losers':
        stocks = _cache_instance.get_losers(limit or 15)
    elif filter_type == 'high_volume':
        stocks = _cache_instance.get_high_volume(limit=limit or 20)
    else:
        stocks = _cache_instance.get_all_stocks()
        if limit:
            stocks = stocks[:limit]
    
    return {
        "stocks": stocks,
        "count": len(stocks),
        "cache_info": cache_info,
        "timestamp": datetime.now().isoformat()
    }


@router.get("/stock/{symbol}")
async def get_cached_stock(symbol: str):
    """Get a specific stock from cache by symbol"""
    if not _cache_instance:
        raise HTTPException(status_code=500, detail="Cache not initialized")
    
    stock = _cache_instance.get_stock(symbol.upper())
    
    if not stock:
        raise HTTPException(status_code=404, detail=f"Stock {symbol} not found in cache")
    
    return {
        "stock": stock,
        "cache_info": _cache_instance.get_cache_info()
    }


@router.delete("/clear")
async def clear_cache():
    """Clear the cache (admin only - for debugging)"""
    if not _cache_instance:
        raise HTTPException(status_code=500, detail="Cache not initialized")
    
    _cache_instance.clear_cache()
    
    return {
        "status": "success",
        "message": "Cache cleared",
        "timestamp": datetime.now().isoformat()
    }
