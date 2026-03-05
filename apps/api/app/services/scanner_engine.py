import asyncio
import logging
from typing import List, Dict, Optional
from app.services.market_data import MarketDataService, DataUnavailableError
from app.services.cache import cached
from app.utils.fno_stocks import FNO_STOCKS, get_sector
from app.utils.indicators import calculate_ema, calculate_rsi

logger = logging.getLogger(__name__)

# Concurrency limit for parallel candle fetches
_SWING_SEMAPHORE = asyncio.Semaphore(10)


class ScannerEngine:
    """Core scanning engine — processes F&O stocks through various filters.

    Architecture (per spec):
      - Data via Dhan API → NSE Direct → Yahoo Finance fallback chain
      - All scanners cached in Redis with defined TTLs
      - TTLs: live scanners 30s, swing 300s, sectors 120s
    """

    def __init__(self, market_data: MarketDataService):
        self.market = market_data

    # ── shared helper ─────────────────────────────────────────────────

    async def _fetch_all_stocks(self) -> List[Dict]:
        """Shared fetch for all F&O stocks — single upstream call reused by scanners."""
        try:
            data = await self.market.get_stock_data(FNO_STOCKS)
            stocks = data.get("data", [])
            if not stocks:
                logger.warning("Market data returned empty stock list")
            return stocks
        except DataUnavailableError:
            logger.error("All data sources failed for stock data fetch")
            return []
        except Exception as e:
            logger.error(f"Unexpected error fetching stock data: {e}")
            return []

    @staticmethod
    def _compute_volume_ratio(stock: Dict) -> float:
        """Compute volume_ratio locally if upstream doesn't provide it."""
        if stock.get("volume_ratio"):
            return float(stock["volume_ratio"])
        volume = stock.get("volume", 0)
        avg_volume = stock.get("avg_volume", 0)
        if avg_volume and avg_volume > 0:
            return volume / avg_volume
        return 0.0

    @staticmethod
    def _format_stock(s: Dict) -> Dict:
        """Standard output shape for a stock row — keeps response consistent."""
        return {
            "symbol": s.get("symbol", ""),
            "ltp": s.get("ltp", 0),
            "change": s.get("change", 0),
            "change_pct": round(s.get("change_pct", 0), 2),
            "volume": s.get("volume", 0),
            "oi": s.get("oi"),
            "oi_change_pct": s.get("oi_change_pct"),
            "sector": s.get("sector", get_sector(s.get("symbol", ""))),
        }

    # ── scanners ──────────────────────────────────────────────────────

    @cached("scanner:gainers", ttl=30)
    async def day_gainers(self, limit: int = 30, sector: Optional[str] = None) -> List[Dict]:
        """Top F&O stocks by positive % change."""
        stocks = await self._fetch_all_stocks()
        if sector:
            stocks = [s for s in stocks if s.get("sector", get_sector(s.get("symbol", ""))) == sector]
        gainers = sorted(
            [s for s in stocks if s.get("change_pct", 0) > 0],
            key=lambda x: x.get("change_pct", 0),
            reverse=True,
        )
        return [self._format_stock(s) for s in gainers[:limit]]

    @cached("scanner:losers", ttl=30)
    async def day_losers(self, limit: int = 30, sector: Optional[str] = None) -> List[Dict]:
        """Bottom F&O stocks by negative % change."""
        stocks = await self._fetch_all_stocks()
        if sector:
            stocks = [s for s in stocks if s.get("sector", get_sector(s.get("symbol", ""))) == sector]
        losers = sorted(
            [s for s in stocks if s.get("change_pct", 0) < 0],
            key=lambda x: x.get("change_pct", 0),
        )
        return [self._format_stock(s) for s in losers[:limit]]

    @cached("scanner:high_volume", ttl=30)
    async def high_volume(self, limit: int = 30, min_ratio: float = 1.5) -> List[Dict]:
        """Stocks with volume significantly above average."""
        stocks = await self._fetch_all_stocks()
        # Compute volume_ratio locally if upstream didn't provide it
        for s in stocks:
            s["_vol_ratio"] = self._compute_volume_ratio(s)
        high_vol = sorted(
            [s for s in stocks if s["_vol_ratio"] > min_ratio],
            key=lambda x: x["_vol_ratio"],
            reverse=True,
        )
        return [
            {
                "symbol": s.get("symbol", ""),
                "ltp": s.get("ltp", 0),
                "change_pct": round(s.get("change_pct", 0), 2),
                "volume": s.get("volume", 0),
                "avg_volume": s.get("avg_volume"),
                "volume_ratio": round(s["_vol_ratio"], 2),
                "oi": s.get("oi"),
            }
            for s in high_vol[:limit]
        ]

    @cached("scanner:swing", ttl=300)
    async def swing_signals(self, limit: int = 20, signal_type: Optional[str] = None) -> List[Dict]:
        """EMA9/EMA21 crossover + RSI confirmation + volume confirmation.

        Uses asyncio.gather with semaphore for concurrent candle fetches.
        """

        async def _analyse_symbol(symbol: str) -> Optional[Dict]:
            async with _SWING_SEMAPHORE:
                try:
                    candles = await self.market.get_historical_candles(symbol, days=30)
                    if not candles or len(candles) < 22:
                        return None

                    closes = [c["close"] for c in candles]
                    volumes = [c["volume"] for c in candles]
                    ema9 = calculate_ema(closes, 9)
                    ema21 = calculate_ema(closes, 21)
                    rsi = calculate_rsi(closes, 14)

                    if not ema9 or not ema21 or not rsi:
                        return None

                    # Filter out None values from indicators for comparison
                    ema9_valid = [v for v in ema9 if v is not None]
                    ema21_valid = [v for v in ema21 if v is not None]
                    rsi_valid = [v for v in rsi if v is not None]

                    if len(ema9_valid) < 2 or len(ema21_valid) < 2 or len(rsi_valid) < 1:
                        return None

                    # Detect EMA crossover
                    if ema9_valid[-1] > ema21_valid[-1] and ema9_valid[-2] <= ema21_valid[-2]:
                        sig = "BUY"
                        confidence = "HIGH" if 40 <= rsi_valid[-1] <= 70 else "MEDIUM"
                    elif ema9_valid[-1] < ema21_valid[-1] and ema9_valid[-2] >= ema21_valid[-2]:
                        sig = "SELL"
                        confidence = "HIGH" if 30 <= rsi_valid[-1] <= 60 else "MEDIUM"
                    else:
                        return None

                    if signal_type and sig != signal_type:
                        return None

                    # Volume confirmation — use actual count, not hardcoded 20
                    recent_volumes = volumes[-20:]
                    avg_vol = sum(recent_volumes) / len(recent_volumes) if recent_volumes else 0
                    vol_confirmed = volumes[-1] > avg_vol if avg_vol > 0 else False

                    return {
                        "symbol": symbol,
                        "signal": sig,
                        "ltp": closes[-1],
                        "ema9": round(ema9_valid[-1], 2),
                        "ema21": round(ema21_valid[-1], 2),
                        "rsi": round(rsi_valid[-1], 2),
                        "confidence": confidence if vol_confirmed else "LOW",
                        "volume_confirmed": vol_confirmed,
                        "sector": get_sector(symbol),
                    }
                except Exception as e:
                    logger.debug(f"Swing analysis skipped for {symbol}: {e}")
                    return None

        # Run all symbol analyses concurrently (bounded by semaphore)
        results = await asyncio.gather(
            *[_analyse_symbol(sym) for sym in FNO_STOCKS],
            return_exceptions=True,
        )

        signals = [r for r in results if isinstance(r, dict)]
        signals.sort(
            key=lambda x: {"HIGH": 3, "MEDIUM": 2, "LOW": 1}.get(x["confidence"], 0),
            reverse=True,
        )
        return signals[:limit]

    @cached("scanner:sector_rotation", ttl=120)
    async def sector_rotation(self) -> List[Dict]:
        """Aggregate sector performance with top/bottom stocks."""
        stocks = await self._fetch_all_stocks()
        sectors: Dict[str, Dict] = {}

        for s in stocks:
            symbol = s.get("symbol", "")
            sector = s.get("sector", get_sector(symbol))
            if sector not in sectors:
                sectors[sector] = {"stocks": [], "total_change": 0.0, "count": 0}
            sectors[sector]["stocks"].append(s)
            sectors[sector]["total_change"] += s.get("change_pct", 0)
            sectors[sector]["count"] += 1

        result = []
        for name, info in sectors.items():
            avg = info["total_change"] / info["count"] if info["count"] > 0 else 0
            sorted_stocks = sorted(info["stocks"], key=lambda x: x.get("change_pct", 0), reverse=True)
            result.append({
                "sector": name,
                "avg_change_pct": round(avg, 2),
                "stock_count": info["count"],
                "top_gainer": sorted_stocks[0].get("symbol") if sorted_stocks else None,
                "top_loser": sorted_stocks[-1].get("symbol") if sorted_stocks else None,
                "stocks": [
                    {
                        "symbol": s.get("symbol", ""),
                        "ltp": s.get("ltp", 0),
                        "change_pct": round(s.get("change_pct", 0), 2),
                    }
                    for s in sorted_stocks[:5]
                ],
            })
        result.sort(key=lambda x: x["avg_change_pct"], reverse=True)
        return result
