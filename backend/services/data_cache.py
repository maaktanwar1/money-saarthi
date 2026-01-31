"""
Centralized Data Cache Service
- Data persists for 5 days (file-based storage)
- Auto-refreshes every 3 minutes for fresh FNO data
- Prevents rate limiting by batching API calls
"""

import json
import os
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Callable
from pathlib import Path

# Cache file location
CACHE_DIR = Path(__file__).parent.parent / "cache"
CACHE_FILE = CACHE_DIR / "stock_data_cache.json"

# Cache settings
CACHE_PERSIST_DAYS = 5          # Data stored in file for 5 days
CACHE_REFRESH_MINUTES = 3       # Refresh with new data every 3 minutes

# Ensure cache directory exists
CACHE_DIR.mkdir(exist_ok=True)

class DataCache:
    """
    Centralized cache for all stock data.
    - Persists data for 5 days
    - Auto-refreshes every 3 minutes for fresh data
    """
    
    _instance = None
    _data: Dict[str, Any] = {}
    _last_fetch: Optional[datetime] = None
    _is_fetching: bool = False
    _fetch_lock: asyncio.Lock = None  # Lock for thread-safe fetching
    _auto_refresh_task: Optional[asyncio.Task] = None
    _fetch_function: Optional[Callable] = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._load_from_file()
            cls._instance._fetch_lock = asyncio.Lock()  # Initialize lock
        return cls._instance
    
    def _load_from_file(self):
        """Load cached data from file on startup"""
        try:
            if CACHE_FILE.exists():
                with open(CACHE_FILE, 'r') as f:
                    cached = json.load(f)
                    self._data = cached.get('data', {})
                    last_fetch_str = cached.get('last_fetch')
                    if last_fetch_str:
                        self._last_fetch = datetime.fromisoformat(last_fetch_str)
                    
                    # Check if file cache is still valid (5 days)
                    if self._last_fetch:
                        file_age = datetime.now() - self._last_fetch
                        if file_age.days < CACHE_PERSIST_DAYS:
                            logging.info(f"✅ Loaded cache: {len(self._data.get('stocks', []))} stocks (age: {file_age})")
                        else:
                            logging.info(f"📦 Cache file expired ({file_age.days} days old), will refresh")
                            self._data = {}
                            self._last_fetch = None
        except Exception as e:
            logging.error(f"Error loading cache file: {e}")
            self._data = {}
            self._last_fetch = None
    
    def _save_to_file(self):
        """Save cache to file for persistence (5 days)"""
        try:
            with open(CACHE_FILE, 'w') as f:
                json.dump({
                    'data': self._data,
                    'last_fetch': self._last_fetch.isoformat() if self._last_fetch else None
                }, f, indent=2, default=str)
            logging.info(f"💾 Cache saved: {len(self._data.get('stocks', []))} stocks")
        except Exception as e:
            logging.error(f"Error saving cache file: {e}")
    
    def is_cache_valid(self) -> bool:
        """Check if cache has data (file persists for 5 days)"""
        if not self._last_fetch or not self._data.get('stocks'):
            return False
        
        # File cache valid for 5 days
        file_expiry = self._last_fetch + timedelta(days=CACHE_PERSIST_DAYS)
        return datetime.now() < file_expiry
    
    def needs_refresh(self) -> bool:
        """Check if cache needs refresh (every 3 minutes)"""
        if not self._last_fetch:
            return True
        
        refresh_time = self._last_fetch + timedelta(minutes=CACHE_REFRESH_MINUTES)
        return datetime.now() >= refresh_time
    
    def get_cache_info(self) -> Dict:
        """Get information about current cache status"""
        stocks = self._data.get('stocks', [])
        time_since_fetch = (datetime.now() - self._last_fetch).total_seconds() if self._last_fetch else 0
        
        # Time until next 3-minute refresh
        seconds_until_refresh = max(0, (CACHE_REFRESH_MINUTES * 60) - time_since_fetch)
        
        # Time until 5-day expiry
        days_remaining = CACHE_PERSIST_DAYS - (time_since_fetch / 86400) if self._last_fetch else 0
        
        return {
            "is_valid": self.is_cache_valid(),
            "needs_refresh": self.needs_refresh(),
            "last_fetch": self._last_fetch.isoformat() if self._last_fetch else None,
            "last_fetch_formatted": self._last_fetch.strftime("%Y-%m-%d %H:%M:%S") if self._last_fetch else "Never",
            "stock_count": len(stocks),
            "refresh_interval_minutes": CACHE_REFRESH_MINUTES,
            "persist_days": CACHE_PERSIST_DAYS,
            "seconds_until_refresh": round(seconds_until_refresh),
            "minutes_until_refresh": round(seconds_until_refresh / 60, 1),
            "days_remaining": round(days_remaining, 1),
            "is_fetching": self._is_fetching,
            "auto_refresh": self._auto_refresh_task is not None and not self._auto_refresh_task.done()
        }
    
    def get_all_stocks(self) -> List[Dict]:
        """Get all cached stock data"""
        return self._data.get('stocks', [])
    
    def get_stock(self, symbol: str) -> Optional[Dict]:
        """Get specific stock from cache"""
        stocks = self._data.get('stocks', [])
        for stock in stocks:
            if stock.get('symbol') == symbol:
                return stock
        return None
    
    def get_gainers(self, limit: int = 15) -> List[Dict]:
        """Get stocks with positive change, sorted by change %"""
        stocks = self._data.get('stocks', [])
        gainers = [s for s in stocks if s.get('change_pct', 0) > 0]
        return sorted(gainers, key=lambda x: x.get('change_pct', 0), reverse=True)[:limit]
    
    def get_losers(self, limit: int = 15) -> List[Dict]:
        """Get stocks with negative change, sorted by change %"""
        stocks = self._data.get('stocks', [])
        losers = [s for s in stocks if s.get('change_pct', 0) < 0]
        return sorted(losers, key=lambda x: x.get('change_pct', 0))[:limit]
    
    def get_high_volume(self, min_ratio: float = 1.3, limit: int = 20) -> List[Dict]:
        """Get stocks with high volume ratio"""
        stocks = self._data.get('stocks', [])
        high_vol = [s for s in stocks if s.get('volume_ratio', 1) > min_ratio]
        return sorted(high_vol, key=lambda x: x.get('volume_ratio', 1), reverse=True)[:limit]
    
    def set_fetch_function(self, fetch_function: Callable):
        """Set the fetch function for auto-refresh"""
        self._fetch_function = fetch_function
    
    async def _auto_refresh_loop(self):
        """Background loop that auto-refreshes cache every 3 minutes"""
        logging.info(f"🔄 Auto-refresh loop started (every {CACHE_REFRESH_MINUTES} minutes)")
        
        while True:
            try:
                # Wait for 3 minutes
                await asyncio.sleep(CACHE_REFRESH_MINUTES * 60)
                
                if self._fetch_function and not self._is_fetching:
                    logging.info("⏰ Auto-refresh triggered (3 min interval)...")
                    await self.fetch_and_cache(self._fetch_function, force=True)
                    
            except asyncio.CancelledError:
                logging.info("Auto-refresh loop cancelled")
                break
            except Exception as e:
                logging.error(f"Auto-refresh error: {e}")
                await asyncio.sleep(30)  # Wait 30 seconds before retrying
    
    def start_auto_refresh(self, fetch_function: Callable):
        """Start the auto-refresh background task (every 3 minutes)"""
        self._fetch_function = fetch_function
        
        if self._auto_refresh_task is None or self._auto_refresh_task.done():
            self._auto_refresh_task = asyncio.create_task(self._auto_refresh_loop())
            logging.info(f"✅ Auto-refresh task started (refresh every {CACHE_REFRESH_MINUTES} min, persist for {CACHE_PERSIST_DAYS} days)")
    
    def stop_auto_refresh(self):
        """Stop the auto-refresh background task"""
        if self._auto_refresh_task and not self._auto_refresh_task.done():
            self._auto_refresh_task.cancel()
            logging.info("Auto-refresh task stopped")
    
    async def fetch_and_cache(self, fetch_function, force: bool = False) -> Dict:
        """
        Fetch fresh data and cache it.
        - force=True: Always fetch new data
        - force=False: Only fetch if cache needs refresh (3 min) or is invalid
        """
        # Use lock to prevent race conditions
        async with self._fetch_lock:
            if self._is_fetching:
                return {"status": "already_fetching", "message": "Data fetch already in progress"}
            
            # If not forcing, check if we actually need to refresh
            if not force and self.is_cache_valid() and not self.needs_refresh():
                return {
                    "status": "cache_valid", 
                    "message": f"Cache is fresh. Next refresh in {self.get_cache_info()['minutes_until_refresh']} minutes",
                    "cache_info": self.get_cache_info()
                }
            
            self._is_fetching = True
        
        try:
            logging.info("🔄 Fetching fresh FNO data...")
            
            # Fetch all stocks
            stocks = await fetch_function()
            
            if stocks:
                self._data = {
                    'stocks': stocks,
                    'fetch_timestamp': datetime.now().isoformat(),
                    'stock_count': len(stocks)
                }
                self._last_fetch = datetime.now()
                self._save_to_file()  # Persist for 5 days
                
                logging.info(f"✅ Cache refreshed: {len(stocks)} stocks at {self._last_fetch.strftime('%H:%M:%S')}")
                
                return {
                    "status": "success",
                    "message": f"Cached {len(stocks)} stocks (persists {CACHE_PERSIST_DAYS} days, refreshes every {CACHE_REFRESH_MINUTES} min)",
                    "cache_info": self.get_cache_info()
                }
            else:
                return {
                    "status": "error",
                    "message": "No data fetched"
                }
                
        except Exception as e:
            logging.error(f"Error fetching data for cache: {e}")
            return {
                "status": "error",
                "message": str(e)
            }
        finally:
            self._is_fetching = False
    
    def update_stock(self, symbol: str, data: Dict):
        """Update a single stock in cache (for real-time updates)"""
        stocks = self._data.get('stocks', [])
        for i, stock in enumerate(stocks):
            if stock.get('symbol') == symbol:
                stocks[i] = {**stock, **data, 'updated_at': datetime.now().isoformat()}
                return
        # If not found, add it
        stocks.append({**data, 'symbol': symbol, 'updated_at': datetime.now().isoformat()})
        self._data['stocks'] = stocks
    
    def clear_cache(self):
        """Clear the cache (useful for debugging)"""
        self._data = {}
        self._last_fetch = None
        if CACHE_FILE.exists():
            CACHE_FILE.unlink()
        logging.info("Cache cleared")


# Singleton instance
data_cache = DataCache()


def get_cache() -> DataCache:
    """Get the singleton cache instance"""
    return data_cache
