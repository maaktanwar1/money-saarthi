"use client";

import { cn } from "@/lib/utils";
import { formatLTP } from "@/lib/formatters";

interface PriceDisplayProps {
  value: number;
  change?: number;
  changePct?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function PriceDisplay({
  value,
  change,
  changePct,
  size = "md",
  className,
}: PriceDisplayProps) {
  const isProfit = (change ?? 0) >= 0;

  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
  };

  return (
    <div className={cn("flex items-baseline gap-2 font-mono", className)}>
      <span className={cn(sizes[size], "font-semibold text-[#fafafa]")}>
        {formatLTP(value)}
      </span>
      {change !== undefined && (
        <span
          className={cn(
            "text-xs font-medium",
            isProfit ? "text-[#22c55e]" : "text-[#ef4444]"
          )}
        >
          {isProfit ? "+" : ""}
          {change.toFixed(2)}
        </span>
      )}
      {changePct !== undefined && (
        <span
          className={cn(
            "text-xs font-medium px-1.5 py-0.5 rounded-md",
            isProfit
              ? "bg-[#22c55e]/10 text-[#22c55e]"
              : "bg-[#ef4444]/10 text-[#ef4444]"
          )}
        >
          {isProfit ? "+" : ""}
          {changePct.toFixed(2)}%
        </span>
      )}
    </div>
  );
}
