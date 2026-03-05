"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LiveBadge } from "@/components/feedback/live-badge";
import { Activity } from "lucide-react";

const mockSwing = [
  { symbol: "TATAMOTORS", signal: "BUY", ltp: 784.5, ema9: 772.3, ema21: 768.1, rsi: 58.4, confidence: "HIGH", volume_confirmed: true, sector: "Auto" },
  { symbol: "COALINDIA", signal: "BUY", ltp: 385.2, ema9: 379.8, ema21: 376.2, rsi: 52.1, confidence: "HIGH", volume_confirmed: true, sector: "Metals" },
  { symbol: "BHARTIARTL", signal: "BUY", ltp: 1642.3, ema9: 1628.5, ema21: 1620.1, rsi: 61.3, confidence: "MEDIUM", volume_confirmed: true, sector: "Telecom" },
  { symbol: "WIPRO", signal: "SELL", ltp: 485.2, ema9: 492.8, ema21: 498.5, rsi: 38.7, confidence: "HIGH", volume_confirmed: true, sector: "IT" },
  { symbol: "INFY", signal: "SELL", ltp: 1542.8, ema9: 1558.2, ema21: 1572.4, rsi: 42.1, confidence: "MEDIUM", volume_confirmed: false, sector: "IT" },
  { symbol: "HCLTECH", signal: "SELL", ltp: 1387.5, ema9: 1398.2, ema21: 1412.8, rsi: 44.5, confidence: "LOW", volume_confirmed: false, sector: "IT" },
];

export default function SwingPage() {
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

      <Card className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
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
              {mockSwing.map((s, i) => (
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
        </div>
      </Card>

      {/* Disclaimer */}
      <div className="glass-card p-4 text-xs text-[#71717a] leading-relaxed">
        <strong className="text-[#a1a1aa]">Note:</strong> Swing signals are based on EMA 9/21 crossover with RSI and volume confirmation.
        These are technical analysis signals, not trading recommendations. Always do your own research before trading.
      </div>
    </div>
  );
}
