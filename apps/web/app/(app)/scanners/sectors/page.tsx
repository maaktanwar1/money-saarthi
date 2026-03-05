"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { PieChart } from "lucide-react";

const mockSectors = [
  { sector: "Auto", avg_change_pct: 2.14, stock_count: 12, top_gainer: "TATAMOTORS", top_loser: "MRF",
    stocks: [
      { symbol: "TATAMOTORS", ltp: 784.5, change_pct: 4.82 },
      { symbol: "MARUTI", ltp: 12450.8, change_pct: 2.04 },
      { symbol: "M&M", ltp: 1842.3, change_pct: 1.65 },
    ]},
  { sector: "Banking", avg_change_pct: 1.52, stock_count: 13, top_gainer: "SBIN", top_loser: "IDFCFIRSTB",
    stocks: [
      { symbol: "SBIN", ltp: 782.4, change_pct: 2.35 },
      { symbol: "AXISBANK", ltp: 1128.5, change_pct: 1.65 },
      { symbol: "ICICIBANK", ltp: 1042.8, change_pct: 1.23 },
    ]},
  { sector: "Metals", avg_change_pct: 1.28, stock_count: 9, top_gainer: "TATASTEEL", top_loser: "SAIL",
    stocks: [
      { symbol: "TATASTEEL", ltp: 142.75, change_pct: 2.67 },
      { symbol: "HINDALCO", ltp: 542.8, change_pct: 1.45 },
      { symbol: "JSWSTEEL", ltp: 832.5, change_pct: 0.98 },
    ]},
  { sector: "Energy", avg_change_pct: 0.45, stock_count: 8, top_gainer: "RELIANCE", top_loser: "IOC",
    stocks: [
      { symbol: "RELIANCE", ltp: 2485.6, change_pct: 2.15 },
      { symbol: "ONGC", ltp: 245.8, change_pct: 0.42 },
      { symbol: "BPCL", ltp: 342.1, change_pct: -0.35 },
    ]},
  { sector: "FMCG", avg_change_pct: -0.34, stock_count: 10, top_gainer: "ITC", top_loser: "HINDUNILVR",
    stocks: [
      { symbol: "ITC", ltp: 452.3, change_pct: 0.54 },
      { symbol: "BRITANNIA", ltp: 5245.8, change_pct: -0.32 },
      { symbol: "HINDUNILVR", ltp: 2645.3, change_pct: -1.12 },
    ]},
  { sector: "IT", avg_change_pct: -1.82, stock_count: 9, top_gainer: "PERSISTENT", top_loser: "WIPRO",
    stocks: [
      { symbol: "PERSISTENT", ltp: 5842.3, change_pct: 0.24 },
      { symbol: "TCS", ltp: 3892.1, change_pct: -1.23 },
      { symbol: "WIPRO", ltp: 485.2, change_pct: -3.21 },
    ]},
];

export default function SectorsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <PieChart className="w-7 h-7 text-[#6366f1]" />
            Sector Rotation
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            F&O sector performance with top movers
          </p>
        </div>
        <LiveBadge />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockSectors.map((sector, i) => (
          <Card key={sector.sector} className="row-enter" style={{ animationDelay: `${i * 80}ms` }}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base">{sector.sector}</CardTitle>
                <p className="text-xs text-[#71717a]">{sector.stock_count} stocks</p>
              </div>
              <div className={`font-mono text-2xl font-bold ${sector.avg_change_pct >= 0 ? "text-[#22c55e]" : "text-[#ef4444]"}`}>
                {sector.avg_change_pct >= 0 ? "+" : ""}{sector.avg_change_pct.toFixed(2)}%
              </div>
            </CardHeader>
            <CardContent>
              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-white/5 mb-4 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${sector.avg_change_pct >= 0 ? "bg-[#22c55e]" : "bg-[#ef4444]"}`}
                  style={{ width: `${Math.min(Math.abs(sector.avg_change_pct) * 20, 100)}%` }}
                />
              </div>

              {/* Stocks */}
              <div className="space-y-2">
                {sector.stocks.map((s) => (
                  <div key={s.symbol} className="flex items-center justify-between py-1">
                    <span className="text-sm text-[#a1a1aa]">{s.symbol}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#fafafa]">₹{s.ltp.toLocaleString("en-IN")}</span>
                      <ChangeBadge value={s.change_pct} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
