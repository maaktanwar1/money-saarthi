"""
Unified Data Service - Single Source of Truth for Money Saarthi
===============================================================

PRIORITY ORDER:
1. DHAN API (Primary) - Live data with Greeks, OI, IV
2. Yahoo Finance (Fallback) - Free data when Dhan unavailable

This service:
- Fetches data from Dhan first
- Falls back to Yahoo Finance if Dhan fails/unavailable
- Caches all data centrally
- Auto-refreshes every 3 minutes
- Persists data for 5 days
"""

import os
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
from pathlib import Path
import json
import httpx
import yfinance as yf
from concurrent.futures import ThreadPoolExecutor
from dotenv import load_dotenv

# Load .env file to get credentials
ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / '.env')

logger = logging.getLogger(__name__)

# ═══════════════════════════════════════════════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════════

# Dhan API Configuration
DHAN_BASE_URL = "https://api.dhan.co/v2"
DHAN_ACCESS_TOKEN = os.getenv("DHAN_ACCESS_TOKEN", "")
DHAN_CLIENT_ID = os.getenv("DHAN_CLIENT_ID", "")

# Cache Configuration
CACHE_DIR = Path(__file__).parent.parent / "cache"
UNIFIED_CACHE_FILE = CACHE_DIR / "unified_data_cache.json"
CACHE_PERSIST_DAYS = 5
CACHE_REFRESH_MINUTES = 3

# Ensure cache directory exists
CACHE_DIR.mkdir(exist_ok=True)

# Thread pool for blocking operations
executor = ThreadPoolExecutor(max_workers=10)

# ═══════════════════════════════════════════════════════════════════════════════
# FNO STOCKS LIST (NSE F&O Universe)
# ═══════════════════════════════════════════════════════════════════════════════

FNO_STOCKS = [
    "RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "HDFC", "SBIN", 
    "BHARTIARTL", "HINDUNILVR", "ITC", "KOTAKBANK", "LT", "AXISBANK",
    "BAJFINANCE", "ASIANPAINT", "MARUTI", "SUNPHARMA", "TITAN", "ULTRACEMCO",
    "WIPRO", "NESTLEIND", "TECHM", "HCLTECH", "POWERGRID", "NTPC", "M&M",
    "TATASTEEL", "JSWSTEEL", "ONGC", "COALINDIA", "BAJAJFINSV", "DIVISLAB",
    "DRREDDY", "CIPLA", "GRASIM", "HEROMOTOCO", "EICHERMOT", "BRITANNIA",
    "HINDALCO", "ADANIPORTS", "BPCL", "INDUSINDBK", "SBILIFE", "HDFCLIFE",
    "TATACONSUM", "APOLLOHOSP", "UPL", "TATAMOTORS", "ADANIENT", "LTIM",
    "ICICIGI", "DMART", "VEDL", "ZOMATO", "PNB", "BANKBARODA", "CANBK",
    "FEDERALBNK", "IDFCFIRSTB", "INDHOTEL", "IRCTC", "JINDALSTEL", "LICI",
    "LUPIN", "MOTHERSON", "NAUKRI", "PIDILITIND", "PIIND", "POLYCAB",
    "PVR", "SAIL", "SIEMENS", "SRF", "TATAPOWER", "TORNTPHARM", "VOLTAS"
]

