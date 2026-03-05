// Dashboard — Market Overview (Index Cards) — pure Tailwind
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Zap, AlertCircle } from 'lucide-react';
import { Skeleton } from '../ui';
import { cn } from '../../lib/utils';
import { formatNumber } from '../../lib/utils';
import { useMarketStats } from '../../hooks/useScannerDataEnhanced';

const MarketOverview = () => {
  const [indices, setIndices] = useState([]);
  const { data: marketStats, isLoading: loading, error } = useMarketStats({ autoRefresh: true });

  useEffect(() => {
    if (marketStats) {
      const indicesArray = marketStats?.all_indices || marketStats?.data || [];
      if (indicesArray && indicesArray.length > 0) {
        const keySymbols = ['NIFTY 50', 'NIFTY BANK', 'NIFTY MIDCAP 50', 'NIFTY FIN SERVICE', 'INDIA VIX', 'SENSEX'];
        const keyIndices = keySymbols.map(sym =>
          indicesArray.find(idx => idx.symbol === sym || idx.name === sym)
        ).filter(Boolean);
        setIndices(keyIndices.length > 0 ? keyIndices : indicesArray.slice(0, 6));
      }
    }
  }, [marketStats]);

  const isVIX = (sym) => (sym || '').toUpperCase().includes('VIX');

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} height={90} className="rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <div>
          <p className="text-sm font-medium">Market data unavailable</p>
          <p className="text-xs opacity-75">{error?.message || 'Failed to load market indices'}</p>
        </div>
      </div>
    );
  }

  if (!indices.length) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-zinc-800/50 border border-white/[0.06] text-muted-foreground">
        <Zap className="h-4 w-4" />
        <span className="text-sm">No market data available</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {indices.map((index, i) => {
        const isPositive = (index.pChange || 0) >= 0;
        const price = index.last || index.lastPrice || 0;
        const change = index.change || 0;
        const pChange = index.pChange || 0;
        const sym = index.symbol || index.name || '';
        const vix = isVIX(sym);
        const shortName = sym
          .replace('NIFTY ', '')
          .replace('INDIA ', '')
          .replace('NIFTY', '')
          .trim();

        return (
          <motion.div
            key={sym}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 20 }}
          >
            <div
              className={cn(
                'relative h-full rounded-xl border overflow-hidden transition-all duration-300 cursor-pointer glass-card',
                'hover:-translate-y-0.5',
                isPositive
                  ? 'border-white/[0.06] hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/10'
                  : 'border-white/[0.06] hover:border-red-500/30 hover:shadow-lg hover:shadow-red-500/10',
              )}
            >
              {/* Top accent strip */}
              <div
                className={cn(
                  'h-0.5 w-full',
                  isPositive
                    ? 'bg-gradient-to-r from-emerald-500/60 via-emerald-400 to-emerald-500/60'
                    : 'bg-gradient-to-r from-red-500/60 via-red-400 to-red-500/60',
                )}
              />

              <div className="p-2.5 relative">
                {/* Header: name + icon */}
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[0.625rem] md:text-[0.6875rem] text-muted-foreground font-semibold uppercase tracking-wider truncate max-w-[75%]">
                    {shortName || sym}
                  </span>
                  <div
                    className={cn(
                      'h-6 w-6 rounded-full flex items-center justify-center transition-transform hover:scale-110',
                      isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400',
                    )}
                  >
                    {vix ? (
                      <Zap className="h-3 w-3" />
                    ) : isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                  </div>
                </div>

                {/* Price */}
                <p className="text-base md:text-lg font-bold font-mono tracking-tight tabular-nums mb-1">
                  {vix
                    ? price.toFixed(2)
                    : price >= 1000
                    ? formatNumber(price, { decimals: 0 })
                    : price.toFixed(2)}
                </p>

                {/* Change row */}
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded-md font-mono tabular-nums',
                      isPositive
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-red-500/10 text-red-400',
                    )}
                  >
                    {isPositive ? '▲' : '▼'} {isPositive ? '+' : ''}
                    {pChange.toFixed(2)}%
                  </span>
                  <span className="text-[0.625rem] text-muted-foreground font-mono tabular-nums">
                    {change >= 0 ? '+' : ''}{Math.abs(change).toFixed(change >= 100 ? 0 : 2)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default MarketOverview;
