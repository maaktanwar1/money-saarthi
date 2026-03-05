from typing import Dict

TOKEN_COSTS = {
    "scanner_view": 1,
    "ai_mood": 5,
    "ai_signal": 5,
    "ai_strategy": 10,
    "backtest_run": 15,
    "ai_portfolio_review": 20,
    "custom_scanner": 25,
    "strategy_builder": 3,
    "option_chain": 0,
    "watchlist": 0,
    "news": 0,
    "dashboard": 0,
    "courses": 0,
}

TIER_LIMITS = {
    "free": 50,
    "pro": 500,
    "premium": 2000,
}


class TokenService:
    """Manages daily token allocation and usage per user."""

    async def get_balance(self, user_id: str) -> Dict:
        """Get current token balance for a user."""
        # TODO: Query DB — SELECT daily_used, bonus_tokens, tier FROM users WHERE id = user_id
        # If new day, reset daily_used to 0
        return {
            "daily_remaining": 50,
            "bonus_tokens": 0,
            "tier": "free",
            "daily_limit": TIER_LIMITS["free"],
        }

    async def check_and_deduct(self, user_id: str, action: str) -> Dict:
        """Check if user has enough tokens and deduct if allowed."""
        cost = TOKEN_COSTS.get(action, 0)
        if cost == 0:
            return {"allowed": True, "cost": 0, "remaining": -1}

        balance = await self.get_balance(user_id)
        daily_remaining = balance["daily_remaining"]

        if daily_remaining >= cost:
            # TODO: UPDATE users SET daily_used = daily_used + cost WHERE id = user_id
            return {"allowed": True, "cost": cost, "remaining": daily_remaining - cost}
        elif balance["bonus_tokens"] >= cost:
            # TODO: UPDATE users SET bonus_tokens = bonus_tokens - cost WHERE id = user_id
            return {
                "allowed": True,
                "cost": cost,
                "remaining": daily_remaining,
                "bonus_used": True,
            }
        else:
            return {
                "allowed": False,
                "cost": cost,
                "remaining": daily_remaining,
                "message": "Insufficient tokens. Upgrade or buy top-up.",
            }

    async def get_usage_history(self, user_id: str) -> list:
        """Get token usage history for a user."""
        # TODO: Query DB for usage logs
        return []
