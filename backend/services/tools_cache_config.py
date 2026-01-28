"""
Tools Cache Configuration
Categorizes all tools into:
1. Batch Cache (3-minute refresh) - For scanners and analytical tools
2. Real-time Cache (10-30 second refresh) - For tick-by-tick data tools
"""

# =====================================================
# CATEGORY 1: BATCH CACHE TOOLS (3-minute refresh)
# These tools work fine with data that's 3 minutes old
# =====================================================
BATCH_CACHE_TOOLS = {
    "scanners": [
        {
            "endpoint": "/scanners/gainers",
            "name": "Day Gainers Scanner",
            "description": "Top gaining stocks of the day",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/losers", 
            "name": "Day Losers Scanner",
            "description": "Top losing stocks of the day",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/high-volume",
            "name": "High Volume Scanner",
            "description": "Stocks with unusual volume activity",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/swing",
            "name": "Swing Scanner",
            "description": "Swing trading opportunities",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/reversals",
            "name": "Reversal Radar",
            "description": "Potential reversal patterns",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/breakouts",
            "name": "Breakout Beacon",
            "description": "Breakout candidates",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/market-pulse",
            "name": "Market Pulse",
            "description": "Overall market sentiment",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/positional-buildups",
            "name": "Positional Buildups",
            "description": "Long-term position building",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/sector-rotation",
            "name": "Sector Rotation",
            "description": "Money flow between sectors",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/sector-scope",
            "name": "Sector Scope",
            "description": "Sector-wise analysis",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/insider-strategy",
            "name": "Insider Strategy",
            "description": "Smart money tracking",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/fno-stocks",
            "name": "F&O Stocks",
            "description": "All F&O eligible stocks",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/fno-by-sector",
            "name": "F&O by Sector",
            "description": "F&O stocks grouped by sector",
            "refresh": "3 min"
        },
        {
            "endpoint": "/scanners/price-screener",
            "name": "Price Screener",
            "description": "Filter stocks by price criteria",
            "refresh": "3 min"
        },
    ],
    "analysis_tools": [
        {
            "endpoint": "/tools/sector-performance",
            "name": "Sector Performance",
            "description": "Performance of all sectors",
            "refresh": "3 min"
        },
        {
            "endpoint": "/tools/swing-spectrum",
            "name": "Swing Spectrum",
            "description": "Swing trading analysis",
            "refresh": "3 min"
        },
        {
            "endpoint": "/tools/momentum-matrix",
            "name": "Momentum Matrix",
            "description": "Multi-timeframe momentum",
            "refresh": "3 min"
        },
        {
            "endpoint": "/tools/ohlc-scanner",
            "name": "OHLC Scanner",
            "description": "OHLC pattern detection",
            "refresh": "3 min"
        },
        {
            "endpoint": "/tools/fno-heatmap",
            "name": "F&O Heatmap",
            "description": "Visual F&O activity map",
            "refresh": "3 min"
        },
        {
            "endpoint": "/tools/earnings-calendar",
            "name": "Earnings Calendar",
            "description": "Upcoming results",
            "refresh": "3 min"
        },
        {
            "endpoint": "/market/index-contribution",
            "name": "Index Contribution",
            "description": "Stock contribution to index",
            "refresh": "3 min"
        },
    ],
    "market_data": [
        {
            "endpoint": "/nse/gainers-losers",
            "name": "NSE Gainers/Losers",
            "description": "Official NSE data",
            "refresh": "3 min"
        },
        {
            "endpoint": "/nse/sector-performance",
            "name": "NSE Sector Performance",
            "description": "NSE sector indices",
            "refresh": "3 min"
        },
        {
            "endpoint": "/nse/52week-high-low",
            "name": "52 Week High/Low",
            "description": "52-week extremes",
            "refresh": "3 min"
        },
        {
            "endpoint": "/nse/volume-shockers",
            "name": "Volume Shockers",
            "description": "Unusual volume",
            "refresh": "3 min"
        },
        {
            "endpoint": "/nse/fii-dii",
            "name": "FII/DII Data",
            "description": "Institutional activity",
            "refresh": "3 min"
        },
        {
            "endpoint": "/nse/participant-oi",
            "name": "Participant OI",
            "description": "Participant-wise OI",
            "refresh": "3 min"
        },
    ]
}

