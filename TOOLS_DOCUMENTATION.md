# Money Saarthi - Trading Tools Documentation

## Overview

This document provides comprehensive explanations of all trading tools available on Money Saarthi. Each tool includes methodology, interpretation guidelines, and trading rules.

---

## 📈 **1. Day Gainers Scanner**

### Purpose
Identifies high-momentum stocks for **intraday trading** based on multi-factor scoring.

### Methodology (100-Point Scoring System)

| Factor | Weight | Calculation |
|--------|--------|-------------|
| **Relative Strength** | 20 pts | Compares stock's performance vs NIFTY 50 |
| **Volume Surge** | 25 pts | Current volume vs 20-day average |
| **Price Action** | 20 pts | Position within day's range + gap analysis |
| **Gap Analysis** | 15 pts | Opening gap from previous close |
| **Momentum Confluence** | 20 pts | Price above key EMAs (8, 21, 55) |

### Signal Types

- **STRONG BUY** (Score ≥ 75): High conviction entry
- **BUY** (Score 55-74): Standard entry with confirmation
- **WATCH** (Score 40-54): Wait for confirmation
- **WEAK** (Score < 40): Avoid

### Entry/Exit Rules

**Entry:**
- Buy when score ≥ 60 AND price above VWAP
- Confirm with volume > 1.5× average

**Stop Loss:**
- ATR-based: Entry - (1.5 × ATR)
- Fixed: 0.5% below entry

**Target:**
- Target 1: Entry + (1.5 × ATR) → 1.5:1 R:R
- Target 2: Entry + (2.5 × ATR) → 2.5:1 R:R

---

## 📉 **2. Day Losers Scanner**

### Purpose
Identifies **short-selling** and **reversal** opportunities in weak stocks.

### Methodology

**Short Score (for shorting):**
- Based on selling pressure, volume on declines, break of support

**Reversal Score (for bounce plays):**
- Based on oversold conditions, volume-price divergence, support proximity

### Signal Types

- **SHORT**: Strong downtrend, fresh breakdown (Short the stock)
- **REVERSAL**: Oversold + divergence (Buy for bounce)
- **WEAK**: No clear setup
- **AVOID**: Choppy/unpredictable

### Trading Rules

**For Shorts:**
- Enter below day's VWAP
- Stop above day's high
- Target: Previous support level

**For Reversals:**
- Wait for reversal candle (hammer, engulfing)
- Enter with tight stop below day's low
- Target: VWAP or falling resistance

---

## 🔄 **3. Swing Scanner**

### Purpose
Identifies stocks for **swing trading** (1-10 days holding period) using trend-following logic.

### Methodology (100-Point Scoring System)

| Factor | Weight | What It Measures |
|--------|--------|------------------|
| **EMA Alignment** | 30 pts | Price > EMA20 > EMA50 > EMA200 |
| **Trend Strength** | 25 pts | ADX value (higher = stronger trend) |
| **Momentum** | 20 pts | RSI positioning (50-70 zone ideal) |
| **Volume** | 15 pts | Above-average volume on up days |
| **Risk/Reward** | 10 pts | Distance to support vs resistance |

### Signal Categories

- **STRONG BUY** (Score ≥ 70): Immediate entry
- **BUY** (Score 55-69): Entry on pullback
- **HOLD** (Score 40-54): Existing positions only
- **AVOID** (Score < 40): No trade

### Entry/Exit Framework

**Entry Criteria:**
1. Score ≥ 60
2. Price within 3% of EMA20
3. RSI < 70 (not overbought)
4. Volume > 1.2× average

**Stop Loss:**
- Below EMA50 OR below recent swing low

**Target:**
- Target 1: Recent resistance level
- Target 2: 1.5× the risk distance

---

## 💰 **4. Money Flow Tool**

### Purpose
Tracks **institutional/smart money** activity using volume-weighted indicators.

### Key Metrics

**1. Money Flow Index (MFI)**
- Formula: 100 - [100 / (1 + Money Ratio)]
- Where Money Ratio = Positive Flow / Negative Flow
- Scale: 0-100

**2. Accumulation/Distribution Line**
- Measures buying vs selling pressure
- Rising A/D = Accumulation (bullish)
- Falling A/D = Distribution (bearish)

### Signal Interpretation

| MFI | A/D Trend | Signal | Meaning |
|-----|-----------|--------|---------|
| > 80 | Rising | **Strong Buying** | Institutions accumulating aggressively |
| > 60 | Rising | **Accumulation** | Quiet institutional buying |
| < 20 | Falling | **Strong Selling** | Institutions distributing aggressively |
| < 40 | Falling | **Distribution** | Quiet institutional selling |
| > 70 | Falling | **Bearish Divergence** | Smart money exiting despite price rise |
| < 30 | Rising | **Bullish Divergence** | Smart money entering despite price fall |

### Trading Rules

- **Strong Buying**: Follow institutions, buy on pullbacks
- **Strong Selling**: Avoid or short
- **Divergences**: High-probability reversals - wait for price confirmation

---

## 📊 **5. High Volume Scanner**

### Purpose
Detects **unusual volume** activity indicating institutional involvement.

### Volume Pattern Classification

| Pattern | Definition | Signal | Action |
|---------|------------|--------|--------|
| **ACCUMULATION** | Vol > 2×, price up moderately | Bullish | Buy on pullback |
| **BREAKOUT ALERT** | Vol > 3×, price up strongly | Strong Buy | Enter immediately |
| **DISTRIBUTION** | Vol > 2×, price down | Bearish | Sell/Short |
| **CLIMAX MOVE** | Vol > 5×, either direction | Exhaustion | Wait for reversal |
| **QUIET ACCUMULATION** | Vol > 1.5×, price flat/up | Stealth buying | Watch for breakout |
| **VOLUME DIVERGENCE** | Vol spike, price stable | Indecision | Wait for clarity |

