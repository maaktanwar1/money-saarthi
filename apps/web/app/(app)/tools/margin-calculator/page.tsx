"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calculator, ArrowRight, Info } from "lucide-react";

const fnoStocks = [
  { symbol: "RELIANCE", lot: 250 }, { symbol: "TCS", lot: 150 }, { symbol: "HDFCBANK", lot: 550 },
  { symbol: "INFY", lot: 300 }, { symbol: "ICICIBANK", lot: 700 }, { symbol: "SBIN", lot: 1500 },
  { symbol: "TATAMOTORS", lot: 1425 }, { symbol: "TATASTEEL", lot: 6100 }, { symbol: "BAJFINANCE", lot: 125 },
  { symbol: "WIPRO", lot: 1500 }, { symbol: "AXISBANK", lot: 625 }, { symbol: "MARUTI", lot: 100 },
  { symbol: "BHARTIARTL", lot: 475 }, { symbol: "ADANIENT", lot: 250 }, { symbol: "COALINDIA", lot: 2100 },
  { symbol: "NIFTY", lot: 25 }, { symbol: "BANKNIFTY", lot: 15 },
].sort((a, b) => a.symbol.localeCompare(b.symbol));

type InstrumentType = "futures" | "options";

function formatINR(v: number) {
  return `₹${v.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export default function MarginCalcPage() {
  const [selected, setSelected] = useState(fnoStocks[0]);
  const [instrument, setInstrument] = useState<InstrumentType>("futures");
  const [price, setPrice] = useState("2500");
  const [lots, setLots] = useState("1");
  const [premium, setPremium] = useState("120");

  const priceNum = parseFloat(price) || 0;
  const lotsNum = parseInt(lots) || 1;
  const premiumNum = parseFloat(premium) || 0;
  const totalQty = lotsNum * selected.lot;

  // Simplified margin calc
  const spanPct = 0.12;
  const exposurePct = 0.035;
  const notional = priceNum * totalQty;
  const spanMargin = notional * spanPct;
  const exposureMargin = notional * exposurePct;

  let totalMargin: number;
  let premiumReceived = 0;
  if (instrument === "futures") {
    totalMargin = spanMargin + exposureMargin;
  } else {
    totalMargin = spanMargin + exposureMargin;
    premiumReceived = premiumNum * totalQty;
    totalMargin = Math.max(totalMargin - premiumReceived * 0.3, spanMargin * 0.6);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
          <Calculator className="w-7 h-7 text-[#6366f1]" />
          Margin Calculator
        </h1>
        <p className="text-sm text-[#a1a1aa] mt-1">
          Estimate SPAN + exposure margin for F&O positions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input */}
        <Card>
          <CardHeader>
            <CardTitle>Position Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Instrument toggle */}
            <div>
              <label className="text-xs font-medium text-[#71717a] uppercase tracking-wider mb-2 block">Instrument</label>
              <div className="flex gap-2">
                {(["futures", "options"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setInstrument(t)}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                      instrument === t
                        ? "bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white"
                        : "bg-white/5 text-[#a1a1aa] hover:bg-white/8"
                    }`}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Symbol */}
            <div>
              <label className="text-xs font-medium text-[#71717a] uppercase tracking-wider mb-2 block">Symbol</label>
              <select
                value={selected.symbol}
                onChange={(e) => setSelected(fnoStocks.find((s) => s.symbol === e.target.value) || fnoStocks[0])}
                aria-label="Select F&O symbol"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50"
              >
                {fnoStocks.map((s) => (
                  <option key={s.symbol} value={s.symbol} className="bg-[#0a0a0a]">
                    {s.symbol} (Lot: {s.lot})
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="text-xs font-medium text-[#71717a] uppercase tracking-wider mb-2 block">
                {instrument === "futures" ? "Futures Price" : "Underlying Price"}
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50"
                placeholder="e.g. 2500"
              />
            </div>

            {/* Premium (options only) */}
            {instrument === "options" && (
              <div>
                <label className="text-xs font-medium text-[#71717a] uppercase tracking-wider mb-2 block">Premium</label>
                <input
                  type="number"
                  value={premium}
                  onChange={(e) => setPremium(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50"
                  placeholder="e.g. 120"
                />
              </div>
            )}

            {/* Lots */}
            <div>
              <label className="text-xs font-medium text-[#71717a] uppercase tracking-wider mb-2 block">No. of Lots</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setLots(String(Math.max(1, lotsNum - 1)))} className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-[#fafafa] font-bold">−</button>
                <input
                  type="number"
                  value={lots}
                  onChange={(e) => setLots(e.target.value)}
                  aria-label="Number of lots"
                  placeholder="1"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-center text-sm font-mono text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50"
                  min={1}
                />
                <button onClick={() => setLots(String(lotsNum + 1))} className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-[#fafafa] font-bold">+</button>
              </div>
              <p className="text-xs text-[#71717a] mt-1">
                Lot size: {selected.lot} × {lotsNum} lot{lotsNum > 1 ? "s" : ""} = {totalQty.toLocaleString()} qty
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Margin Required</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <div className="text-4xl font-bold font-mono text-[#fafafa]">{formatINR(totalMargin)}</div>
                <p className="text-sm text-[#71717a] mt-1">Approximate total margin</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-[#a1a1aa]">SPAN Margin</span>
                  <span className="font-mono text-sm text-[#fafafa]">{formatINR(spanMargin)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-[#a1a1aa]">Exposure Margin</span>
                  <span className="font-mono text-sm text-[#fafafa]">{formatINR(exposureMargin)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-[#a1a1aa]">Contract Value</span>
                  <span className="font-mono text-sm text-[#fafafa]">{formatINR(notional)}</span>
                </div>
                {instrument === "options" && (
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-sm text-[#a1a1aa]">Premium Value</span>
                    <span className="font-mono text-sm text-[#fafafa]">{formatINR(premiumReceived)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-[#a1a1aa]">Margin % of Contract</span>
                  <span className="font-mono text-sm text-[#a1a1aa]">{((totalMargin / notional) * 100).toFixed(2)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="glass-card p-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#6366f1] mt-0.5 shrink-0" />
            <p className="text-xs text-[#71717a] leading-relaxed">
              Margins are estimates based on approximate SPAN + exposure percentages.
              Actual margins may vary based on exchange rules, broker policies, and market volatility.
              Always check with your broker for exact margin requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
