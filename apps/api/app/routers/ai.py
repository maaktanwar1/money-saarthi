from fastapi import APIRouter, Query
from app.services.ai_engine import get_market_mood, get_scanner_insight

router = APIRouter()


@router.get("/mood")
async def get_mood():
    """Market mood engine — combines PCR, VIX, FII flow, breadth into a score."""
    # TODO: Fetch real-time values from market data service
    result = await get_market_mood(
        pcr=1.05,
        vix=14.2,
        vix_change=-2.3,
        fii_flow=450.0,
        advance_decline=1.45,
    )
    return result


@router.get("/scanner-insight/{symbol}")
async def get_insight(symbol: str):
    """AI-generated 2-line explanation for why a stock is notable."""
    stock_data = {
        "symbol": symbol,
        "change_pct": 3.5,
        "volume_ratio": 2.1,
        "oi_change_pct": 15.2,
    }
    insight = await get_scanner_insight(stock_data)
    return {"symbol": symbol, "insight": insight}


@router.post("/strategy-recommend")
async def recommend_strategy(request: dict):
    """AI strategy recommender (Phase 3)."""
    return {
        "message": "Strategy recommender coming in Phase 3",
        "request": request,
    }
