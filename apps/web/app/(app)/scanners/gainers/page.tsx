"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { TrendingUp } from "lucide-react";

const mockGainers = [
  { symbol: "TATAMOTORS", ltp: 784.5, change: 36.1, change_pct: 4.82, volume: 45200000, oi: 12500000, sector: "Auto" },
  { symbol: "BAJFINANCE", ltp: 7250.3, change: 221.5, change_pct: 3.15, volume: 8900000, oi: 3200000, sector: "NBFC" },
  { symbol: "ADANIENT", ltp: 2890.6, change: 82.4, change_pct: 2.94, volume: 12300000, oi: 5600000, sector: "Conglomerate" },
  { symbol: "TATASTEEL", ltp: 142.75, change: 3.72, change_pct: 2.67, volume: 78500000, oi: 45200000, sector: "Metals" },
  { symbol: "SBIN", ltp: 782.4, change: 17.98, change_pct: 2.35, volume: 32100000, oi: 18900000, sector: "Banking" },
  { symbol: "RELIANCE", ltp: 2485.6, change: 52.3, change_pct: 2.15, volume: 22400000, oi: 14500000, sector: "Energy" },
  { symbol: "MARUTI", ltp: 12450.8, change: 248.7, change_pct: 2.04, volume: 2100000, oi: 1800000, sector: "Auto" },
  { symbol: "BHARTIARTL", ltp: 1642.3, change: 29.8, change_pct: 1.85, volume: 15600000, oi: 8200000, sector: "Telecom" },
  { symbol: "COALINDIA", ltp: 385.2, change: 6.54, change_pct: 1.73, volume: 18200000, oi: 22500000, sector: "Metals" },
  { symbol: "AXISBANK", ltp: 1128.5, change: 18.3, change_pct: 1.65, volume: 14800000, oi: 11200000, sector: "Banking" },
];

function formatVol(v: number) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  return `${(v / 1000).toFixed(0)}K`;
}

export default function GainersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <TrendingUp className="w-7 h-7 text-[#22c55e]" />
            Day Gainers
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Top F&O stocks by positive % change today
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
              {mockGainers.map((stock, i) => (
                <tr
                  key={stock.symbol}
                  className="border-b border-white/3 hover:bg-white/3 transition-colors row-enter cursor-pointer"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-xs text-[#71717a]">{i + 1}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-sm text-[#fafafa]">{stock.symbol}</div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span className="font-mono text-sm text-[#fafafa]">
                      ₹{stock.ltp.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <ChangeBadge value={stock.change_pct} />
                  </td>
                  <td className="px-4 py-3.5 text-right hidden sm:table-cell">
                    <span className="font-mono text-xs text-[#a1a1aa]">{formatVol(stock.volume)}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right hidden md:table-cell">
                    <span className="font-mono text-xs text-[#a1a1aa]">{formatVol(stock.oi)}</span>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <Badge variant="default" className="text-[10px]">{stock.sector}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
