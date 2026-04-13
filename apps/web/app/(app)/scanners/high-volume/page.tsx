"use client";

import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { SkeletonTable } from "@/components/ui/skeleton";
import { BarChart3 } from "lucide-react";
import { scannerApi } from "@/lib/api-client";

function formatVol(v: number) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  return `${(v / 1000).toFixed(0)}K`;
}

export default function HighVolumePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["scanners", "high-volume"],
    queryFn: () => scannerApi.getHighVolume(30, 1.5),
  });

  const stocks = data?.data ?? [];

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

      {isError ? (
        <ErrorState
          title="Could not load high volume stocks"
          description="Market data is temporarily unavailable. Please try again."
          onRetry={() => refetch()}
        />
      ) : (
        <Card className="overflow-hidden !p-0">
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="p-4">
                <SkeletonTable rows={10} />
              </div>
            ) : (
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
                  {stocks.map((stock, i) => {
                    const s = stock as typeof stock & { avg_volume?: number; volume_ratio?: number };
                    const ratio = s.volume_ratio ?? 0;
                    return (
                      <tr
                        key={stock.symbol}
                        className="border-b border-white/3 hover:bg-white/3 transition-colors row-enter cursor-pointer"
                        style={{ animationDelay: `${i * 50}ms` }}
                      >
                        <td className="px-4 py-3.5"><span className="font-mono text-xs text-[#71717a]">{i + 1}</span></td>
                        <td className="px-4 py-3.5"><div className="font-semibold text-sm text-[#fafafa]">{stock.symbol}</div></td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="font-mono text-sm text-[#fafafa]">₹{stock.ltp.toLocaleString("en-IN")}</span>
                        </td>
                        <td className="px-4 py-3.5 text-right"><ChangeBadge value={stock.change_pct} /></td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="font-mono text-xs text-[#fafafa]">{formatVol(stock.volume)}</span>
                        </td>
                        <td className="px-4 py-3.5 text-right hidden sm:table-cell">
                          <span className="font-mono text-xs text-[#71717a]">
                            {s.avg_volume ? formatVol(s.avg_volume) : "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${
                            ratio > 2 ? "bg-[#22c55e]/10 text-[#22c55e]" : "bg-[#f59e0b]/10 text-[#f59e0b]"
                          }`}>
                            {ratio.toFixed(1)}x
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
