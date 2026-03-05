// Market Heatmap — Card grid of F&O stocks (Research360 style)
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';
import { Skeleton } from '../ui';
import { cn, fetchAPI } from '../../lib/utils';

/* ─── NIFTY 50 approximate weightages (%) ─── */
const NIFTY_WEIGHTS = {
  HDFCBANK: 13.1, RELIANCE: 9.5, ICICIBANK: 8.1, INFY: 6.2, TCS: 4.8,
  BHARTIARTL: 4.1, LT: 3.9, ITC: 3.8, SBIN: 3.2, KOTAKBANK: 3.1,
  AXISBANK: 2.9, BAJFINANCE: 2.6, HINDUNILVR: 2.5, MARUTI: 1.9, SUNPHARMA: 1.8,
  TATAMOTORS: 1.7, HCLTECH: 1.7, NTPC: 1.6, TITAN: 1.5, ONGC: 1.4,
  POWERGRID: 1.4, ADANIENT: 1.3, ADANIPORTS: 1.3, ULTRACEMCO: 1.2, ASIANPAINT: 1.1,
  TATASTEEL: 1.1, WIPRO: 1.0, COALINDIA: 1.0, BAJAJFINSV: 1.0, JSWSTEEL: 0.9,
  NESTLEIND: 0.9, DRREDDY: 0.9, TECHM: 0.8, HINDALCO: 0.8, M_M: 0.8,
  INDUSINDBK: 0.8, CIPLA: 0.8, GRASIM: 0.7, SBILIFE: 0.7, BRITANNIA: 0.7,
  HDFCLIFE: 0.7, APOLLOHOSP: 0.7, DIVISLAB: 0.5, EICHERMOT: 0.5, HEROMOTOCO: 0.5,
  TATACONSUM: 0.5, BAJAJ_AUTO: 0.5, BPCL: 0.5, SHRIRAMFIN: 0.4, LTIM: 0.4,
  BANKBARODA: 0.4, VEDL: 0.3, TRENT: 0.3, ZOMATO: 0.3, PNB: 0.3,
  HAL: 0.3, BEL: 0.3, IRCTC: 0.3, PIIND: 0.3, VOLTAS: 0.3,
  BANDHANBNK: 0.2, IDFCFIRSTB: 0.2, MUTHOOTFIN: 0.2, BIOCON: 0.2,
  TATAPOWER: 0.2, DLF: 0.2, PEL: 0.2, SAIL: 0.2, NMDC: 0.2,
  MCX: 0.2, LICHSGFIN: 0.2, CANBK: 0.2, MRF: 0.2, PAGEIND: 0.2,
};

const getWeight = (sym) => {
  if (NIFTY_WEIGHTS[sym]) return NIFTY_WEIGHTS[sym];
  const cleaned = sym.replace(/&/g, '_').replace(/-/g, '_');
  if (NIFTY_WEIGHTS[cleaned]) return NIFTY_WEIGHTS[cleaned];
  return 0.15;
};

/* ─── Dark-mode color constants ─── */
const COLORS = {
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  primary: '#6366f1',
  textSecondary: '#a1a1aa',
};

/** Lightweight alpha helper */
const alpha = (hex, opacity) => {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
};

/* ─── Color helpers ─── */
const getCardColors = (pct) => {
  const success = COLORS.success;
  const error = COLORS.error;
  if (pct >= 3) return { bg: `linear-gradient(to bottom right, ${alpha(success, 0.30)}, ${alpha(success, 0.20)})`, border: alpha(success, 0.30), text: success, shadow: `0 2px 8px ${alpha(success, 0.10)}` };
  if (pct >= 1.5) return { bg: `linear-gradient(to bottom right, ${alpha(success, 0.20)}, ${alpha(success, 0.10)})`, border: alpha(success, 0.20), text: success, shadow: `0 2px 6px ${alpha(success, 0.05)}` };
  if (pct >= 0.5) return { bg: `linear-gradient(to bottom right, ${alpha(success, 0.15)}, ${alpha(success, 0.08)})`, border: alpha(success, 0.20), text: success, shadow: 'none' };
  if (pct >= 0) return { bg: `linear-gradient(to bottom right, ${alpha(success, 0.08)}, ${alpha(success, 0.04)})`, border: alpha(success, 0.10), text: alpha(success, 0.85), shadow: 'none' };
  if (pct >= -0.5) return { bg: `linear-gradient(to bottom right, ${alpha(error, 0.08)}, ${alpha(error, 0.04)})`, border: alpha(error, 0.10), text: alpha(error, 0.85), shadow: 'none' };
  if (pct >= -1.5) return { bg: `linear-gradient(to bottom right, ${alpha(error, 0.15)}, ${alpha(error, 0.08)})`, border: alpha(error, 0.20), text: error, shadow: 'none' };
  if (pct >= -3) return { bg: `linear-gradient(to bottom right, ${alpha(error, 0.20)}, ${alpha(error, 0.10)})`, border: alpha(error, 0.20), text: error, shadow: `0 2px 6px ${alpha(error, 0.05)}` };
  return { bg: `linear-gradient(to bottom right, ${alpha(error, 0.30)}, ${alpha(error, 0.20)})`, border: alpha(error, 0.30), text: error, shadow: `0 2px 8px ${alpha(error, 0.10)}` };
};