### Confidence Score

- **High** (80-100): Clear institutional activity
- **Moderate** (50-79): Possible institutional involvement
- **Low** (< 50): Retail-driven, less reliable

### Entry Framework

```
Entry: Above breakout candle's high
Stop: Below breakout candle's low OR below VWAP
Target: Based on recent resistance OR 2× risk
```

---

## 🎯 **6. Trade Signals Generator**

### Purpose
Generates **index options trading signals** for NIFTY/BANKNIFTY based on multi-factor analysis.

### Methodology (100-Point Weighted System)

| Factor | Weight | Metric |
|--------|--------|--------|
| **PCR Analysis** | 25 pts | Put-Call Ratio interpretation |
| **Max Pain** | 20 pts | Distance from max pain strike |
| **Volume** | 20 pts | Current vs average volume |
| **FII/DII Activity** | 20 pts | Institutional cash market flows |
| **Intraday Trend** | 15 pts | Day's momentum direction |

### PCR Interpretation (Contrarian Logic)

| PCR Range | Signal | Logic |
|-----------|--------|-------|
| > 1.3 | **Strong Bullish** | Excessive puts = support below |
| 1.1 - 1.3 | **Bullish** | More put writing than calls |
| 0.9 - 1.1 | **Neutral** | Balanced positioning |
| 0.7 - 0.9 | **Bearish** | More call writing |
| < 0.7 | **Strong Bearish** | Excessive calls = resistance above |

### Signal Categories

| Bias Score | Signal | Recommended Trade |
|------------|--------|-------------------|
| > +40 | **Strong Bullish** | Buy Call / Sell Put |
| +15 to +40 | **Bullish** | Bull Call Spread |
| -15 to +15 | **Neutral** | Sell Straddle / Iron Condor |
| -40 to -15 | **Bearish** | Bear Put Spread |
| < -40 | **Strong Bearish** | Buy Put / Sell Call |

### Risk Management

- **Never risk > 2% capital per trade**
- **Prefer spreads for limited risk**
- **Exit before expiry unless high conviction**

---

## 📈 **7. OI Analytics Dashboard**

### Purpose
Professional-grade **Open Interest analysis** for F&O traders.

### Core Concepts

#### OI Buildup Framework

| OI Change | Price Change | Buildup Type | Interpretation |
|-----------|--------------|--------------|----------------|
| ↑ Increase | ↑ Up | **Long Buildup** | Fresh longs, bullish |
| ↑ Increase | ↓ Down | **Short Buildup** | Fresh shorts, bearish |
| ↓ Decrease | ↑ Up | **Short Covering** | Bears exiting, bullish |
| ↓ Decrease | ↓ Down | **Long Unwinding** | Bulls exiting, bearish |

#### Support/Resistance from OI

- **Highest PUT OI Strike** = **Support** (Writers defend this level)
- **Highest CALL OI Strike** = **Resistance** (Writers cap at this level)

#### Max Pain

- Strike where option buyers lose maximum
- Market gravitates towards max pain by expiry (~85% accuracy)
- Spot < Max Pain → Expect drift higher
- Spot > Max Pain → Expect drift lower

### Trading Rules

**Bullish Setup (All conditions):**
- PCR > 1.1
- Spot < Max Pain
- Put writing at support strikes
→ **Action**: Buy Calls / Sell Puts

**Bearish Setup (All conditions):**
- PCR < 0.9
- Spot > Max Pain
- Call writing at resistance strikes
→ **Action**: Buy Puts / Sell Calls

**Range-Bound Setup:**
- PCR ~ 1.0
- Spot near Max Pain
→ **Action**: Sell Straddle/Strangle

---

## 🧭 **8. Index OI Compass**

### Purpose
Quick **directional bias** indicator for NIFTY/BANKNIFTY.

### Key Outputs

1. **PCR Signal**: Bullish/Bearish/Neutral
2. **Support**: Highest Put OI strike
3. **Resistance**: Highest Call OI strike
4. **Max Pain**: Strike where index likely to settle by expiry
5. **Expected Range**: Support to Resistance band

### Quick Reference

```
PCR > 1.1 → Bullish → Buy on dips
PCR < 0.9 → Bearish → Sell on rises
PCR 0.9-1.1 → Neutral → Range strategies
```

---

## ⚠️ **Risk Disclaimers**

1. **Past performance is not indicative of future results**
2. **All tools provide signals, not guarantees**
3. **Always use stop-losses**
4. **Never risk more than 2% of capital per trade**
5. **These tools are for educational purposes - trade at your own risk**

---

## 📋 **Backtesting Blueprint**

For each tool, we recommend the following backtesting framework:

1. **Universe**: NSE F&O stocks (208 stocks)
2. **Period**: Minimum 2 years of data
3. **Transaction Costs**: Include 0.03% brokerage + STT
4. **Slippage**: Assume 0.1% slippage
5. **Position Sizing**: Fixed 2% risk per trade
6. **Metrics to Track**:
   - Win Rate
   - Average Winner vs Average Loser
   - Maximum Drawdown
   - Sharpe Ratio
   - Profit Factor

---

## 🔄 **Version History**

| Version | Date | Changes |
|---------|------|---------|
| 2.0 | 2025 | Major refinement of all tools with enhanced scoring systems, proper methodology documentation, and backtesting blueprints |
| 1.0 | 2024 | Initial release |

---

*Documentation generated by Money Saarthi Development Team*
