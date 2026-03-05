from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter()

# ── Course Data ────────────────────────────────────────────────

COURSES = [
    {
        "slug": "price-action-basics",
        "title": "Price Action Basics",
        "description": "Master candlestick patterns, support/resistance, and trend structure with real Nifty examples.",
        "lessons_count": 5,
        "duration": "2.5 hours",
        "level": "Beginner",
        "is_free": True,
        "image": "/images/courses/price-action.jpg",
        "lessons": [
            {
                "id": 1,
                "title": "Candlestick Anatomy",
                "slug": "candlestick-anatomy",
                "duration": "30 min",
                "content": """## Candlestick Anatomy

Every candle tells a story. In Indian markets, understanding candlestick patterns on Nifty and BankNifty is your first edge.

### The Four Parts
- **Open**: Where the candle began trading
- **Close**: Where it ended (green = close > open, red = close < open)
- **High**: The peak reached — upper wick
- **Low**: The trough — lower wick

### Key Patterns for F&O
1. **Marubozu** — Full body, no wicks. Strong conviction.
2. **Doji** — Open ≈ Close. Indecision. Watch the next candle.
3. **Hammer** — Small body at top, long lower wick. Bullish reversal at support.
4. **Shooting Star** — Small body at bottom, long upper wick. Bearish at resistance.
5. **Engulfing** — Current candle completely engulfs previous. Strong signal.

### Key Takeaway
Never trade a single candle in isolation. Always confirm with the next candle and volume.
""",
            },
            {
                "id": 2,
                "title": "Support & Resistance",
                "slug": "support-resistance",
                "duration": "30 min",
                "content": """## Support & Resistance

The two most important concepts in technical analysis. Where price has turned before, it tends to turn again.

### Drawing Levels Correctly
- **Support**: Connect 2+ swing lows where price bounced UP
- **Resistance**: Connect 2+ swing highs where price reversed DOWN
- Use **zones** (not exact lines) — price is messy

### Types
1. **Horizontal S/R** — Classic, strongest
2. **Dynamic S/R** — Moving averages (EMA 20, 50, 200)
3. **S/R Flip** — When support breaks, it becomes resistance (and vice versa)
4. **Round Numbers** — 22000, 22500, 23000 on Nifty act as psychological S/R

### F&O Application
- Sell options at strong S/R levels (they tend to hold)
- Buy options when S/R breaks with volume confirmation

### Key Takeaway
The more times a level is tested, the weaker it becomes. Fresh levels are strongest.
""",
            },
            {
                "id": 3,
                "title": "Trend Structure",
                "slug": "trend-structure",
                "duration": "30 min",
                "content": """## Trend Structure

Understanding whether the market is trending or ranging determines your entire strategy.

### Uptrend (Higher Highs + Higher Lows)
Each swing makes a new high, and each pullback holds above the previous low. Buy dips.

### Downtrend (Lower Highs + Lower Lows)
Each swing makes a new low, and each rally fails below the previous high. Sell rallies.

### Range (Consolidation)
Price bounces between support and resistance. Sell options (theta decay).

### Trend Breaks
- **Break of Structure (BOS)**: Price violates the last swing point. Trend may continue.
- **Change of Character (CHoCH)**: First higher high in a downtrend or first lower low in an uptrend.

### Key Takeaway
The trend is your friend until it bends. Always identify trend structure before placing an F&O trade.
""",
            },
            {
                "id": 4,
                "title": "Chart Patterns",
                "slug": "chart-patterns",
                "duration": "30 min",
                "content": """## Chart Patterns

Chart patterns are consolidation structures that predict the next move.

### Continuation Patterns
- **Bull Flag**: Sharp rally → sideways/down channel → breakout up
- **Bear Flag**: Sharp drop → sideways/up channel → breakdown
- **Pennant**: Converging trendlines after strong move → breakout in original direction

### Reversal Patterns
- **Head & Shoulders**: Three peaks (middle highest) → neckline break = bearish
- **Inverse H&S**: Three troughs (middle lowest) → neckline break = bullish
- **Double Top/Bottom**: Two failures at same level → reversal confirmed

### Volume Confirmation
Real breakouts come with volume surge (2x+ average). Fake breakouts have low volume.

### Key Takeaway
Pattern recognition takes practice. Start with flags and double tops — they're most reliable on Nifty charts.
""",
            },
            {
                "id": 5,
                "title": "Multi-Timeframe Analysis",
                "slug": "multi-timeframe-analysis",
                "duration": "30 min",
                "content": """## Multi-Timeframe Analysis

Professional traders never trade on a single timeframe. The top-down approach gives you edge.

### The 3-Timeframe Method
1. **Daily** — Identify the primary trend and key S/R levels
2. **4-Hour** — Identify the intermediate trend and recent patterns
3. **15-Minute** — Find precise entry/exit triggers

### Alignment Rule
Only take trades where all 3 timeframes agree:
- Daily uptrend + 4H pullback to support + 15min bullish candle = BUY
- Daily downtrend + 4H rally to resistance + 15min bearish candle = SELL

### For F&O Traders
- **Expiry-day trades**: Use 5min + 15min + 1H alignment
- **Swing trades (2-5 days)**: Use 1H + 4H + Daily alignment
- **Positional (1-4 weeks)**: Use 4H + Daily + Weekly alignment

### Key Takeaway
Higher timeframe wins. If daily is bearish but 15min is bullish, the daily trend will likely dominate.
""",
            },
        ],
    },
    {
        "slug": "options-strategies",
        "title": "Options Strategies",
        "description": "From single-leg trades to iron condors — learn every strategy with real P&L examples.",
        "lessons_count": 5,
        "duration": "3 hours",
        "level": "Intermediate",
        "is_free": False,
        "image": "/images/courses/options-strategies.jpg",
        "lessons": [
            {
                "id": 1,
                "title": "Options Basics",
                "slug": "options-basics",
                "duration": "35 min",
                "content": """## Options Basics

Options give you the right (not obligation) to buy/sell at a specific price.

### CE (Call) vs PE (Put)
- **Call (CE)**: Right to BUY. Profits when price goes UP.
- **Put (PE)**: Right to SELL. Profits when price goes DOWN.

### ITM / ATM / OTM
- **ITM** (In The Money): Has intrinsic value. Expensive but high delta.
- **ATM** (At The Money): Strike ≈ current price. Highest theta decay.
- **OTM** (Out of The Money): Pure time value. Cheap but high risk.

### The Greeks (Simplified)
- **Delta**: How much option price moves per ₹1 stock move (0-1 for CE, -1-0 for PE)
- **Theta**: Daily time decay. Options lose value every day.
- **Vega**: Sensitivity to volatility. High VIX = expensive options.
- **Gamma**: Rate of delta change. Highest for ATM near expiry.

### Key Takeaway
Options are a game of probability. Understand Greeks before placing any trade.
""",
            },
            {"id": 2, "title": "Single Leg Strategies", "slug": "single-leg-strategies", "duration": "35 min", "content": "## Single Leg Strategies\n\nLong Call, Long Put, Covered Call — the building blocks."},
            {"id": 3, "title": "Spreads", "slug": "spreads", "duration": "35 min", "content": "## Spreads\n\nBull Call Spread, Bear Put Spread, Iron Condor — defined risk strategies."},
            {"id": 4, "title": "Expiry Day Strategies", "slug": "expiry-day-strategies", "duration": "35 min", "content": "## Expiry Day Strategies\n\n0DTE trading, straddle selling, gamma scalping for weekly expiry."},
            {"id": 5, "title": "Risk Management for F&O", "slug": "risk-management", "duration": "35 min", "content": "## Risk Management\n\nPosition sizing, 2% rule, max drawdown, and surviving the F&O market."},
        ],
    },
]


