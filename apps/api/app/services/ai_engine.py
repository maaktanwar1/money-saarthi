import anthropic
from typing import Dict, Optional
from app.config import settings
from app.services.cache import cached

_client: Optional[anthropic.AsyncAnthropic] = None


def get_ai_client() -> Optional[anthropic.AsyncAnthropic]:
    """Lazy-init Anthropic client."""
    global _client
    if _client is None and settings.ANTHROPIC_API_KEY:
        _client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    return _client


@cached("ai:mood", ttl=300)
async def get_market_mood(
    pcr: float,
    vix: float,
    vix_change: float,
    fii_flow: float,
    advance_decline: float,
) -> Dict:
    """Combine multiple signals into Bullish/Neutral/Bearish score (0-100)."""
    score = 50  # Neutral baseline

    # PCR signal (>1.0 = bullish, <0.7 = bearish)
    if pcr > 1.2:
        score += 15
    elif pcr > 1.0:
        score += 8
    elif pcr < 0.7:
        score -= 15
    elif pcr < 0.85:
        score -= 8

    # VIX signal
    if vix < 13:
        score += 10
    elif vix < 16:
        score += 5
    elif vix > 20:
        score -= 15
    elif vix > 18:
        score -= 8

    # VIX direction
    if vix_change > 5:
        score -= 10
    elif vix_change < -5:
        score += 10

    # FII flow
    if fii_flow > 1000:
        score += 12
    elif fii_flow > 0:
        score += 5
    elif fii_flow < -1000:
        score -= 12
    elif fii_flow < 0:
        score -= 5

    # Advance-decline breadth
    if advance_decline > 2.0:
        score += 10
    elif advance_decline > 1.2:
        score += 5
    elif advance_decline < 0.5:
        score -= 10
    elif advance_decline < 0.8:
        score -= 5

    score = max(0, min(100, score))

    if score >= 65:
        mood = "Bullish"
    elif score <= 35:
        mood = "Bearish"
    else:
        mood = "Neutral"

    return {
        "mood": mood,
        "score": score,
        "bullish_pct": min(score, 100),
        "bearish_pct": max(100 - score, 0),
        "signals": {
            "pcr": {
                "value": pcr,
                "signal": "bullish" if pcr > 1.0 else "bearish" if pcr < 0.7 else "neutral",
            },
            "vix": {
                "value": vix,
                "signal": "bullish" if vix < 15 else "bearish" if vix > 18 else "neutral",
            },
            "fii_flow": {
                "value": fii_flow,
                "signal": "bullish" if fii_flow > 0 else "bearish",
            },
            "advance_decline": {
                "value": advance_decline,
                "signal": "bullish" if advance_decline > 1.2 else "bearish" if advance_decline < 0.8 else "neutral",
            },
        },
    }


@cached("ai:scanner_insight", ttl=300)
async def get_scanner_insight(stock_data: Dict) -> str:
    """Generate 2-line AI explanation for why a stock is notable."""
    ai = get_ai_client()
    if not ai:
        return "AI insights unavailable — API key not configured."

    try:
        response = await ai.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=100,
            messages=[
                {
                    "role": "user",
                    "content": f"""Given this F&O stock data: {stock_data}
Explain in exactly 2 sentences why this stock is notable right now.
Focus on: volume, OI changes, sector trends. Keep it actionable for an Indian F&O trader.
No disclaimers. No "as an AI". Just the insight.""",
                }
            ],
        )
        return response.content[0].text
    except Exception as e:
        return f"Could not generate insight: {str(e)}"
