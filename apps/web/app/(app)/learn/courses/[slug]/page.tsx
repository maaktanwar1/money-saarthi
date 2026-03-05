"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Clock, ChevronRight } from "lucide-react";
import Link from "next/link";

interface CourseData {
  title: string;
  description: string;
  level: string;
  duration: string;
  lessons: {
    title: string;
    duration: string;
    content: string;
  }[];
}

const coursesDB: Record<string, CourseData> = {
  "price-action-basics": {
    title: "Price Action Basics",
    description: "Master candlestick patterns, support/resistance, and trend identification for F&O trading.",
    level: "Beginner",
    duration: "2.5 hrs",
    lessons: [
      {
        title: "What is Price Action?",
        duration: "25 min",
        content: `## What is Price Action?

Price action trading is the art of making trading decisions based on **raw price movement** rather than relying on lagging indicators.

### Why Price Action for F&O?

In the fast-moving F&O market, price action gives you:
- **Real-time signals** — no indicator lag
- **Clear entry/exit levels** — support & resistance
- **Better risk management** — clearly defined stop losses

### The Price Action Advantage

When you trade NIFTY options, every point matters. A 50-point move on NIFTY can mean:
- ATM CE/PE moves ₹25-30 (delta 0.5)
- 1 lot (25 qty) = ₹625-750 per 50 points

Understanding where price is likely to **pause, reverse, or accelerate** gives you a decisive edge.

### Key Concepts We'll Cover
1. Candlestick patterns (Doji, Engulfing, Hammer)
2. Support & Resistance zones
3. Trend identification (Higher Highs, Lower Lows)
4. Volume confirmation`,
      },
      {
        title: "Candlestick Patterns",
        duration: "35 min",
        content: `## Essential Candlestick Patterns

### Bullish Patterns (Buy Signals)

**Hammer:**
- Small body at top, long lower shadow (2x body)
- Appears at support levels
- Confirmation: next candle closes green

**Bullish Engulfing:**
- Green candle completely engulfs previous red candle
- Strong reversal signal at support

**Morning Star:**
- 3-candle pattern: Red → Small body (Doji) → Green
- Powerful bottom reversal pattern

### Bearish Patterns (Sell Signals)

**Shooting Star:**
- Small body at bottom, long upper shadow
- Appears at resistance levels

**Bearish Engulfing:**
- Red candle completely engulfs previous green candle
- Strong reversal at resistance

### F&O Application
When you spot a **Hammer at NIFTY 24,000 support** with high volume:
- Consider buying 24,000 CE or 24,100 CE
- Stop loss: Below the hammer's low
- Target: Next resistance level`,
      },
      {
        title: "Support & Resistance",
        duration: "30 min",
        content: `## Support & Resistance Zones

### Identifying Key Levels

**Support** = Price level where buying pressure exceeds selling pressure
**Resistance** = Price level where selling pressure exceeds buying pressure

### How to Find S&R in NIFTY/BANKNIFTY

1. **Previous Day High/Low** — Most watched intraday levels
2. **Round Numbers** — 24,000, 24,500, 25,000 (psychological levels)
3. **Option Strike Prices** — Max OI strikes act as magnets
4. **Gap Levels** — Unfilled gaps become future S&R

### The Zone, Not a Line

S&R are **zones**, not exact prices. For NIFTY:
- Zone width: ±20-30 points
- For BANKNIFTY: ±50-75 points

### Trading S&R with Options
| Level | Action | Strategy |
|-------|--------|----------|
| Support hold | Buy CE | Stop below support |
| Support break | Buy PE | Target next support |
| Resistance hold | Buy PE | Stop above resistance |
| Resistance break | Buy CE | Target next resistance |`,
      },
      {
        title: "Trend Identification",
        duration: "25 min",
        content: `## Trend Identification

### The Structure of Trends

**Uptrend:** Higher Highs (HH) + Higher Lows (HL)
**Downtrend:** Lower Highs (LH) + Lower Lows (LL)
**Sideways:** Overlapping swings, no clear direction

### Multi-Timeframe Analysis for F&O

| Timeframe | Use |
|-----------|-----|
| Daily | Overall trend direction |
| 1-Hour | Swing entry timing |
| 15-Min | Intraday entry timing |
| 5-Min | Scalping (not recommended for beginners) |

### The "Trend is Your Friend" in F&O

- **Uptrend:** Sell PE (theta decay works for you)
- **Downtrend:** Sell CE (theta decay works for you)
- **Sideways:** Sell Straddle/Strangle (range-bound = premium decay)

### Trend Reversal Signs
1. Break of trend structure (HL breaks in uptrend)
2. Volume spike on reversal candle
3. Key S&R level break with momentum`,
      },
      {
        title: "Putting It All Together",
        duration: "35 min",
        content: `## Complete Price Action Trading Framework

### The 3-Step Process

**Step 1: Identify the Trend** (Daily + 1H chart)
- Is NIFTY making HH/HL or LH/LL?
- What's the bias: Bullish, Bearish, or Neutral?

**Step 2: Find Key Levels** (S&R zones)
- Mark PDH/PDL (Previous Day High/Low)
- Mark round number levels
- Check max OI strikes for additional levels

**Step 3: Wait for Pattern** (15-min chart)
- Bullish reversal at support → Buy CE
- Bearish reversal at resistance → Buy PE
- Volume must confirm the pattern

### Example Trade Setup

**Scenario:** NIFTY uptrend, pulled back to 24,200 support
1. ✅ Trend: Uptrend (HH/HL on daily)
2. ✅ Level: 24,200 = Previous support + 24,200 PE max OI
3. ✅ Pattern: Hammer candle on 15-min with volume spike

**Trade:**
- Buy NIFTY 24,300 CE
- Stop loss: Below 24,150 (below hammer low)
- Target: 24,400-24,500 (next resistance)
- Risk:Reward = 1:2 minimum

### Risk Management Rules
1. Never risk more than 2% of capital per trade
2. Always use stop losses
3. Book partial profits at 1:1 R:R
4. Trail stop to breakeven after partial exit`,
      },
    ],
  },
  "options-strategies": {
    title: "Options Strategies",
    description: "Learn popular multi-leg options strategies with NIFTY and BANKNIFTY examples.",
    level: "Intermediate",
    duration: "3 hrs",
    lessons: [
      { title: "Bull Call Spread", duration: "30 min",
        content: `## Bull Call Spread\n\nA Bull Call Spread involves buying an ATM call and selling an OTM call of the same expiry.\n\n### Setup\n- Buy 1x NIFTY 24500 CE @ ₹180\n- Sell 1x NIFTY 24700 CE @ ₹90\n- Net debit: ₹90 per lot\n\n### Max Profit\n(Strike difference - Net premium) × Lot size = (200 - 90) × 25 = ₹2,750\n\n### Max Loss\nNet premium × Lot size = 90 × 25 = ₹2,250\n\n### When to Use\n- Moderately bullish view\n- Want to reduce cost of buying calls\n- IV is high (selling OTM reduces cost)` },
      { title: "Bear Put Spread", duration: "30 min",
        content: `## Bear Put Spread\n\nBuy ATM Put + Sell OTM Put.\n\n### Setup\n- Buy 1x NIFTY 24500 PE @ ₹170\n- Sell 1x NIFTY 24300 PE @ ₹85\n- Net debit: ₹85\n\n### Max Profit\n(200 - 85) × 25 = ₹2,875\n\n### Max Loss\n85 × 25 = ₹2,125\n\n### When to Use\n- Moderately bearish\n- Want defined risk bearish trade` },
      { title: "Long Straddle", duration: "35 min",
        content: `## Long Straddle\n\nBuy both ATM Call and ATM Put of same strike and expiry.\n\n### Setup\n- Buy 1x NIFTY 24500 CE @ ₹180\n- Buy 1x NIFTY 24500 PE @ ₹170\n- Total debit: ₹350\n\n### Breakeven\n- Upper: 24500 + 350 = 24850\n- Lower: 24500 - 350 = 24150\n\n### When to Use\n- Expecting big move but unsure of direction\n- Before events (Budget, RBI policy, elections)\n- IV is low (buy cheap options before IV spike)` },
      { title: "Iron Condor", duration: "40 min",
        content: `## Iron Condor\n\nSell OTM Call Spread + Sell OTM Put Spread.\n\n### Setup\n- Sell 24600 CE, Buy 24800 CE\n- Sell 24400 PE, Buy 24200 PE\n- Net credit: ~₹100\n\n### Max Profit\n100 × 25 = ₹2,500 (if NIFTY stays between 24400-24600)\n\n### Max Loss\n(200 - 100) × 25 = ₹2,500\n\n### When to Use\n- Expecting range-bound market\n- High IV environment (collect premium)\n- Theta is your friend` },
      { title: "Choosing the Right Strategy", duration: "45 min",
        content: `## Strategy Selection Framework\n\n| Market View | IV Level | Strategy |\n|-------------|----------|----------|\n| Strong Bullish | Low | Long Call |\n| Mild Bullish | High | Bull Call Spread |\n| Strong Bearish | Low | Long Put |\n| Mild Bearish | High | Bear Put Spread |\n| Big Move Expected | Low | Long Straddle |\n| Range-bound | High | Iron Condor |\n\n### Key Factors\n1. **Direction conviction** — How sure are you?\n2. **IV level** — Is it cheap or expensive to buy options?\n3. **Time to expiry** — More time = more theta cost\n4. **Capital available** — Spreads need less margin than naked selling` },
    ],
  },
};