# Dhan Security ID Mapping (Key symbols)
DHAN_SYMBOL_MAP = {
    # Indices
    "NIFTY": {"exchange_segment": "NSE_FNO", "security_id": "26000"},
    "BANKNIFTY": {"exchange_segment": "NSE_FNO", "security_id": "26009"},
    "FINNIFTY": {"exchange_segment": "NSE_FNO", "security_id": "26037"},
    "MIDCPNIFTY": {"exchange_segment": "NSE_FNO", "security_id": "26074"},
    "SENSEX": {"exchange_segment": "BSE_FNO", "security_id": "1"},
    # Top FNO Stocks
    "RELIANCE": {"exchange_segment": "NSE_EQ", "security_id": "2885"},
    "TCS": {"exchange_segment": "NSE_EQ", "security_id": "11536"},
    "HDFCBANK": {"exchange_segment": "NSE_EQ", "security_id": "1333"},
    "INFY": {"exchange_segment": "NSE_EQ", "security_id": "1594"},
    "ICICIBANK": {"exchange_segment": "NSE_EQ", "security_id": "4963"},
    "SBIN": {"exchange_segment": "NSE_EQ", "security_id": "3045"},
    "BHARTIARTL": {"exchange_segment": "NSE_EQ", "security_id": "10604"},
    "HINDUNILVR": {"exchange_segment": "NSE_EQ", "security_id": "1394"},
    "ITC": {"exchange_segment": "NSE_EQ", "security_id": "1660"},
    "LT": {"exchange_segment": "NSE_EQ", "security_id": "11483"},
    "KOTAKBANK": {"exchange_segment": "NSE_EQ", "security_id": "1922"},
    "AXISBANK": {"exchange_segment": "NSE_EQ", "security_id": "5900"},
    "BAJFINANCE": {"exchange_segment": "NSE_EQ", "security_id": "317"},
    "MARUTI": {"exchange_segment": "NSE_EQ", "security_id": "10999"},
    "TITAN": {"exchange_segment": "NSE_EQ", "security_id": "3506"},
    "WIPRO": {"exchange_segment": "NSE_EQ", "security_id": "3787"},
    "TATASTEEL": {"exchange_segment": "NSE_EQ", "security_id": "3499"},
    "TATAMOTORS": {"exchange_segment": "NSE_EQ", "security_id": "3456"},
    "SUNPHARMA": {"exchange_segment": "NSE_EQ", "security_id": "3351"},
    "HCLTECH": {"exchange_segment": "NSE_EQ", "security_id": "7229"},
    "TECHM": {"exchange_segment": "NSE_EQ", "security_id": "13538"},
    "M&M": {"exchange_segment": "NSE_EQ", "security_id": "2031"},
    "NTPC": {"exchange_segment": "NSE_EQ", "security_id": "11630"},
    "POWERGRID": {"exchange_segment": "NSE_EQ", "security_id": "14977"},
    "ASIANPAINT": {"exchange_segment": "NSE_EQ", "security_id": "236"},
    "NESTLEIND": {"exchange_segment": "NSE_EQ", "security_id": "17963"},
    "ULTRACEMCO": {"exchange_segment": "NSE_EQ", "security_id": "11532"},
    "ONGC": {"exchange_segment": "NSE_EQ", "security_id": "2475"},
    "JSWSTEEL": {"exchange_segment": "NSE_EQ", "security_id": "11723"},
    "COALINDIA": {"exchange_segment": "NSE_EQ", "security_id": "20374"},
    "DRREDDY": {"exchange_segment": "NSE_EQ", "security_id": "881"},
    "CIPLA": {"exchange_segment": "NSE_EQ", "security_id": "694"},
    "GRASIM": {"exchange_segment": "NSE_EQ", "security_id": "1232"},
    "HINDALCO": {"exchange_segment": "NSE_EQ", "security_id": "1363"},
    "ADANIPORTS": {"exchange_segment": "NSE_EQ", "security_id": "15083"},
    "BPCL": {"exchange_segment": "NSE_EQ", "security_id": "526"},
    "INDUSINDBK": {"exchange_segment": "NSE_EQ", "security_id": "5258"},
    "DIVISLAB": {"exchange_segment": "NSE_EQ", "security_id": "10940"},
    "BRITANNIA": {"exchange_segment": "NSE_EQ", "security_id": "547"},
    "EICHERMOT": {"exchange_segment": "NSE_EQ", "security_id": "910"},
    "HEROMOTOCO": {"exchange_segment": "NSE_EQ", "security_id": "1348"},
    "BAJAJFINSV": {"exchange_segment": "NSE_EQ", "security_id": "16675"},
    "APOLLOHOSP": {"exchange_segment": "NSE_EQ", "security_id": "157"},
    "TATACONSUM": {"exchange_segment": "NSE_EQ", "security_id": "3432"},
    "ZOMATO": {"exchange_segment": "NSE_EQ", "security_id": "5097"},
    "ADANIENT": {"exchange_segment": "NSE_EQ", "security_id": "25"},
}


