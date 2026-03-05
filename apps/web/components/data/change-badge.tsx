"use client";

import { cn } from "@/lib/utils";
import { formatPercent } from "@/lib/formatters";

interface ChangeBadgeProps {
  value: number;
  className?: string;
}

export function ChangeBadge({ value, className }: ChangeBadgeProps) {
  const isProfit = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold font-mono",
        isProfit
          ? "bg-[#22c55e]/10 text-[#22c55e]"
          : "bg-[#ef4444]/10 text-[#ef4444]",
        className
      )}
    >
      {formatPercent(value)}
    </span>
  );
}