# =====================================================
# CATEGORY 2: REAL-TIME CACHE TOOLS (10-30 second refresh)
# These tools need near real-time tick-by-tick data
# =====================================================
REALTIME_CACHE_TOOLS = {
    "live_pricing": [
        {
            "endpoint": "/market/live",
            "name": "Live Market Data",
            "description": "Real-time index prices",
            "refresh": "10 sec",
            "uses_websocket": True
        },
        {
            "endpoint": "/market/quotes",
            "name": "Live Quotes",
            "description": "Real-time stock quotes",
            "refresh": "10 sec",
            "uses_websocket": True
        },
        {
            "endpoint": "/ticker-data",
            "name": "Ticker Data",
            "description": "Scrolling ticker prices",
            "refresh": "10 sec",
            "uses_websocket": True
        },
        {
            "endpoint": "/stock/{symbol}",
            "name": "Stock Detail",
            "description": "Individual stock data",
            "refresh": "30 sec",
            "uses_websocket": False
        },
    ],
    "options_tools": [
        {
            "endpoint": "/nse/option-chain/{symbol}",
            "name": "Option Chain",
            "description": "Live option chain with Greeks",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/scanners/option-apex",
            "name": "Option Apex",
            "description": "Option trading opportunities",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/scanners/option-clock",
            "name": "Option Clock",
            "description": "Time-based option analysis",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/tools/option-oi-chart",
            "name": "OI Chart",
            "description": "Open Interest visualization",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/tools/premium-pulse",
            "name": "Premium Pulse",
            "description": "Option premium tracking",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/tools/ltp-calculator",
            "name": "LTP Calculator",
            "description": "Option price calculator",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/options/iv-skew/{symbol}",
            "name": "IV Skew",
            "description": "Implied Volatility analysis",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/options/gex/{symbol}",
            "name": "Gamma Exposure (GEX)",
            "description": "Market maker positioning",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/tools/oi-compass",
            "name": "OI Compass",
            "description": "OI-based direction",
            "refresh": "30 sec",
            "uses_websocket": False
        },
    ],
    "alerts_watchlist": [
        {
            "endpoint": "/alerts",
            "name": "Price Alerts",
            "description": "Real-time alert monitoring",
            "refresh": "10 sec",
            "uses_websocket": True
        },
        {
            "endpoint": "/watchlist",
            "name": "Watchlist",
            "description": "Real-time watchlist prices",
            "refresh": "10 sec",
            "uses_websocket": True
        },
    ],
    "charts": [
        {
            "endpoint": "/charts/intraday/{symbol}",
            "name": "Intraday Chart",
            "description": "Live intraday candles",
            "refresh": "10 sec",
            "uses_websocket": True
        },
        {
            "endpoint": "/chart-data/{symbol}",
            "name": "Chart Data",
            "description": "Trading chart data",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/tools/signal-forge",
            "name": "Signal Forge",
            "description": "Real-time trading signals",
            "refresh": "30 sec",
            "uses_websocket": False
        },
        {
            "endpoint": "/tools/trade-signals",
            "name": "Trade Signals",
            "description": "Buy/Sell signals",
            "refresh": "30 sec",
            "uses_websocket": False
        },
    ]
}

# =====================================================
# STATIC DATA (No refresh needed - daily/weekly updates)
# =====================================================
STATIC_CACHE_TOOLS = {
    "reference_data": [
        {
            "endpoint": "/nse/holidays",
            "name": "Market Holidays",
            "description": "Holiday calendar",
            "refresh": "Daily"
        },
        {
            "endpoint": "/nse/ipo",
            "name": "IPO Data",
            "description": "Upcoming IPOs",
            "refresh": "Daily"
        },
        {
            "endpoint": "/nse/corporate-actions",
            "name": "Corporate Actions",
            "description": "Dividends, splits, etc.",
            "refresh": "Daily"
        },
        {
            "endpoint": "/calendar/events",
            "name": "Market Events",
            "description": "Important market events",
            "refresh": "Daily"
        },
        {
            "endpoint": "/fno-stocks-list",
            "name": "F&O Stocks List",
            "description": "Official F&O list",
            "refresh": "Weekly"
        },
    ]
}


def get_all_batch_cache_endpoints():
    """Get all endpoints that use 3-minute batch cache"""
    endpoints = []
    for category, tools in BATCH_CACHE_TOOLS.items():
        for tool in tools:
            endpoints.append(tool["endpoint"])
    return endpoints


def get_all_realtime_cache_endpoints():
    """Get all endpoints that need real-time cache"""
    endpoints = []
    for category, tools in REALTIME_CACHE_TOOLS.items():
        for tool in tools:
            endpoints.append(tool["endpoint"])
    return endpoints


def get_tools_summary():
    """Get summary of all tools for API response"""
    return {
        "batch_cache_3min": {
            "description": "Tools updated every 3 minutes (use cached FNO data)",
            "total_tools": sum(len(tools) for tools in BATCH_CACHE_TOOLS.values()),
            "categories": {
                category: [{"name": t["name"], "endpoint": t["endpoint"]} for t in tools]
                for category, tools in BATCH_CACHE_TOOLS.items()
            }
        },
        "realtime_cache_30sec": {
            "description": "Tools needing tick-by-tick data (30-second cache)",
            "total_tools": sum(len(tools) for tools in REALTIME_CACHE_TOOLS.values()),
            "categories": {
                category: [{"name": t["name"], "endpoint": t["endpoint"], "websocket": t.get("uses_websocket", False)} for t in tools]
                for category, tools in REALTIME_CACHE_TOOLS.items()
            }
        },
        "static_daily": {
            "description": "Reference data (daily/weekly updates)",
            "total_tools": sum(len(tools) for tools in STATIC_CACHE_TOOLS.values()),
            "categories": {
                category: [{"name": t["name"], "endpoint": t["endpoint"]} for t in tools]
                for category, tools in STATIC_CACHE_TOOLS.items()
            }
        }
    }
