"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { LiveBadge } from "@/components/feedback/live-badge";
import { scannerApi } from "@/lib/api-client";

export function MarketStrip() {
  const { data } = useQuery({
    queryKey: ["scanners", "market-stats"],
    queryFn: () => scannerApi.getMarketStats(),
    staleTime: 30_000,
    refetchInterval: 30_000,
  });

  const indices = data?.indices ?? [];

  return (
    <div className="h-10 border-b border-white/6 bg-[rgba(9,9,11,0.6)] overflow-hidden">
      <div className="flex items-center h-full px-4 gap-6 overflow-x-auto no-scrollbar">
        <LiveBadge className="shrink-0" />
        <div className="h-4 w-px bg-white/10 shrink-0" />
        {indices.map((idx) => {
          const isUp = idx.change >= 0;
          return (
            <div key={idx.name} className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-medium text-[#a1a1aa]">{idx.name}</span>
              <span className="font-mono text-xs font-semibold text-[#fafafa]">
                {idx.value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
              <span className={cn("font-mono text-[10px] font-medium", isUp ? "text-[#22c55e]" : "text-[#ef4444]")}>
                {isUp ? "+" : ""}
                {idx.pct.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
