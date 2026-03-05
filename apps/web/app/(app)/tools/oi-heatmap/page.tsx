"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, Lock } from "lucide-react";

const oiPreview = [
  { strike: 24000, call_oi: 12500000, put_oi: 8200000 },
  { strike: 24100, call_oi: 8900000, put_oi: 7500000 },
  { strike: 24200, call_oi: 15200000, put_oi: 6800000 },
  { strike: 24300, call_oi: 9800000, put_oi: 5400000 },
  { strike: 24400, call_oi: 6500000, put_oi: 4200000 },
  { strike: 24500, call_oi: 22800000, put_oi: 18500000 },
  { strike: 24600, call_oi: 5200000, put_oi: 9800000 },
  { strike: 24700, call_oi: 4100000, put_oi: 12500000 },
  { strike: 24800, call_oi: 3800000, put_oi: 15200000 },
  { strike: 24900, call_oi: 2500000, put_oi: 8900000 },
  { strike: 25000, call_oi: 18500000, put_oi: 22800000 },
];

function formatOI(v: number) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  return `${(v / 100000).toFixed(1)}L`;
}

const maxOI = Math.max(...oiPreview.flatMap((r) => [r.call_oi, r.put_oi]));

export default function OIHeatmapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
          <Flame className="w-7 h-7 text-[#f97316]" />
          OI Heatmap
        </h1>
        <p className="text-sm text-[#a1a1aa] mt-1">
          Open Interest distribution across strikes for NIFTY & BANKNIFTY
        </p>
      </div>

      <Card className="border-[#6366f1]/20 bg-[#6366f1]/5">
        <CardContent className="flex items-center gap-4 py-4">
          <div className="w-12 h-12 rounded-xl bg-[#6366f1]/10 flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#6366f1]" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[#fafafa]">Phase 2 Feature — Coming Soon</h3>
            <p className="text-sm text-[#a1a1aa]">
              Real-time OI heatmap with change tracking, max pain, and support/resistance levels.
            </p>
          </div>
          <Badge variant="default" className="bg-[#6366f1]/20 text-[#6366f1]">Phase 2</Badge>
        </CardContent>
      </Card>

      {/* Static Preview */}
      <Card className="!p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#fafafa]">NIFTY OI Distribution (Preview)</h3>
          <span className="text-xs text-[#71717a]">Static sample data</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/6">
                <th className="text-right text-xs font-medium text-[#ef4444]/70 uppercase tracking-wider px-4 py-2 w-1/3">Call OI</th>
                <th className="text-center text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-2">Strike</th>
                <th className="text-left text-xs font-medium text-[#22c55e]/70 uppercase tracking-wider px-4 py-2 w-1/3">Put OI</th>
              </tr>
            </thead>
            <tbody>
              {oiPreview.map((row) => (
                <tr key={row.strike} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-mono text-xs text-[#a1a1aa]">{formatOI(row.call_oi)}</span>
                      <div className="w-24 h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#ef4444]/40"
                          style={{ width: `${(row.call_oi / maxOI) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`font-mono text-sm font-semibold ${
                      row.strike === 24500 ? "text-[#6366f1]" : "text-[#fafafa]"
                    }`}>
                      {row.strike}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#22c55e]/40"
                          style={{ width: `${(row.put_oi / maxOI) * 100}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-[#a1a1aa]">{formatOI(row.put_oi)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
