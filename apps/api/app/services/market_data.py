import logging
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import httpx
from app.config import settings

logger = logging.getLogger(__name__)


class DataUnavailableError(Exception):
    """Raised when all data sources fail."""
    pass


class DhanSource:
    """Primary data source — Dhan API v2."""
    name = "dhan"

    def __init__(self, api_key: str, client_id: str):
        self.api_key = api_key
        self.client_id = client_id
        self.base_url = "https://api.dhan.co/v2"
        self.headers = {"access-token": api_key, "Content-Type": "application/json"}

    async def fetch(self, symbols: List[str]) -> List[Dict]:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.post(
                f"{self.base_url}/marketfeed/ltp",
                headers=self.headers,
                json={"NSE_EQ": symbols},
            )
            resp.raise_for_status()
            return resp.json().get("data", [])

    async def fetch_indices(self) -> Dict:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(
                f"{self.base_url}/marketfeed/ltp",
                headers=self.headers,
                params={"symbols": "NIFTY 50,NIFTY BANK,INDIA VIX"},
            )
            resp.raise_for_status()
            return resp.json()

    async def fetch_option_chain(self, symbol: str, expiry: str) -> Dict:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(
                f"{self.base_url}/optionchain",
                headers=self.headers,
                params={"symbol": symbol, "expiry": expiry},
            )
            resp.raise_for_status()
            return resp.json()

    async def fetch_historical(self, symbol: str, days: int = 30) -> List[Dict]:
        """Fetch daily OHLCV candles from Dhan historical charts API."""
        to_date = datetime.utcnow()
        from_date = to_date - timedelta(days=days + 5)  # buffer for holidays
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(
                f"{self.base_url}/charts/historical",
                headers=self.headers,
                json={
                    "symbol": symbol,
                    "exchangeSegment": "NSE_EQ",
                    "instrument": "EQUITY",
                    "fromDate": from_date.strftime("%Y-%m-%d"),
                    "toDate": to_date.strftime("%Y-%m-%d"),
                },
            )
            resp.raise_for_status()
            data = resp.json()
            candles = data.get("data", [])
            return [
                {
                    "date": c.get("start_Time", c.get("timestamp", "")),
                    "open": c.get("open", 0),
                    "high": c.get("high", 0),
                    "low": c.get("low", 0),
                    "close": c.get("close", 0),
                    "volume": c.get("volume", 0),
                }
                for c in candles[-days:]
            ]


