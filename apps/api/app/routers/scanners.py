from fastapi import APIRouter, Query
from typing import Optional
from app.services.market_data import MarketDataService
from app.services.scanner_engine import ScannerEngine

router = APIRouter()

# Initialize services
market_data = MarketDataService()
scanner = ScannerEngine(market_data)


@router.get("/day-gainers")
async def get_day_gainers(
    limit: int = Query(30, ge=1, le=100),
    sector: Optional[str] = Query(None),
):
    """Top F&O stocks by positive % change today."""
    try:
        data = await scanner.day_gainers(limit=limit, sector=sector)
        return {"data": data, "count": len(data), "scanner": "day-gainers"}
    except Exception as e:
        return {"data": [], "count": 0, "error": str(e)}


@router.get("/day-losers")
async def get_day_losers(
    limit: int = Query(30, ge=1, le=100),
    sector: Optional[str] = Query(None),
):
    """Bottom F&O stocks by negative % change today."""
    try:
        data = await scanner.day_losers(limit=limit, sector=sector)
        return {"data": data, "count": len(data), "scanner": "day-losers"}
    except Exception as e:
        return {"data": [], "count": 0, "error": str(e)}


@router.get("/high-volume")
async def get_high_volume(
    limit: int = Query(30, ge=1, le=100),
    min_ratio: float = Query(1.5, ge=1.0),
):
    """Stocks with volume significantly above daily average."""
    try:
        data = await scanner.high_volume(limit=limit, min_ratio=min_ratio)
        return {"data": data, "count": len(data), "scanner": "high-volume"}
    except Exception as e:
        return {"data": [], "count": 0, "error": str(e)}


@router.get("/swing")
async def get_swing_signals(
    limit: int = Query(20, ge=1, le=50),
    signal_type: Optional[str] = Query(None, regex="^(BUY|SELL)$"),
):
    """EMA crossover + RSI + volume confirmation swing signals."""
    try:
        data = await scanner.swing_signals(limit=limit, signal_type=signal_type)
        return {"data": data, "count": len(data), "scanner": "swing"}
    except Exception as e:
        return {"data": [], "count": 0, "error": str(e)}


@router.get("/sector-rotation")
async def get_sector_rotation():
    """Sector performance ranking with top/bottom stocks."""
    try:
        data = await scanner.sector_rotation()
        return {"data": data, "count": len(data), "scanner": "sector-rotation"}
    except Exception as e:
        return {"data": [], "count": 0, "error": str(e)}
