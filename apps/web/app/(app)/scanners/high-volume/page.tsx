"use client";

import { Card } from "@/components/ui/card";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { BarChart3 } from "lucide-react";

const mockHighVolume = [
  { symbol: "TATASTEEL", ltp: 142.75, change_pct: 2.67, volume: 78500000, avg_volume: 32000000, volume_ratio: 2.45 },
  { symbol: "SBIN", ltp: 782.4, change_pct: 2.35, volume: 32100000, avg_volume: 15200000, volume_ratio: 2.11 },
  { symbol: "TATAMOTORS", ltp: 784.5, change_pct: 4.82, volume: 45200000, avg_volume: 22500000, volume_ratio: 2.01 },
  { symbol: "HINDALCO", ltp: 542.8, change_pct: 1.45, volume: 18900000, avg_volume: 9800000, volume_ratio: 1.93 },
  { symbol: "PNB", ltp: 98.75, change_pct: 1.82, volume: 65200000, avg_volume: 34500000, volume_ratio: 1.89 },
  { symbol: "COALINDIA", ltp: 385.2, change_pct: 1.73, volume: 18200000, avg_volume: 9800000, volume_ratio: 1.86 },
  { symbol: "VEDL", ltp: 278.3, change_pct: -0.54, volume: 24500000, avg_volume: 13500000, volume_ratio: 1.81 },
  { symbol: "IDEA", ltp: 14.85, change_pct: 3.12, volume: 185000000, avg_volume: 105000000, volume_ratio: 1.76 },
];

function formatVol(v: number) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  return `${(v / 1000).toFixed(0)}K`;
}

export default function HighVolumePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-[#f59e0b]" />
            High Volume
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Stocks trading above 1.5x average daily volume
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
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Volume</th>
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Avg Vol</th>
                <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Ratio</th>
              </tr>
            </thead>
            <tbody>
              {mockHighVolume.map((stock, i) => (
                <tr
                  key={stock.symbol}
                  className="border-b border-white/3 hover:bg-white/3 transition-colors row-enter cursor-pointer"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <td className="px-4 py-3.5"><span className="font-mono text-xs text-[#71717a]">{i + 1}</span></td>
                  <td className="px-4 py-3.5"><div className="font-semibold text-sm text-[#fafafa]">{stock.symbol}</div></td>
                  <td className="px-4 py-3.5 text-right"><span className="font-mono text-sm text-[#fafafa]">₹{stock.ltp.toLocaleString("en-IN")}</span></td>
                  <td className="px-4 py-3.5 text-right"><ChangeBadge value={stock.change_pct} /></td>
                  <td className="px-4 py-3.5 text-right"><span className="font-mono text-xs text-[#fafafa]">{formatVol(stock.volume)}</span></td>
                  <td className="px-4 py-3.5 text-right hidden sm:table-cell"><span className="font-mono text-xs text-[#71717a]">{formatVol(stock.avg_volume)}</span></td>
                  <td className="px-4 py-3.5 text-right">
                    <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${
                      stock.volume_ratio > 2 ? "bg-[#22c55e]/10 text-[#22c55e]" : "bg-[#f59e0b]/10 text-[#f59e0b]"
                    }`}>
                      {stock.volume_ratio.toFixed(1)}x
                    </span>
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
