from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import List

router = APIRouter()


class WatchlistItem(BaseModel):
    symbol: str


# In-memory store (replace with DB in production)
_watchlists: dict[str, List[str]] = {}


@router.get("")
async def get_watchlist(user_id: str = "demo"):
    """Get user's watchlist symbols."""
    symbols = _watchlists.get(user_id, [])
    return {"data": symbols, "count": len(symbols)}


@router.post("")
async def add_to_watchlist(item: WatchlistItem, user_id: str = "demo"):
    """Add a stock to the watchlist."""
    if user_id not in _watchlists:
        _watchlists[user_id] = []
    if item.symbol not in _watchlists[user_id]:
        _watchlists[user_id].append(item.symbol)
    return {"message": f"{item.symbol} added", "count": len(_watchlists[user_id])}


@router.delete("/{symbol}")
async def remove_from_watchlist(symbol: str, user_id: str = "demo"):
    """Remove a stock from the watchlist."""
    if user_id in _watchlists and symbol in _watchlists[user_id]:
        _watchlists[user_id].remove(symbol)
    return {"message": f"{symbol} removed"}