class UnifiedDataServiceError(Exception):
    """Custom exception for Unified Data Service"""
    def __init__(self, message: str, source: str = None, status_code: int = None):
        self.message = message
        self.source = source
        self.status_code = status_code
        super().__init__(self.message)


class UnifiedDataService:
    """
    Single source of truth for all market data.
    
    Priority:
    1. Dhan API (if credentials available)
    2. Yahoo Finance (fallback)
    
    Features:
    - Central cache for all data
    - Auto-refresh every 3 minutes
    - File persistence for 5 days
    - Graceful fallback between providers
    """
    
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
            
        # Data Storage
        self._cache: Dict[str, Any] = {
            "stocks": {},           # symbol -> stock data
            "indices": {},          # index -> data
            "option_chains": {},    # symbol -> option chain
            "scanners": {
                "gainers": [],
                "losers": [],
                "high_volume": [],
                "swing_setups": [],
                "oi_buildup": []
            },
            "meta": {
                "last_fetch": None,
                "last_dhan_success": None,
                "last_yahoo_success": None,
                "data_source": None,
                "stock_count": 0
            }
        }
        
        # State tracking
        self._is_fetching = False
        self._fetch_lock = asyncio.Lock()  # Lock for thread-safe fetching
        self._auto_refresh_task = None
        self._http_client = None
        self._dhan_available = bool(DHAN_ACCESS_TOKEN)
        
        # Rate limiting for Dhan
        self._last_dhan_call = 0
        self._dhan_rate_limit = asyncio.Lock()
        
        # Load cached data on startup
        self._load_from_file()
        
        self._initialized = True
        logger.info(f"✅ UnifiedDataService initialized. Dhan: {'enabled' if self._dhan_available else 'disabled'}")
    
    # ═══════════════════════════════════════════════════════════════════════════
    # FILE PERSISTENCE
    # ═══════════════════════════════════════════════════════════════════════════
    
    def _load_from_file(self):
        """Load cached data from file on startup"""
        try:
            if UNIFIED_CACHE_FILE.exists():
                with open(UNIFIED_CACHE_FILE, 'r') as f:
                    cached = json.load(f)
                    
                    last_fetch_str = cached.get("meta", {}).get("last_fetch")
                    if last_fetch_str:
                        last_fetch = datetime.fromisoformat(last_fetch_str)
                        file_age = datetime.now() - last_fetch
                        
                        if file_age.days < CACHE_PERSIST_DAYS:
                            self._cache = cached
                            logger.info(f"📦 Loaded cache: {len(cached.get('stocks', {}))} stocks (age: {file_age})")
                        else:
                            logger.info(f"📦 Cache expired ({file_age.days} days old)")
        except Exception as e:
            logger.error(f"Error loading cache: {e}")
    
    def _save_to_file(self):
        """Save cache to file for persistence"""
        try:
            with open(UNIFIED_CACHE_FILE, 'w') as f:
                json.dump(self._cache, f, indent=2, default=str)
            logger.info(f"💾 Cache saved: {len(self._cache.get('stocks', {}))} stocks")
        except Exception as e:
            logger.error(f"Error saving cache: {e}")
    
    # ═══════════════════════════════════════════════════════════════════════════
    # HTTP CLIENT
    # ═══════════════════════════════════════════════════════════════════════════
    
    async def _ensure_client(self):
        """Ensure HTTP client is initialized"""
        if self._http_client is None:
            self._http_client = httpx.AsyncClient(timeout=30.0)
    
    async def close(self):
        """Close HTTP client"""
        if self._http_client:
            await self._http_client.aclose()
            self._http_client = None
    
    # ═══════════════════════════════════════════════════════════════════════════
    # DHAN API METHODS
    # ═══════════════════════════════════════════════════════════════════════════
    
    def _get_dhan_headers(self) -> Dict[str, str]:
        """Get Dhan API headers - requires BOTH access-token AND client-id"""
        return {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "access-token": DHAN_ACCESS_TOKEN,
            "client-id": DHAN_CLIENT_ID  # Required for market data endpoints
        }
    
    async def _dhan_rate_limit_wait(self, endpoint_type: str = "quote"):
        """Enforce Dhan rate limits"""
        async with self._dhan_rate_limit:
            now = datetime.now().timestamp()
            if endpoint_type == "option_chain":
                wait_time = 3 - (now - self._last_dhan_call)  # 1 req/3sec
            else:
                wait_time = 1 - (now - self._last_dhan_call)  # 1 req/sec
            
            if wait_time > 0:
                await asyncio.sleep(wait_time)
            self._last_dhan_call = datetime.now().timestamp()
    
    async def _fetch_from_dhan(self, symbols: List[str]) -> Tuple[Dict[str, Any], bool]:
        """
        Fetch stock data from Dhan API
        
        Returns:
            Tuple of (data dict, success bool)
        """
        if not self._dhan_available:
            return {}, False
        
        await self._ensure_client()
        
        try:
            # Build request for LTP data
            nse_eq_ids = []
            symbol_to_id = {}
            
            for symbol in symbols:
                if symbol in DHAN_SYMBOL_MAP:
                    info = DHAN_SYMBOL_MAP[symbol]
                    if info["exchange_segment"] == "NSE_EQ":
                        nse_eq_ids.append(int(info["security_id"]))
                        symbol_to_id[info["security_id"]] = symbol
            
            if not nse_eq_ids:
                return {}, False
            
            # Rate limit
            await self._dhan_rate_limit_wait("quote")
            
            # Fetch OHLC data
            request_data = {"NSE_EQ": nse_eq_ids}
            
            response = await self._http_client.post(
                f"{DHAN_BASE_URL}/marketfeed/ohlc",
                headers=self._get_dhan_headers(),
                json=request_data
            )
            
            if response.status_code != 200:
                logger.warning(f"Dhan API error: {response.status_code}")
                return {}, False
            
            result = response.json()
            stocks_data = {}
            
            # Process response - Dhan returns {"data":{"NSE_EQ":{"security_id":{...}}}}
            for segment, items in result.get("data", {}).items():
                # items is a dict with security_id as keys
                if isinstance(items, dict):
                    for security_id, item_data in items.items():
                        symbol = symbol_to_id.get(str(security_id))
                        
                        if symbol and isinstance(item_data, dict):
                            ltp = item_data.get("last_price", 0)
                            ohlc = item_data.get("ohlc", {})
                            open_price = ohlc.get("open", 0)
                            high = ohlc.get("high", 0)
                            low = ohlc.get("low", 0)
                            prev_close = ohlc.get("close", open_price)
                            volume = item_data.get("volume", 0)
                            
                            change = ltp - prev_close if prev_close else 0
                            change_pct = (change / prev_close * 100) if prev_close else 0
                            
                            stocks_data[symbol] = {
                                "symbol": symbol,
                                "ltp": ltp,
                                "open": open_price,
                                "high": high,
                                "low": low,
                                "close": prev_close,
                                "change": round(change, 2),
                                "change_pct": round(change_pct, 2),
                                "volume": volume,
                                "data_source": "dhan",
                                "timestamp": datetime.now().isoformat()
                            }
            
            logger.info(f"✅ Dhan: Fetched {len(stocks_data)} stocks")
            return stocks_data, True
            
        except Exception as e:
            logger.error(f"Dhan fetch error: {e}")
            return {}, False
    
    async def fetch_option_chain_from_dhan(self, symbol: str, expiry: str = None) -> Dict[str, Any]:
        """Fetch option chain from Dhan API"""
        if not self._dhan_available:
            return {}
        
        await self._ensure_client()
        
        try:
            symbol_info = DHAN_SYMBOL_MAP.get(symbol.upper())
            if not symbol_info:
                return {}
            
            await self._dhan_rate_limit_wait("option_chain")
            
            # Get expiry list if not provided
            if not expiry:
                expiry_data = {
                    "UnderlyingScrip": int(symbol_info["security_id"]),
                    "ExchangeSegment": symbol_info["exchange_segment"]
                }
                
                response = await self._http_client.post(
                    f"{DHAN_BASE_URL}/optionchain/expirylist",
                    headers=self._get_dhan_headers(),
                    json=expiry_data
                )
                
                if response.status_code == 200:
                    expiries = response.json().get("data", [])
                    expiry = expiries[0] if expiries else None
            
            if not expiry:
                return {}
            
            # Fetch option chain
            await self._dhan_rate_limit_wait("option_chain")
            
            chain_data = {
                "UnderlyingScrip": int(symbol_info["security_id"]),
                "ExchangeSegment": symbol_info["exchange_segment"],
                "Expiry": expiry
            }
            
            response = await self._http_client.post(
                f"{DHAN_BASE_URL}/optionchain",
                headers=self._get_dhan_headers(),
                json=chain_data
            )
            
            if response.status_code == 200:
                result = response.json()
                option_data = result.get("data", {})
                
                processed = {
                    "symbol": symbol,
                    "expiry": expiry,
                    "underlying_price": option_data.get("UnderlyingPrice", 0),
                    "timestamp": datetime.now().isoformat(),
                    "data_source": "dhan",
                    "strikes": []
                }
                
                for strike_data in option_data.get("Data", []):
                    strike = {
                        "strike_price": strike_data.get("StrikePrice", 0),
                        "call": {
                            "oi": strike_data.get("CE_OI", 0),
                            "oi_change": strike_data.get("CE_OI_Change", 0),
                            "volume": strike_data.get("CE_Volume", 0),
                            "ltp": strike_data.get("CE_LTP", 0),
                            "iv": strike_data.get("CE_IV", 0),
                            "delta": strike_data.get("CE_Delta", 0),
                            "gamma": strike_data.get("CE_Gamma", 0),
                            "theta": strike_data.get("CE_Theta", 0),
                            "vega": strike_data.get("CE_Vega", 0),
                        },
                        "put": {
                            "oi": strike_data.get("PE_OI", 0),
                            "oi_change": strike_data.get("PE_OI_Change", 0),
                            "volume": strike_data.get("PE_Volume", 0),
                            "ltp": strike_data.get("PE_LTP", 0),
                            "iv": strike_data.get("PE_IV", 0),
                            "delta": strike_data.get("PE_Delta", 0),
                            "gamma": strike_data.get("PE_Gamma", 0),
                            "theta": strike_data.get("PE_Theta", 0),
                            "vega": strike_data.get("PE_Vega", 0),
                        }
                    }
                    processed["strikes"].append(strike)
                
                # Cache it
                self._cache["option_chains"][symbol] = processed
                logger.info(f"✅ Dhan: Fetched option chain for {symbol}")
                return processed
            
            return {}
            
        except Exception as e:
            logger.error(f"Dhan option chain error: {e}")
            return {}
    
    # ═══════════════════════════════════════════════════════════════════════════
    # YAHOO FINANCE METHODS (FALLBACK)
    # ═══════════════════════════════════════════════════════════════════════════
    
    def _fetch_from_yahoo_sync(self, symbols: List[str]) -> Dict[str, Any]:
        """Synchronous Yahoo Finance fetch (runs in thread pool)"""
        stocks_data = {}
        
        try:
            # Add .NS suffix for NSE stocks
            yahoo_symbols = [f"{s}.NS" if not s.endswith('.NS') else s for s in symbols]
            
            # Batch fetch
            tickers = yf.Tickers(' '.join(yahoo_symbols))
            
            for symbol in symbols:
                try:
                    yahoo_symbol = f"{symbol}.NS" if not symbol.endswith('.NS') else symbol
                    ticker = tickers.tickers.get(yahoo_symbol)
                    
                    if ticker:
                        info = ticker.info
                        
                        ltp = info.get('regularMarketPrice', info.get('currentPrice', 0))
                        prev_close = info.get('previousClose', info.get('regularMarketPreviousClose', ltp))
                        
                        change = ltp - prev_close if prev_close else 0
                        change_pct = (change / prev_close * 100) if prev_close else 0
                        
                        stocks_data[symbol] = {
                            "symbol": symbol,
                            "ltp": ltp,
                            "open": info.get('regularMarketOpen', info.get('open', 0)),
                            "high": info.get('regularMarketDayHigh', info.get('dayHigh', 0)),
                            "low": info.get('regularMarketDayLow', info.get('dayLow', 0)),
                            "close": prev_close,
                            "change": round(change, 2),
                            "change_pct": round(change_pct, 2),
                            "volume": info.get('regularMarketVolume', info.get('volume', 0)),
                            "avg_volume": info.get('averageVolume', 0),
                            "volume_ratio": round(
                                info.get('regularMarketVolume', 0) / info.get('averageVolume', 1) 
                                if info.get('averageVolume', 0) > 0 else 1, 2
                            ),
                            "market_cap": info.get('marketCap', 0),
                            "pe_ratio": info.get('trailingPE', 0),
                            "data_source": "yahoo_finance",
                            "timestamp": datetime.now().isoformat()
                        }
                except Exception as e:
                    logger.debug(f"Yahoo fetch error for {symbol}: {e}")
                    continue
            
            logger.info(f"📊 Yahoo: Fetched {len(stocks_data)} stocks")
            return stocks_data
            
        except Exception as e:
            logger.error(f"Yahoo batch fetch error: {e}")
            return stocks_data
    
    async def _fetch_from_yahoo(self, symbols: List[str]) -> Tuple[Dict[str, Any], bool]:
        """Fetch stock data from Yahoo Finance (async wrapper)"""
        loop = asyncio.get_event_loop()
        
        try:
            # Run synchronous yfinance in thread pool
            stocks_data = await loop.run_in_executor(
                executor,
                self._fetch_from_yahoo_sync,
                symbols
            )
            
            success = len(stocks_data) > 0
            return stocks_data, success
            
        except Exception as e:
            logger.error(f"Yahoo async fetch error: {e}")
            return {}, False
    
    # ═══════════════════════════════════════════════════════════════════════════
    # UNIFIED FETCH METHOD
    # ═══════════════════════════════════════════════════════════════════════════
    
    async def fetch_all_stocks(self, symbols: List[str] = None, force: bool = False) -> Dict[str, Any]:
        """
        Fetch stock data with DHAN FIRST priority, fallback to Yahoo.
        
        Args:
            symbols: List of symbols to fetch (default: FNO_STOCKS)
            force: Force refresh even if cache is fresh
        
        Returns:
            Dict of stock data keyed by symbol
        """
        # Use lock to prevent race conditions
        async with self._fetch_lock:
            if self._is_fetching:
                logger.info("⏳ Fetch already in progress, returning cache")
                return self._cache.get("stocks", {})
            
            # Check if cache is fresh (3 minute refresh)
            if not force and self._cache["meta"].get("last_fetch"):
                last_fetch = datetime.fromisoformat(self._cache["meta"]["last_fetch"])
                if datetime.now() - last_fetch < timedelta(minutes=CACHE_REFRESH_MINUTES):
                    return self._cache.get("stocks", {})
            
            self._is_fetching = True
        
        symbols = symbols or FNO_STOCKS
        stocks_data = {}
        data_source = None
        
        try:
            # ═══════════════════════════════════════════════════════════════════
            # PRIORITY 1: TRY DHAN FIRST
            # ═══════════════════════════════════════════════════════════════════
            if self._dhan_available:
                logger.info("🔄 Fetching from DHAN (primary)...")
                dhan_data, dhan_success = await self._fetch_from_dhan(symbols)
                
                if dhan_success and dhan_data:
                    stocks_data.update(dhan_data)
                    data_source = "dhan"
                    self._cache["meta"]["last_dhan_success"] = datetime.now().isoformat()
            
            # ═══════════════════════════════════════════════════════════════════
            # PRIORITY 2: FALLBACK TO YAHOO FOR MISSING SYMBOLS
            # ═══════════════════════════════════════════════════════════════════
            missing_symbols = [s for s in symbols if s not in stocks_data]
            
            if missing_symbols:
                logger.info(f"🔄 Fetching {len(missing_symbols)} missing stocks from Yahoo...")
                yahoo_data, yahoo_success = await self._fetch_from_yahoo(missing_symbols)
                
                if yahoo_success:
                    stocks_data.update(yahoo_data)
                    if not data_source:
                        data_source = "yahoo_finance"
                    else:
                        data_source = "dhan+yahoo"
                    self._cache["meta"]["last_yahoo_success"] = datetime.now().isoformat()
            
            # ═══════════════════════════════════════════════════════════════════
            # UPDATE CACHE
            # ═══════════════════════════════════════════════════════════════════
            if stocks_data:
                self._cache["stocks"] = stocks_data
                self._cache["meta"]["last_fetch"] = datetime.now().isoformat()
                self._cache["meta"]["data_source"] = data_source
                self._cache["meta"]["stock_count"] = len(stocks_data)
                
                # Update scanner data
                self._update_scanners()
                
                # Persist to file
                self._save_to_file()
                
                logger.info(f"✅ Unified fetch complete: {len(stocks_data)} stocks from {data_source}")
            
            return stocks_data
            
        except Exception as e:
            logger.error(f"Unified fetch error: {e}")
            return self._cache.get("stocks", {})
            
        finally:
            self._is_fetching = False
    
    # ═══════════════════════════════════════════════════════════════════════════
    # SCANNER DATA METHODS
    # ═══════════════════════════════════════════════════════════════════════════
    
    def _update_scanners(self):
        """Update scanner data from cached stocks"""
        stocks = list(self._cache.get("stocks", {}).values())
        
        if not stocks:
            return
        
        # Day Gainers (positive change, sorted by change_pct)
        gainers = [s for s in stocks if s.get("change_pct", 0) > 0]
        self._cache["scanners"]["gainers"] = sorted(
            gainers, key=lambda x: x.get("change_pct", 0), reverse=True
        )[:15]
        
        # Day Losers (negative change, sorted by change_pct)
        losers = [s for s in stocks if s.get("change_pct", 0) < 0]
        self._cache["scanners"]["losers"] = sorted(
            losers, key=lambda x: x.get("change_pct", 0)
        )[:15]
        
        # High Volume (volume_ratio > 1.3)
        high_volume = [s for s in stocks if s.get("volume_ratio", 1) > 1.3]
        self._cache["scanners"]["high_volume"] = sorted(
            high_volume, key=lambda x: x.get("volume_ratio", 1), reverse=True
        )[:20]
        
        logger.info(f"📊 Scanners updated: {len(self._cache['scanners']['gainers'])} gainers, "
                   f"{len(self._cache['scanners']['losers'])} losers")
    
    # ═══════════════════════════════════════════════════════════════════════════
    # PUBLIC GETTERS
    # ═══════════════════════════════════════════════════════════════════════════
    
    def get_all_stocks(self) -> List[Dict]:
        """Get all cached stock data as list"""
        return list(self._cache.get("stocks", {}).values())
    
    def get_stock(self, symbol: str) -> Optional[Dict]:
        """Get specific stock from cache"""
        return self._cache.get("stocks", {}).get(symbol.upper())
    
    def get_gainers(self, limit: int = 15) -> List[Dict]:
        """Get top gainers"""
        return self._cache.get("scanners", {}).get("gainers", [])[:limit]
    
    def get_losers(self, limit: int = 15) -> List[Dict]:
        """Get top losers"""
        return self._cache.get("scanners", {}).get("losers", [])[:limit]
    
    def get_high_volume(self, limit: int = 20) -> List[Dict]:
        """Get high volume stocks"""
        return self._cache.get("scanners", {}).get("high_volume", [])[:limit]
    
    def get_option_chain(self, symbol: str) -> Optional[Dict]:
        """Get cached option chain"""
        return self._cache.get("option_chains", {}).get(symbol.upper())
    
    def get_cache_info(self) -> Dict:
        """Get cache status information"""
        meta = self._cache.get("meta", {})
        last_fetch = meta.get("last_fetch")
        
        time_since = 0
        if last_fetch:
            time_since = (datetime.now() - datetime.fromisoformat(last_fetch)).total_seconds()
        
        return {
            "stock_count": meta.get("stock_count", 0),
            "data_source": meta.get("data_source", "none"),
            "last_fetch": meta.get("last_fetch"),
            "last_dhan_success": meta.get("last_dhan_success"),
            "last_yahoo_success": meta.get("last_yahoo_success"),
            "seconds_since_fetch": round(time_since),
            "is_stale": time_since > CACHE_REFRESH_MINUTES * 60,
            "dhan_enabled": self._dhan_available,
            "is_fetching": self._is_fetching,
            "scanners": {
                "gainers": len(self._cache.get("scanners", {}).get("gainers", [])),
                "losers": len(self._cache.get("scanners", {}).get("losers", [])),
                "high_volume": len(self._cache.get("scanners", {}).get("high_volume", []))
            }
        }
    
    # ═══════════════════════════════════════════════════════════════════════════
    # AUTO REFRESH
    # ═══════════════════════════════════════════════════════════════════════════
    
    async def _auto_refresh_loop(self):
        """Background loop that auto-refreshes cache every 3 minutes"""
        logger.info(f"🔄 Auto-refresh loop started (every {CACHE_REFRESH_MINUTES} minutes)")
        
        while True:
            try:
                await asyncio.sleep(CACHE_REFRESH_MINUTES * 60)
                
                if not self._is_fetching:
                    logger.info("⏰ Auto-refresh triggered...")
                    await self.fetch_all_stocks(force=True)
                    
            except asyncio.CancelledError:
                logger.info("Auto-refresh loop cancelled")
                break
            except Exception as e:
                logger.error(f"Auto-refresh error: {e}")
                await asyncio.sleep(30)
    
    def start_auto_refresh(self):
        """Start auto-refresh background task"""
        if self._auto_refresh_task is None or self._auto_refresh_task.done():
            self._auto_refresh_task = asyncio.create_task(self._auto_refresh_loop())
            logger.info("✅ Auto-refresh started")
    
    def stop_auto_refresh(self):
        """Stop auto-refresh background task"""
        if self._auto_refresh_task and not self._auto_refresh_task.done():
            self._auto_refresh_task.cancel()
            logger.info("Auto-refresh stopped")


