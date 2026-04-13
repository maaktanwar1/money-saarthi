"use client";

import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { SkeletonTable } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";
import { scannerApi } from "@/lib/api-client";

function formatVol(v: number) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  return `${(v / 1000).toFixed(0)}K`;
}

export default function GainersPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["scanners", "gainers"],
    queryFn: () => scannerApi.getDayGainers(30),
  });

  const stocks = data?.data ?? [];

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

      {isError ? (
        <ErrorState
          title="Could not load gainers"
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
                    <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Volume</th>
                    <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden md:table-cell">OI</th>
                    <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Sector</th>
                  </tr>
                </thead>
                <tbody>
                  {stocks.map((stock, i) => (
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
                        <span className="font-mono text-xs text-[#a1a1aa]">
                          {stock.oi ? formatVol(stock.oi) : "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 hidden lg:table-cell">
                        <Badge variant="default" className="text-[10px]">{stock.sector}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
