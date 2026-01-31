# Money Saarthi Debug Report
**Date:** January 30, 2026, 5:45 PM IST (Post-Market)

## Phase 1: API Diagnostics

### ✅ Working APIs
| Endpoint | Status | Notes |
|----------|--------|-------|
| `/api/scanners/day-losers` | ✅ Working | Returns 15 stocks |
| `/api/scanners/day-gainers` | ✅ Working | Returns 15 stocks |
| `/api/scanners/high-volume` | ✅ Working | Returns 9 stocks |
| `/api/scanners/swing` | ✅ Working | Returns 7 stocks |
| `/api/scanners/market-pulse` | ✅ Working | Hot/Bullish/Bearish data |
| `/api/tools/oi-compass` | ✅ Working | Full OI data with buildup |
| `/api/tools/trade-signals` | ✅ Working | Signal generation |
| `/api/ticker-data` | ✅ Working | Market indices |

### ⚠️ Issues Found
| Endpoint | Issue | Fix Required |
|----------|-------|--------------|
| `/api/scanners/oi-compass` | 404 - Wrong path | Frontend uses `/scanners/` but API is `/tools/` |
| `/api/tools/pattern-scanner` | Returns 0 patterns | Lower thresholds, add sample stocks |
| `/api/tools/pattern-matrix` | 404 Not Found | Endpoint missing in backend |
| `/api/tools/money-flow` | Returns 0 stocks | MFI calculation or threshold issue |

## Phase 1: UI Issues Identified
1. **OI Compass Page** - Uses wrong API endpoint (scanners vs tools)
2. **Pattern Scanner** - No results due to strict thresholds
3. **Pattern Matrix** - Missing backend endpoint
4. **Money Flow** - No results returned
5. **Desktop Sidebar** - Now fixed (always visible)
6. **Mobile Sidebar** - Now fixed (opens on tap only)

## Fixes Required
1. Fix OI Compass frontend to use correct API path
2. Add pattern-matrix endpoint to backend
3. Lower pattern detection thresholds
4. Fix Money Flow scanner logic
5. Add backtest/accuracy tracking to all scanners

## Performance Notes
- APIs respond in <500ms (good)
- No CORS errors detected
- Dhan API integration working
