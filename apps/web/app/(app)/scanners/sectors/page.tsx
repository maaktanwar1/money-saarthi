"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChangeBadge } from "@/components/data/change-badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { PieChart } from "lucide-react";
import { scannerApi } from "@/lib/api-client";

export default function SectorsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["scanners", "sectors"],
    queryFn: () => scannerApi.getSectorRotation(),
    staleTime: 120_000,       // 2 min — matches backend TTL
    refetchInterval: 120_000,
  });

  const sectors = data?.data ?? [];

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

      {isError ? (
        <ErrorState
          title="Could not load sector data"
          description="Market data is temporarily unavailable. Please try again."
          onRetry={() => refetch()}
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectors.map((sector, i) => (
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
                <div className="h-1.5 rounded-full bg-white/5 mb-4 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${sector.avg_change_pct >= 0 ? "bg-[#22c55e]" : "bg-[#ef4444]"}`}
                    style={{ width: `${Math.min(Math.abs(sector.avg_change_pct) * 20, 100)}%` }}
                  />
                </div>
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
      )}
    </div>
  );
}
