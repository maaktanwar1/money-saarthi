from fastapi import APIRouter
from app.services.token_service import TokenService

router = APIRouter()
token_service = TokenService()


@router.get("/balance")
async def get_balance(user_id: str = "demo"):
    """Get current token balance."""
    return await token_service.get_balance(user_id)


@router.get("/usage")
async def get_usage(user_id: str = "demo"):
    """Get token usage history."""
    history = await token_service.get_usage_history(user_id)
    return {"data": history, "count": len(history)}


@router.post("/purchase")
async def purchase_tokens():
    """Buy token top-up (₹99 = 200 tokens). Phase 3."""
    return {"message": "Token purchase via Razorpay coming in Phase 3"}