const getAccentBarColor = (pct) => {
  const success = COLORS.success;
  const error = COLORS.error;
  if (pct >= 2) return success;
  if (pct >= 0) return alpha(success, 0.8);
  if (pct >= -2) return alpha(error, 0.8);
  return error;
};

/* ─── Compact Stock Card ─── */
const StockCard = ({ stock, weight, index }) => {
  const pct = stock.price_change ?? 0;
  const isUp = pct >= 0;
  const colors = getCardColors(pct);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.01, type: 'spring', stiffness: 320, damping: 26 }}
    >
      <div
        onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`, '_blank')}
        className="group relative cursor-pointer rounded-lg overflow-hidden backdrop-blur-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
        style={{
          border: `1px solid ${colors.border}`,
          background: colors.bg,
          boxShadow: colors.shadow,
        }}
      >
        {/* Top accent bar */}
        <div
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{ backgroundColor: getAccentBarColor(pct) }}
        />

        {/* Content — compact */}
        <div className="px-2.5 py-2 flex flex-col gap-0.5">
          {/* Symbol row */}
          <div className="flex items-center justify-between">
            <span className="text-[0.6875rem] font-extrabold tracking-tight text-foreground/90 truncate">
              {stock.symbol}
            </span>
            <ExternalLink
              className="w-2.5 h-2.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-60"
            />
          </div>

          {/* Price + Change on same row */}
          <div className="flex items-center justify-between gap-1">
            <span className="text-[0.6875rem] font-semibold text-foreground/70 font-mono">
              {'\u20B9'}{stock.price?.toFixed(stock.price >= 1000 ? 0 : 2)}
            </span>
            <span
              className="flex items-center gap-0.5 text-[0.625rem] font-bold font-mono tabular-nums"
              style={{ color: colors.text }}
            >
              {isUp
                ? <TrendingUp className="w-2.5 h-2.5 shrink-0" />
                : <TrendingDown className="w-2.5 h-2.5 shrink-0" />
              }
              {isUp ? '+' : ''}{pct.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const MarketHeatmap = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchHeatmap = async () => {
      try {
        const res = await fetchAPI('/tools/fno-heatmap');
        setStocks(res?.stocks || []);
      } catch (err) {
        console.error('Heatmap error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHeatmap();
  }, []);

  const sortedStocks = useMemo(() => {
    let filtered = stocks.filter(s => s.symbol && s.price_change != null);
    if (filter === 'gainers') filtered = filtered.filter(s => (s.price_change ?? 0) > 0);
    if (filter === 'losers') filtered = filtered.filter(s => (s.price_change ?? 0) < 0);

    const mapped = filtered.map(s => ({ ...s, weight: getWeight(s.symbol) }));

    const avgChange = mapped.length > 0
      ? mapped.reduce((sum, s) => sum + (s.price_change ?? 0), 0) / mapped.length
      : 0;

    mapped.sort((a, b) => {
      if (avgChange >= 0) return (b.price_change ?? 0) - (a.price_change ?? 0);
      return (a.price_change ?? 0) - (b.price_change ?? 0);
    });

    return mapped.slice(0, 50);
  }, [stocks, filter]);

  const gainers = stocks.filter(s => (s.price_change ?? 0) > 0).length;
  const losers = stocks.filter(s => (s.price_change ?? 0) < 0).length;

  if (loading) return <Skeleton className="h-[350px] rounded-2xl" />;

  if (!sortedStocks.length) {
    return (
      <div className="glass-card rounded-2xl border border-white/[0.06] backdrop-blur-lg p-8 text-center text-sm text-muted-foreground">
        Heatmap data unavailable
      </div>
    );
  }

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'gainers', label: `Gainers (${gainers})` },
    { key: 'losers', label: `Losers (${losers})` },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
    >
      <div className="glass-card relative rounded-2xl border border-white/[0.06] backdrop-blur-lg overflow-hidden">
        {/* Accent strip */}
        <div
          className="absolute top-0 left-0 right-0 h-[3px] opacity-80"
          style={{
            background: `linear-gradient(to right, ${COLORS.success}, ${COLORS.warning}, ${COLORS.error})`,
          }}
        />

        {/* Header with filter pills */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-muted-foreground">{gainers} Gaining</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs text-muted-foreground">{losers} Declining</span>
            </span>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 bg-white/[0.03] rounded-lg p-0.5 border border-white/[0.06]">
            {filters.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[0.6875rem] font-semibold transition-all duration-200 border',
                  filter === f.key
                    ? 'bg-brand-500/15 text-brand-500 border-brand-500/20'
                    : 'text-muted-foreground border-transparent hover:text-foreground'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Card grid — compact */}
        <div className="px-3 pb-3">
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-1.5">
            <AnimatePresence mode="popLayout">
              {sortedStocks.map((stock, i) => (
                <StockCard key={stock.symbol} stock={stock} weight={stock.weight} index={i} />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer note */}
        <div className="px-4 pb-2.5 flex items-center justify-between">
          <span className="text-[0.625rem] text-muted-foreground/50">
            Sorted by day performance · Click to open chart
          </span>
          <span className="text-[0.625rem] text-muted-foreground/50 font-mono tabular-nums">
            {sortedStocks.length} stocks
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default MarketHeatmap;