@router.get("/courses")
async def get_courses():
    """Get course catalog."""
    catalog = [
        {k: v for k, v in c.items() if k != "lessons"}
        for c in COURSES
    ]
    return {"data": catalog, "count": len(catalog)}


@router.get("/courses/{slug}")
async def get_course(slug: str):
    """Get a specific course with all lessons."""
    for course in COURSES:
        if course["slug"] == slug:
            return course
    return {"error": "Course not found"}


@router.get("/news")
async def get_news():
    """Get market news feed (placeholder)."""
    return {
        "data": [
            {
                "title": "Nifty crosses 23,000 as FIIs turn net buyers",
                "source": "ET Markets",
                "time": "2h ago",
                "category": "Market",
            },
            {
                "title": "RBI holds repo rate at 6.5% — markets react",
                "source": "Moneycontrol",
                "time": "4h ago",
                "category": "Policy",
            },
            {
                "title": "BankNifty: Weekly options expiry today — key levels to watch",
                "source": "LiveMint",
                "time": "6h ago",
                "category": "Derivatives",
            },
        ],
        "count": 3,
    }


@router.get("/calendar")
async def get_calendar():
    """Get market calendar events."""
    return {
        "data": [
            {
                "date": "2026-03-06",
                "event": "Weekly Options Expiry (BankNifty)",
                "type": "expiry",
            },
            {
                "date": "2026-03-13",
                "event": "Weekly Options Expiry (BankNifty)",
                "type": "expiry",
            },
            {
                "date": "2026-03-26",
                "event": "Monthly F&O Expiry (Nifty + All Stocks)",
                "type": "monthly_expiry",
            },
        ],
        "count": 3,
    }