class NSEDirectSource:
    """Fallback — NSE India direct API with session management."""
    name = "nse_direct"
    BASE_URL = "https://www.nseindia.com/api"
    HEADERS = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
    }

    async def _get_session(self, client: httpx.AsyncClient):
        """Get session cookies from NSE homepage."""
        await client.get("https://www.nseindia.com", headers=self.HEADERS)

    async def fetch(self, symbols: List[str]) -> List[Dict]:
        async with httpx.AsyncClient(timeout=15) as client:
            await self._get_session(client)
            results = []
            for symbol in symbols[:50]:  # Batch to avoid rate limits
                try:
                    resp = await client.get(
                        f"{self.BASE_URL}/quote-equity?symbol={symbol}",
                        headers=self.HEADERS,
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        price_info = data.get("priceInfo", {})
                        results.append({
                            "symbol": symbol,
                            "ltp": price_info.get("lastPrice", 0),
                            "change": price_info.get("change", 0),
                            "change_pct": price_info.get("pChange", 0),
                            "volume": data.get("securityWiseDP", {}).get("quantityTraded", 0),
                        })
                except Exception:
                    continue
            return results

    async def fetch_indices(self) -> Dict:
        async with httpx.AsyncClient(timeout=15) as client:
            await self._get_session(client)
            resp = await client.get(
                f"{self.BASE_URL}/allIndices", headers=self.HEADERS
            )
            resp.raise_for_status()
            return resp.json()

    async def fetch_option_chain(self, symbol: str, expiry: str) -> Dict:
        async with httpx.AsyncClient(timeout=15) as client:
            await self._get_session(client)
            endpoint = "option-chain-indices" if symbol in ("NIFTY", "BANKNIFTY") else "option-chain-equities"
            resp = await client.get(
                f"{self.BASE_URL}/{endpoint}?symbol={symbol}",
                headers=self.HEADERS,
            )
            resp.raise_for_status()
            return resp.json()

    async def fetch_historical(self, symbol: str, days: int = 30) -> List[Dict]:
        """Fetch historical data from NSE equity bhavcopy (limited)."""
        # NSE doesn't have a simple historical endpoint for arbitrary ranges.
        # Return empty to fall through to Yahoo.
        return []


class YahooSource:
    """Emergency fallback — Yahoo Finance (delayed data)."""
    name = "yahoo"

    async def fetch(self, symbols: List[str]) -> List[Dict]:
        nse_symbols = [f"{s}.NS" for s in symbols]
        async with httpx.AsyncClient(timeout=10) as client:
            results = []
            for sym, orig in zip(nse_symbols, symbols):
                try:
                    resp = await client.get(
                        f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}",
                        params={"interval": "1d", "range": "1d"},
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        meta = data["chart"]["result"][0]["meta"]
                        results.append({
                            "symbol": orig,
                            "ltp": meta.get("regularMarketPrice", 0),
                            "change": meta.get("regularMarketPrice", 0) - meta.get("previousClose", 0),
                            "change_pct": round(
                                ((meta.get("regularMarketPrice", 0) - meta.get("previousClose", 0))
                                 / meta.get("previousClose", 1)) * 100, 2
                            ),
                            "volume": meta.get("regularMarketVolume", 0),
                        })
                except Exception:
                    continue
            return results

    async def fetch_indices(self) -> Dict:
        return {}

    async def fetch_option_chain(self, symbol: str, expiry: str) -> Dict:
        raise NotImplementedError("Yahoo doesn't support option chain")

    async def fetch_historical(self, symbol: str, days: int = 30) -> List[Dict]:
        """Fetch daily OHLCV candles from Yahoo Finance."""
        nse_symbol = f"{symbol}.NS"
        async with httpx.AsyncClient(timeout=15) as client:
            period1 = int((datetime.utcnow() - timedelta(days=days + 5)).timestamp())
            period2 = int(datetime.utcnow().timestamp())
            resp = await client.get(
                f"https://query1.finance.yahoo.com/v8/finance/chart/{nse_symbol}",
                params={"interval": "1d", "period1": period1, "period2": period2},
            )
            if resp.status_code != 200:
                return []
            data = resp.json()
            result_data = data.get("chart", {}).get("result", [{}])[0]
            timestamps = result_data.get("timestamp", [])
            quotes = result_data.get("indicators", {}).get("quote", [{}])[0]
            if not timestamps:
                return []
            candles = []
            for i, ts in enumerate(timestamps):
                candles.append({
                    "date": datetime.utcfromtimestamp(ts).strftime("%Y-%m-%d"),
                    "open": (quotes.get("open") or [])[i] or 0,
                    "high": (quotes.get("high") or [])[i] or 0,
                    "low": (quotes.get("low") or [])[i] or 0,
                    "close": (quotes.get("close") or [])[i] or 0,
                    "volume": (quotes.get("volume") or [])[i] or 0,
                })
            return candles[-days:]


class MarketDataService:
    """Dhan API → NSE Direct → Yahoo Finance fallback chain."""

    def __init__(self):
        self.sources = []
        if settings.DHAN_API_KEY:
            self.sources.append(DhanSource(settings.DHAN_API_KEY, settings.DHAN_CLIENT_ID))
        self.sources.append(NSEDirectSource())
        self.sources.append(YahooSource())

    async def get_stock_data(self, symbols: List[str]) -> Dict:
        """Fetch live stock data with automatic fallback."""
        for source in self.sources:
            try:
                data = await source.fetch(symbols)
                if data and len(data) > 0:
                    return {
                        "data": data,
                        "source": source.name,
                        "timestamp": datetime.utcnow().isoformat(),
                    }
            except Exception as e:
                logger.warning(f"{source.name} failed: {e}")
                continue
        raise DataUnavailableError("All data sources failed")

    async def get_market_stats(self) -> Dict:
        """Fetch Nifty, BankNifty, VIX indices."""
        for source in self.sources:
            try:
                return await source.fetch_indices()
            except Exception:
                continue
        raise DataUnavailableError("Cannot fetch market stats")

    async def get_option_chain(self, symbol: str, expiry: str) -> Dict:
        """Fetch option chain for a symbol."""
        for source in self.sources:
            try:
                return await source.fetch_option_chain(symbol, expiry)
            except Exception:
                continue
        raise DataUnavailableError("Cannot fetch option chain")

    async def get_historical_candles(self, symbol: str, days: int = 30) -> List[Dict]:
        """Fetch daily OHLCV candles — Dhan → Yahoo fallback chain."""
        for source in self.sources:
            try:
                candles = await source.fetch_historical(symbol, days)
                if candles and len(candles) > 0:
                    return candles
            except Exception as e:
                logger.debug(f"Historical {source.name} failed for {symbol}: {e}")
                continue
        logger.warning(f"All historical sources failed for {symbol}")
        return []
