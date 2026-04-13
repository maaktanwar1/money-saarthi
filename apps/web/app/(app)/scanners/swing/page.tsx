"use client";

import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { SkeletonTable } from "@/components/ui/skeleton";
import { Activity } from "lucide-react";
import { scannerApi } from "@/lib/api-client";

export default function SwingPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["scanners", "swing"],
    queryFn: () => scannerApi.getSwing(20),
    staleTime: 300_000,       // 5 min — matches backend TTL
    refetchInterval: 300_000,
  });

  const signals = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <Activity className="w-7 h-7 text-[#6366f1]" />
            Swing Signals
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            EMA 9/21 crossover + RSI + volume confirmation
          </p>
        </div>
        <LiveBadge />
      </div>

      {isError ? (
        <ErrorState
          title="Could not load swing signals"
          description="Signal computation is temporarily unavailable. Please try again."
          onRetry={() => refetch()}
        />
      ) : (
        <Card className="overflow-hidden !p-0">
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="p-4">
                <SkeletonTable rows={6} />
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/6">
                    <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Symbol</th>
                    <th className="text-center text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Signal</th>
                    <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">LTP</th>
                    <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">EMA 9</th>
                    <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">EMA 21</th>
                    <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">RSI</th>
                    <th className="text-center text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Confidence</th>
                    <th className="text-center text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden md:table-cell">Vol ✓</th>
                  </tr>
                </thead>
                <tbody>
                  {signals.map((s, i) => (
                    <tr
                      key={s.symbol}
                      className="border-b border-white/3 hover:bg-white/3 transition-colors row-enter cursor-pointer"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      <td className="px-4 py-3.5">
                        <div>
                          <div className="font-semibold text-sm text-[#fafafa]">{s.symbol}</div>
                          <div className="text-[10px] text-[#71717a]">{s.sector}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Badge variant={s.signal === "BUY" ? "buy" : "sell"}>
                          {s.signal}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="font-mono text-sm text-[#fafafa]">₹{s.ltp.toLocaleString("en-IN")}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right hidden sm:table-cell">
                        <span className="font-mono text-xs text-[#a1a1aa]">{s.ema9.toFixed(1)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right hidden sm:table-cell">
                        <span className="font-mono text-xs text-[#a1a1aa]">{s.ema21.toFixed(1)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className={`font-mono text-xs ${
                          s.rsi > 70 ? "text-[#ef4444]" : s.rsi < 30 ? "text-[#22c55e]" : "text-[#a1a1aa]"
                        }`}>
                          {s.rsi.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Badge variant={s.confidence === "HIGH" ? "high" : s.confidence === "MEDIUM" ? "medium" : "low"}>
                          {s.confidence}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-center hidden md:table-cell">
                        <span className={s.volume_confirmed ? "text-[#22c55e]" : "text-[#71717a]"}>
                          {s.volume_confirmed ? "✓" : "✗"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}

      <div className="glass-card p-4 text-xs text-[#71717a] leading-relaxed">
        <strong className="text-[#a1a1aa]">Note:</strong> Swing signals are based on EMA 9/21 crossover with RSI and volume confirmation.
        These are technical analysis signals, not trading recommendations. Always do your own research before trading.
      </div>
    </div>
  );
}