# ═══════════════════════════════════════════════════════════════════════════════
# SINGLETON INSTANCE & HELPERS
# ═══════════════════════════════════════════════════════════════════════════════

_unified_service: Optional[UnifiedDataService] = None


def get_unified_service() -> UnifiedDataService:
    """Get singleton instance of UnifiedDataService"""
    global _unified_service
    if _unified_service is None:
        _unified_service = UnifiedDataService()
    return _unified_service


async def get_unified_data():
    """FastAPI dependency for UnifiedDataService"""
    return get_unified_service()


# ═══════════════════════════════════════════════════════════════════════════════
# CONVENIENCE FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════════════

async def fetch_stock_price(symbol: str) -> Optional[Dict]:
    """Quick helper to fetch single stock price"""
    service = get_unified_service()
    
    # Check cache first
    stock = service.get_stock(symbol)
    if stock:
        return stock
    
    # Fetch if not in cache
    await service.fetch_all_stocks([symbol])
    return service.get_stock(symbol)


async def fetch_multiple_prices(symbols: List[str]) -> Dict[str, Dict]:
    """Quick helper to fetch multiple stock prices"""
    service = get_unified_service()
    await service.fetch_all_stocks(symbols)
    
    result = {}
    for symbol in symbols:
        stock = service.get_stock(symbol)
        if stock:
            result[symbol] = stock
    
    return result


async def get_option_chain(symbol: str, expiry: str = None) -> Dict[str, Any]:
    """Quick helper to get option chain (Dhan priority)"""
    service = get_unified_service()
    
    # Try to fetch from Dhan
    chain = await service.fetch_option_chain_from_dhan(symbol, expiry)
    if chain:
        return chain
    
    # Return cached if available
    return service.get_option_chain(symbol) or {}
