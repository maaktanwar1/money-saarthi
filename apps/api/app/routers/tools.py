from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import Optional, Literal
from app.services.margin_calc import MarginCalculator
from app.services.market_data import MarketDataService

router = APIRouter()

calculator = MarginCalculator()
market_data = MarketDataService()


class FuturesMarginRequest(BaseModel):
    symbol: str
    ltp: float
    action: Literal["BUY", "SELL"]
    sector: str = "default"


class OptionsMarginRequest(BaseModel):
    symbol: str
    ltp: float
    strike: float
    option_type: Literal["CE", "PE"]
    action: Literal["BUY", "SELL"]
    premium: float
    sector: str = "default"


@router.post("/margin/futures")
async def calculate_futures_margin(request: FuturesMarginRequest):
    """Calculate SPAN + exposure margin for a futures trade."""
    result = await calculator.calculate_futures(
        symbol=request.symbol,
        ltp=request.ltp,
        action=request.action,
        sector=request.sector,
    )
    return result


@router.post("/margin/options")
async def calculate_options_margin(request: OptionsMarginRequest):
    """Calculate margin for an options buy/sell trade."""
    result = await calculator.calculate_options(
        symbol=request.symbol,
        ltp=request.ltp,
        strike=request.strike,
        option_type=request.option_type,
        action=request.action,
        premium=request.premium,
        sector=request.sector,
    )
    return result


@router.get("/option-chain")
async def get_option_chain(
    symbol: str = Query(..., description="Symbol like NIFTY, BANKNIFTY, RELIANCE"),
    expiry: str = Query(..., description="Expiry date YYYY-MM-DD"),
):
    """Fetch option chain with strikes, premiums, OI, Greeks."""
    try:
        data = await market_data.get_option_chain(symbol, expiry)
        return data
    except Exception as e:
        return {"error": str(e), "data": None}