export default function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const course = coursesDB[slug];
  if (!course) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/learn" className="inline-flex items-center gap-1 text-xs text-[#71717a] hover:text-[#a1a1aa] mb-3">
          <ArrowLeft className="w-3 h-3" /> Back to Courses
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#fafafa]">{course.title}</h1>
            <p className="text-sm text-[#a1a1aa] mt-1">{course.description}</p>
          </div>
          <Badge variant={course.level === "Beginner" ? "high" : "medium"}>{course.level}</Badge>
        </div>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1 text-xs text-[#71717a]">
            <BookOpen className="w-3.5 h-3.5" />
            {course.lessons.length} lessons
          </div>
          <div className="flex items-center gap-1 text-xs text-[#71717a]">
            <Clock className="w-3.5 h-3.5" />
            {course.duration}
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="space-y-4">
        {course.lessons.map((lesson, i) => (
          <details key={i} className="group">
            <summary className="glass-card p-4 cursor-pointer flex items-center justify-between hover:bg-white/3 transition-colors list-none">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-[#6366f1]/10 flex items-center justify-center text-[#6366f1] font-mono text-sm font-bold">
                  {i + 1}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#fafafa]">{lesson.title}</h3>
                  <p className="text-xs text-[#71717a]">{lesson.duration}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#71717a] group-open:rotate-90 transition-transform" />
            </summary>
            <div className="mt-2 glass-card p-6">
              <div
                className="prose prose-invert prose-sm max-w-none
                  prose-headings:text-[#fafafa] prose-headings:font-semibold
                  prose-p:text-[#a1a1aa] prose-p:leading-relaxed
                  prose-strong:text-[#fafafa]
                  prose-code:text-[#6366f1] prose-code:bg-[#6366f1]/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                  prose-li:text-[#a1a1aa]
                  prose-th:text-[#71717a] prose-th:text-xs prose-th:uppercase
                  prose-td:text-[#a1a1aa] prose-td:text-sm"
                dangerouslySetInnerHTML={{ __html: markdownToHtml(lesson.content) }}
              />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

// Simple markdown to HTML converter for lessons
function markdownToHtml(md: string): string {
  return md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(Boolean).map(c => c.trim());
      return `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
    })
    .replace(/((?:<tr>.*<\/tr>\s*)+)/g, '<table class="w-full text-sm my-4">$1</table>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/((?:<li>.*<\/li>\s*)+)/g, '<ul>$1</ul>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hultdp])/gm, '<p>')
    .replace(/<p><\/p>/g, '');
}
