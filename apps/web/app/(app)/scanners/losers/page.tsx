"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { TrendingDown } from "lucide-react";

const mockLosers = [
  { symbol: "WIPRO", ltp: 485.2, change_pct: -3.21, volume: 28500000, oi: 15200000, sector: "IT" },
  { symbol: "INFY", ltp: 1542.8, change_pct: -2.15, volume: 19800000, oi: 12800000, sector: "IT" },
  { symbol: "HCLTECH", ltp: 1387.5, change_pct: -1.89, volume: 12300000, oi: 8500000, sector: "IT" },
  { symbol: "TECHM", ltp: 1216.4, change_pct: -1.56, volume: 9800000, oi: 5200000, sector: "IT" },
  { symbol: "TCS", ltp: 3892.1, change_pct: -1.23, volume: 5400000, oi: 2800000, sector: "IT" },
  { symbol: "HINDUNILVR", ltp: 2645.3, change_pct: -1.12, volume: 4500000, oi: 3100000, sector: "FMCG" },
  { symbol: "NESTLEIND", ltp: 24580.0, change_pct: -0.98, volume: 350000, oi: 120000, sector: "FMCG" },
  { symbol: "SUNPHARMA", ltp: 1245.6, change_pct: -0.87, volume: 7800000, oi: 6200000, sector: "Pharma" },
  { symbol: "CIPLA", ltp: 1432.8, change_pct: -0.76, volume: 5200000, oi: 4100000, sector: "Pharma" },
  { symbol: "DRREDDY", ltp: 5642.5, change_pct: -0.65, volume: 2100000, oi: 1200000, sector: "Pharma" },
];

function formatVol(v: number) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  return `${(v / 1000).toFixed(0)}K`;
}

export default function LosersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <TrendingDown className="w-7 h-7 text-[#ef4444]" />
            Day Losers
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            F&O stocks with biggest losses today
          </p>
        </div>
        <LiveBadge />
      </div>

      <Card className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/6">
                <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">#</th>
                <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Symbol</th>
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">LTP</th>
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Change %</th>
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Volume</th>
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden md:table-cell">OI</th>
                <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Sector</th>
              </tr>
            </thead>
            <tbody>
              {mockLosers.map((stock, i) => (
                <tr
                  key={stock.symbol}
                  className="border-b border-white/3 hover:bg-white/3 transition-colors row-enter cursor-pointer"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <td className="px-4 py-3.5"><span className="font-mono text-xs text-[#71717a]">{i + 1}</span></td>
                  <td className="px-4 py-3.5"><div className="font-semibold text-sm text-[#fafafa]">{stock.symbol}</div></td>
                  <td className="px-4 py-3.5 text-right">
                    <span className="font-mono text-sm text-[#fafafa]">₹{stock.ltp.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right"><ChangeBadge value={stock.change_pct} /></td>
                  <td className="px-4 py-3.5 text-right hidden sm:table-cell"><span className="font-mono text-xs text-[#a1a1aa]">{formatVol(stock.volume)}</span></td>
                  <td className="px-4 py-3.5 text-right hidden md:table-cell"><span className="font-mono text-xs text-[#a1a1aa]">{formatVol(stock.oi)}</span></td>
                  <td className="px-4 py-3.5 hidden lg:table-cell"><Badge variant="default" className="text-[10px]">{stock.sector}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
