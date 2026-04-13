"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChangeBadge } from "@/components/data/change-badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  ArrowRight,
  Brain,
} from "lucide-react";
import Link from "next/link";
import { scannerApi, aiApi } from "@/lib/api-client";

export default function DashboardPage() {
  const { data: gainersData, isLoading: gainersLoading } = useQuery({
    queryKey: ["scanners", "gainers"],
    queryFn: () => scannerApi.getDayGainers(5),
  });

  const { data: losersData, isLoading: losersLoading } = useQuery({
    queryKey: ["scanners", "losers"],
    queryFn: () => scannerApi.getDayLosers(5),
  });

  const { data: sectorsData, isLoading: sectorsLoading } = useQuery({
    queryKey: ["scanners", "sectors"],
    queryFn: () => scannerApi.getSectorRotation(),
    staleTime: 120_000,
    refetchInterval: 120_000,
  });

  const { data: moodData, isLoading: moodLoading } = useQuery({
    queryKey: ["ai", "mood"],
    queryFn: () => aiApi.getMood(),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  const { data: indicesData, isLoading: indicesLoading } = useQuery({
    queryKey: ["scanners", "market-stats"],
    queryFn: () => scannerApi.getMarketStats(),
  });

  const topGainers = gainersData?.data ?? [];
  const topLosers = losersData?.data ?? [];
  const sectorPerf = (sectorsData?.data ?? []).slice(0, 6);
  const indices = indicesData?.indices ?? [];
  const mood = moodData ?? { mood: "Neutral" as const, score: 50 };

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
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#6366f1] to-transparent animate-pulse" />
        <div className="absolute -top-10 left-1/4 w-40 h-40 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 right-1/4 w-40 h-40 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="relative px-4 py-3 flex items-center gap-6 overflow-x-auto scrollbar-hide">
          {indicesLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-40 rounded-xl shrink-0" />
              ))
            : indices.map((idx) => (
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
            {moodLoading ? (
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="w-32 h-32 rounded-full" />
                <Skeleton className="h-7 w-20 rounded-full" />
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="relative w-32 h-32 mb-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                    <circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke="url(#moodGradient)" strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${mood.score * 2.64} 264`}
                    />
                    <defs>
                      <linearGradient id="moodGradient">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#22c55e" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-3xl font-bold text-[#fafafa]">{mood.score}</span>
                    <span className="text-xs text-[#a1a1aa]">/ 100</span>
                  </div>
                </div>
                <Badge
                  variant={
                    mood.mood === "Bullish" ? "profit" : mood.mood === "Bearish" ? "loss" : "warning"
                  }
                  className="text-sm px-4 py-1"
                >
                  {mood.mood}
                </Badge>
              </div>
            )}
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
            {sectorsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {sectorPerf.map((s) => (
                  <div
                    key={s.sector}
                    className={`rounded-xl p-3 border transition-colors ${
                      s.avg_change_pct >= 0
                        ? "bg-[#22c55e]/5 border-[#22c55e]/10"
                        : "bg-[#ef4444]/5 border-[#ef4444]/10"
                    }`}
                  >
                    <div className="text-xs text-[#a1a1aa] mb-1">{s.sector}</div>
                    <div
                      className={`font-mono text-lg font-semibold ${
                        s.avg_change_pct >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"
                      }`}
                    >
                      {s.avg_change_pct >= 0 ? "+" : ""}
                      {s.avg_change_pct.toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            )}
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
            {gainersLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-1">
                {topGainers.map((stock, i) => (
                  <div
                    key={stock.symbol}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/3 transition-colors row-enter"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#71717a] font-mono w-4">{i + 1}</span>
                      <div>
                        <div className="text-sm font-semibold text-[#fafafa]">{stock.symbol}</div>
                        <div className="text-[10px] text-[#71717a]">{stock.sector}</div>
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
            )}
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
            {losersLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
              </div>
            ) : (
              <div className="space-y-1">
                {topLosers.map((stock, i) => (
                  <div
                    key={stock.symbol}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/3 transition-colors row-enter"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[#71717a] font-mono w-4">{i + 1}</span>
                      <div>
                        <div className="text-sm font-semibold text-[#fafafa]">{stock.symbol}</div>
                        <div className="text-[10px] text-[#71717a]">{stock.sector}</div>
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
            )}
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
              <span className="text-sm font-medium text-[#fafafa]">{action.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
