"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChangeBadge } from "@/components/data/change-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { Eye, Plus, Trash2, Star, Search } from "lucide-react";

interface WatchlistItem {
  symbol: string;
  ltp: number;
  change_pct: number;
  sector: string;
  lot_size: number;
}

const mockWatchlist: WatchlistItem[] = [
  { symbol: "RELIANCE", ltp: 2485.6, change_pct: 2.15, sector: "Energy", lot_size: 250 },
  { symbol: "TATAMOTORS", ltp: 784.5, change_pct: 4.82, sector: "Auto", lot_size: 1425 },
  { symbol: "SBIN", ltp: 782.4, change_pct: 2.35, sector: "Banking", lot_size: 1500 },
  { symbol: "INFY", ltp: 1542.8, change_pct: -2.15, sector: "IT", lot_size: 300 },
  { symbol: "HDFCBANK", ltp: 1685.2, change_pct: 0.78, sector: "Banking", lot_size: 550 },
];

const allStocks = [
  "ADANIENT", "AXISBANK", "BAJFINANCE", "BHARTIARTL", "COALINDIA", "HCLTECH",
  "HINDUNILVR", "ICICIBANK", "ITC", "MARUTI", "NESTLEIND", "TATASTEEL",
  "TCS", "TECHM", "WIPRO",
];

export default function WatchlistPage() {
  const [items, setItems] = useState(mockWatchlist);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  const removeItem = (symbol: string) => {
    setItems(items.filter((i) => i.symbol !== symbol));
  };

  const addItem = (symbol: string) => {
    if (items.find((i) => i.symbol === symbol)) return;
    setItems([...items, {
      symbol,
      ltp: Math.round(Math.random() * 5000 + 100),
      change_pct: (Math.random() - 0.5) * 6,
      sector: "F&O",
      lot_size: 100,
    }]);
    setShowAdd(false);
    setSearch("");
  };

  const filtered = allStocks.filter(
    (s) => s.toLowerCase().includes(search.toLowerCase()) && !items.find((i) => i.symbol === s)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <Eye className="w-7 h-7 text-[#6366f1]" />
            Watchlist
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Track your favorite F&O stocks
          </p>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Stock
        </Button>
      </div>

      {/* Add Stock Panel */}
      {showAdd && (
        <Card className="row-enter">
          <div className="p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717a]" />
              <input
                type="text"
                placeholder="Search symbol..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#fafafa] placeholder:text-[#52525b] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50"
                autoFocus
              />
            </div>
            {search && (
              <div className="flex flex-wrap gap-2">
                {filtered.length > 0 ? filtered.map((s) => (
                  <button
                    key={s}
                    onClick={() => addItem(s)}
                    className="px-3 py-1.5 bg-white/5 hover:bg-[#6366f1]/20 text-sm text-[#a1a1aa] hover:text-[#fafafa] rounded-lg transition-colors"
                  >
                    + {s}
                  </button>
                )) : (
                  <p className="text-xs text-[#71717a]">No matching stocks found</p>
                )}
              </div>
            )}
          </div>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={<Star className="w-12 h-12" />}
          title="Watchlist is empty"
          description="Add F&O stocks to track prices and changes in real-time."
          action={{ label: "Add Stock", onClick: () => setShowAdd(true) }}
        />
      ) : (
        <Card className="overflow-hidden !p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/6">
                  <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Symbol</th>
                  <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">LTP</th>
                  <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3">Change %</th>
                  <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Sector</th>
                  <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Lot</th>
                  <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((stock, i) => (
                  <tr
                    key={stock.symbol}
                    className="border-b border-white/3 hover:bg-white/3 transition-colors row-enter"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <td className="px-4 py-3.5"><span className="font-semibold text-sm text-[#fafafa]">{stock.symbol}</span></td>
                    <td className="px-4 py-3.5 text-right"><span className="font-mono text-sm text-[#fafafa]">₹{stock.ltp.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span></td>
                    <td className="px-4 py-3.5 text-right"><ChangeBadge value={stock.change_pct} /></td>
                    <td className="px-4 py-3.5 hidden sm:table-cell"><Badge variant="default" className="text-[10px]">{stock.sector}</Badge></td>
                    <td className="px-4 py-3.5 text-right hidden sm:table-cell"><span className="font-mono text-xs text-[#71717a]">{stock.lot_size}</span></td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => removeItem(stock.symbol)}
                        className="p-1.5 text-[#71717a] hover:text-[#ef4444] transition-colors rounded"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
