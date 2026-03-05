"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChangeBadge } from "@/components/data/change-badge";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  ArrowRight,
  Brain,
} from "lucide-react";
import Link from "next/link";

// Index ticker data — replace with real API calls
const indexTicker = [
  { name: "NIFTY 50", value: 24385.5, change: 142.3, pct: 0.59 },
  { name: "SENSEX", value: 80120.8, change: 468.7, pct: 0.59 },
  { name: "BANK NIFTY", value: 51890.2, change: -87.4, pct: -0.17 },
  { name: "NIFTY IT", value: 35740.6, change: -312.5, pct: -0.87 },
  { name: "INDIA VIX", value: 13.42, change: -0.68, pct: -4.82 },
];

// Mock data — replace with real API calls via @tanstack/react-query
const marketMood = { mood: "Bullish" as const, score: 68 };

const topGainers = [
  { symbol: "TATAMOTORS", ltp: 784.5, change_pct: 4.82, sector: "Auto" },
  { symbol: "BAJFINANCE", ltp: 7250.3, change_pct: 3.15, sector: "NBFC" },
  { symbol: "ADANIENT", ltp: 2890.6, change_pct: 2.94, sector: "Conglomerate" },
  { symbol: "TATASTEEL", ltp: 142.75, change_pct: 2.67, sector: "Metals" },
  { symbol: "SBIN", ltp: 782.4, change_pct: 2.35, sector: "Banking" },
];

const topLosers = [
  { symbol: "WIPRO", ltp: 485.2, change_pct: -3.21, sector: "IT" },
  { symbol: "INFY", ltp: 1542.8, change_pct: -2.15, sector: "IT" },
  { symbol: "HCLTECH", ltp: 1387.5, change_pct: -1.89, sector: "IT" },
  { symbol: "TECHM", ltp: 1216.4, change_pct: -1.56, sector: "IT" },
  { symbol: "TCS", ltp: 3892.1, change_pct: -1.23, sector: "IT" },
];

const sectorPerf = [
  { sector: "Auto", pct: 2.1 },
  { sector: "Banking", pct: 1.5 },
  { sector: "Metals", pct: 1.2 },
  { sector: "Energy", pct: 0.4 },
  { sector: "FMCG", pct: -0.3 },
  { sector: "IT", pct: -1.8 },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#fafafa]">Dashboard</h1>
        <p className="text-sm text-[#a1a1aa] mt-1">
          Market overview and scanner highlights
        </p>
      </div>

      {/* ── Market Indices Banner ── */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-r from-[#0f0f23] via-[#131330] to-[#0f0f23]">
        {/* Animated gradient accent line */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#6366f1] to-transparent animate-pulse" />
        {/* Glow effects */}
        <div className="absolute -top-10 left-1/4 w-40 h-40 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 right-1/4 w-40 h-40 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="relative px-4 py-3 flex items-center gap-6 overflow-x-auto scrollbar-hide">
          {indexTicker.map((idx) => (
            <div
              key={idx.name}
              className="flex items-center gap-3 min-w-fit px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.04]"
            >
              <span className="text-xs font-semibold text-[#a1a1aa] tracking-wide uppercase">
                {idx.name}
              </span>
              <span className="font-mono text-sm font-bold text-[#fafafa]">
                {idx.value.toLocaleString("en-IN", { minimumFractionDigits: 1 })}
              </span>
              <span
                className={`font-mono text-xs font-semibold ${
                  idx.change >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"
                }`}
              >
                {idx.change >= 0 ? "+" : ""}
                {idx.change.toFixed(1)} ({idx.pct >= 0 ? "+" : ""}
                {idx.pct.toFixed(2)}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Market mood + Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mood Gauge */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Brain className="w-5 h-5 text-[#6366f1]" />
              Market Mood
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center">
              <div className="relative w-32 h-32 mb-4">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="url(#moodGradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${marketMood.score * 2.64} 264`}
                  />
                  <defs>
                    <linearGradient id="moodGradient">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#22c55e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-3xl font-bold text-[#fafafa]">
                    {marketMood.score}
                  </span>
                  <span className="text-xs text-[#a1a1aa]">/ 100</span>
                </div>
              </div>
              <Badge
                variant={
                  marketMood.mood === "Bullish"
                    ? "profit"
                    : marketMood.mood === "Bearish"
                    ? "loss"
                    : "warning"
                }
                className="text-sm px-4 py-1"
              >
                {marketMood.mood}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Sector Heatmap mini */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="w-5 h-5 text-[#6366f1]" />
              Sector Performance
            </CardTitle>
            <Link href="/scanners/sectors">
              <Button variant="ghost" size="sm" className="text-xs">
                View All <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {sectorPerf.map((s) => (
                <div
                  key={s.sector}
                  className={`rounded-xl p-3 border transition-colors ${
                    s.pct >= 0
                      ? "bg-[#22c55e]/5 border-[#22c55e]/10"
                      : "bg-[#ef4444]/5 border-[#ef4444]/10"
                  }`}
                >
                  <div className="text-xs text-[#a1a1aa] mb-1">{s.sector}</div>
                  <div
                    className={`font-mono text-lg font-semibold ${
                      s.pct >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"
                    }`}
                  >
                    {s.pct >= 0 ? "+" : ""}
                    {s.pct.toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scanner Previews */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Gainers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="w-5 h-5 text-[#22c55e]" />
              Top Gainers
            </CardTitle>
            <Link href="/scanners/gainers">
              <Button variant="ghost" size="sm" className="text-xs">
                View All <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {topGainers.map((stock, i) => (
                <div
                  key={stock.symbol}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/3 transition-colors row-enter"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#71717a] font-mono w-4">
                      {i + 1}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#fafafa]">
                        {stock.symbol}
                      </div>
                      <div className="text-[10px] text-[#71717a]">
                        {stock.sector}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-[#fafafa]">
                      ₹{stock.ltp.toLocaleString("en-IN")}
                    </span>
                    <ChangeBadge value={stock.change_pct} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Losers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingDown className="w-5 h-5 text-[#ef4444]" />
              Top Losers
            </CardTitle>
            <Link href="/scanners/losers">
              <Button variant="ghost" size="sm" className="text-xs">
                View All <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {topLosers.map((stock, i) => (
                <div
                  key={stock.symbol}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/3 transition-colors row-enter"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#71717a] font-mono w-4">
                      {i + 1}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#fafafa]">
                        {stock.symbol}
                      </div>
                      <div className="text-[10px] text-[#71717a]">
                        {stock.sector}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-[#fafafa]">
                      ₹{stock.ltp.toLocaleString("en-IN")}
                    </span>
                    <ChangeBadge value={stock.change_pct} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Margin Calculator", href: "/tools/margin-calculator", icon: BarChart3 },
          { label: "Swing Signals", href: "/scanners/swing", icon: Activity },
          { label: "Price Action Course", href: "/learn", icon: TrendingUp },
          { label: "My Watchlist", href: "/watchlist", icon: TrendingUp },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <div className="glass-card p-4 flex items-center gap-3 cursor-pointer">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                <action.icon className="w-5 h-5 text-[#6366f1]" />
              </div>
              <span className="text-sm font-medium text-[#fafafa]">
                {action.label}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
