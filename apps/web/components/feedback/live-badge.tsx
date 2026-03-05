"use client";

import { cn } from "@/lib/utils";

interface LiveBadgeProps {
  className?: string;
}

export function LiveBadge({ className }: LiveBadgeProps) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <span className="live-dot" />
      <span className="text-[10px] font-medium uppercase tracking-wider text-[#22c55e]">
        Live
      </span>
    </div>
  );
}
