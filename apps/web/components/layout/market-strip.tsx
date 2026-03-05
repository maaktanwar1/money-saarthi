"use client";

import { cn } from "@/lib/utils";
import { LiveBadge } from "@/components/feedback/live-badge";

// Mock market data — replace with real API data
const indices = [
  { name: "NIFTY 50", value: 23145.5, change: 127.35, pct: 0.55 },
  { name: "BANK NIFTY", value: 49532.8, change: -89.45, pct: -0.18 },
  { name: "SENSEX", value: 76421.3, change: 412.2, pct: 0.54 },
  { name: "INDIA VIX", value: 14.22, change: -0.85, pct: -5.64 },
  { name: "PCR", value: 1.05, change: 0.03, pct: 2.94 },
];

export function MarketStrip() {
  return (
    <div className="h-10 border-b border-white/6 bg-[rgba(9,9,11,0.6)] overflow-hidden">
      <div className="flex items-center h-full px-4 gap-6 overflow-x-auto no-scrollbar">
        <LiveBadge className="shrink-0" />
        <div className="h-4 w-px bg-white/10 shrink-0" />
        {indices.map((idx) => {
          const isUp = idx.change >= 0;
          return (
            <div
              key={idx.name}
              className="flex items-center gap-2 shrink-0"
            >
              <span className="text-xs font-medium text-[#a1a1aa]">
                {idx.name}
              </span>
              <span className="font-mono text-xs font-semibold text-[#fafafa]">
                {idx.value.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}
              </span>
              <span
                className={cn(
                  "font-mono text-[10px] font-medium",
                  isUp ? "text-[#22c55e]" : "text-[#ef4444]"
                )}
              >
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
