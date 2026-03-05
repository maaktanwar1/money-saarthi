// ═══════════════════════════════════════════
// MONEY SAARTHI v9 — TypeScript Types
// ═══════════════════════════════════════════

export interface StockData {
  symbol: string;
  ltp: number;
  change: number;
  change_pct: number;
  volume: number;
  oi?: number;
  oi_change_pct?: number;
  sector: string;
}

export interface ScannerResponse {
  data: StockData[];
  count: number;
  scanner: string;
  error?: string;
}

export interface SwingSignal extends StockData {
  signal: "BUY" | "SELL";
  ema9: number;
  ema21: number;
  rsi: number;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  volume_confirmed: boolean;
}

export interface SectorData {
  sector: string;
  avg_change_pct: number;
  stock_count: number;
  top_gainer: string | null;
  top_loser: string | null;
  stocks: { symbol: string; ltp: number; change_pct: number }[];
}

export interface MarketStats {
  nifty: IndexData;
  banknifty: IndexData;
  sensex: IndexData;
  vix: { value: number; change_pct: number };
  pcr: { value: number; interpretation: "Bullish" | "Bearish" | "Neutral" };
}

export interface IndexData {
  value: number;
  change: number;
  change_pct: number;
}

export interface MarketMood {
  mood: "Bullish" | "Neutral" | "Bearish";
  score: number;
  bullish_pct: number;
  bearish_pct: number;
  signals: Record<string, { value: number; signal: string }>;
}

export interface TokenBalance {
  daily_remaining: number;
  bonus_tokens: number;
  tier: string;
  daily_limit: number;
}

export interface FuturesMarginResult {
  symbol: string;
  action: string;
  lot_size: number;
  ltp: number;
  contract_value: number;
  span_margin: number;
  exposure_margin: number;
  total_margin: number;
}

export interface OptionsMarginResult {
  symbol: string;
  action: string;
  option_type: string;
  strike: number;
  lot_size: number;
  premium: number;
  total_margin: number;
  max_loss?: number;
  max_profit?: number;
  breakeven: number;
  premium_received?: number;
  span_margin?: number;
  exposure_margin?: number;
}

export interface Course {
  slug: string;
  title: string;
  description: string;
  lessons_count: number;
  duration: string;
  level: string;
  is_free: boolean;
  image: string;
  lessons?: CourseLesson[];
}

export interface CourseLesson {
  id: number;
  title: string;
  slug: string;
  duration: string;
  content: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  tier: "free" | "pro" | "premium";
  avatar: string | null;
  tokens_remaining?: number;
}

export type Tier = "free" | "pro" | "premium";
