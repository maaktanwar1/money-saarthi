"use client";

import { cn } from "@/lib/utils";
import { formatVolume } from "@/lib/formatters";

interface VolumeBarProps {
  volume: number;
  avgVolume?: number;
  className?: string;
}

export function VolumeBar({ volume, avgVolume, className }: VolumeBarProps) {
  const ratio = avgVolume ? volume / avgVolume : 1;
  const width = Math.min(ratio * 50, 100);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="font-mono text-xs text-[#a1a1aa]">
        {formatVolume(volume)}
      </span>
      {avgVolume && (
        <div className="relative h-1.5 w-16 rounded-full bg-white/5">
          <div
            className={cn(
              "absolute inset-y-0 left-0 rounded-full transition-all",
              ratio > 2
                ? "bg-[#22c55e]"
                : ratio > 1.5
                ? "bg-[#f59e0b]"
                : "bg-[#6366f1]"
            )}
            style={{ width: `${width}%` }}
          />
        </div>
      )}
    </div>
  );
}
