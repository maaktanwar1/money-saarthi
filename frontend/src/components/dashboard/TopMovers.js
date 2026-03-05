// Dashboard — Top Gainers & Losers (Strong Movers Only)
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ChevronRight, Zap } from 'lucide-react';
import { formatINR, fetchAPI } from '../../lib/utils';

const refineMovers = (stocks) => {
  if (!Array.isArray(stocks)) return [];
  return stocks.filter(stock => {
    const changePct = Math.abs(stock.change_pct ?? stock.pChange ?? 0);
    const volumeRatio = stock.volume_ratio ?? 1;
    const score = stock.score ?? stock.day_trading_score ?? 0;
    return changePct >= 2 || volumeRatio >= 1.3 || score >= 50;
  }).slice(0, 5);
};

const StockRow = ({ stock, i, type }) => {
  const changePct = stock.change_pct ?? stock.pChange ?? 0;
  const priceValue = stock.price || stock.lastPrice || stock.ltp || 0;
  const volumeRatio = stock.volume_ratio ?? 1;
  const score = stock.score ?? stock.day_trading_score ?? 0;
  const isStrong = volumeRatio >= 1.5 || score >= 60;
  const isGainer = type === 'gainer';
  const absPct = Math.abs(changePct);

  // Bar width proportional to change — max at 8%
  const barWidth = Math.min((absPct / 8) * 100, 100);
  const accentColor = isGainer ? '#22c55e' : '#ef4444';

  return (
    <motion.div
      key={stock.symbol}
      initial={{ opacity: 0, x: isGainer ? -16 : 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 25 }}
    >
      <div
        onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`, '_blank')}
        className="group relative flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-200 hover:bg-white/5 hover:-translate-y-0.5"
      >
        {/* Background bar (subtle strength indicator) */}
        <div
          className="absolute top-0 bottom-0 left-0 rounded-xl opacity-[0.04] transition-all duration-200 group-hover:opacity-[0.08]"
          style={{ backgroundColor: accentColor, width: `${barWidth}%` }}
        />

        {/* Rank */}
        <div
          className={`relative w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-[0.625rem] font-bold font-mono ${
            i === 0
              ? isGainer
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-red-500/20 text-red-400'
              : 'bg-white/[0.06] text-[#a1a1aa]'
          }`}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {i + 1}
        </div>

        {/* Stock info */}
        <div className="relative flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-[#fafafa] transition-colors duration-200 group-hover:text-white truncate">
              {stock.symbol}
            </span>
            {isStrong && (
              <Zap className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
            )}
            {volumeRatio > 1.3 && (
              <span className="text-[0.5625rem] font-semibold px-1 py-0.5 rounded bg-white/[0.06] text-[#a1a1aa] shrink-0 font-mono">
                {volumeRatio.toFixed(1)}x
              </span>
            )}
          </div>
          <span className="text-[0.6875rem] text-[#a1a1aa] font-mono" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatINR(priceValue)}
          </span>
        </div>

        {/* Change badge */}
        <div className="relative shrink-0">
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-lg font-mono ${
              isGainer
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'bg-red-500/10 text-red-400'
            }`}
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {changePct >= 0 ? '+' : ''}{Number(changePct).toFixed(2)}%
          </span>
        </div>
      </div>
    </motion.div>
  );
};

const MoversPanel = ({ title, stocks, type, loading, linkTo, linkLabel }) => {
  const isGainer = type === 'gainer';
  const accentColor = isGainer ? '#22c55e' : '#ef4444';
  const accentHex = isGainer ? '#10b981' : '#ef4444';
  const glowRgba = isGainer ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: isGainer ? 0 : 0.08 }}
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#18181b] backdrop-blur-lg h-full">
        {/* Top accent strip */}
        <div
          className="h-0.5 w-full"
          style={{ background: `linear-gradient(to right, ${glowRgba}, ${accentHex}, ${glowRgba})` }}
        />

        {/* Background glow */}
        <div
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[48px] opacity-30 pointer-events-none"
          style={{ backgroundColor: glowRgba }}
        />

        <div className="relative p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isGainer ? 'bg-emerald-500/15' : 'bg-red-500/15'
                }`}
                style={{ boxShadow: `0 4px 14px ${glowRgba}` }}
              >
                {isGainer
                  ? <TrendingUp className="w-4 h-4" style={{ color: accentColor }} />
                  : <TrendingDown className="w-4 h-4" style={{ color: accentColor }} />
                }
              </div>
              <span className="text-base font-bold" style={{ color: accentColor }}>
                {title}
              </span>
            </div>
            <span
              className={`text-[0.5625rem] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border ${
                isGainer
                  ? 'border-emerald-500/25 text-emerald-400 bg-emerald-500/10'
                  : 'border-red-500/25 text-red-400 bg-red-500/10'
              }`}
            >
              Strong Only
            </span>
          </div>

          {/* Stock list */}
          {loading ? (
            <div className="flex flex-col gap-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-[52px] rounded-xl bg-white/[0.04] animate-pulse"
                />
              ))}
            </div>
          ) : stocks.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#a1a1aa]">
              No strong movers today
            </p>
          ) : (
            <div className="flex flex-col gap-0.5">
              {stocks.map((stock, i) => (
                <StockRow key={stock.symbol} stock={stock} i={i} type={type} />
              ))}
            </div>
          )}

          {/* View All link */}
          <Link
            to={linkTo}
            className={`flex items-center justify-center gap-1 text-sm font-semibold mt-3 pt-3 border-t border-white/[0.06] no-underline transition-opacity duration-200 hover:opacity-80`}
            style={{ color: accentColor }}
          >
            {linkLabel}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

const TopMovers = () => {
  const [gainers, setGainers] = useState([]);
  const [losers, setLosers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gainersData, losersData] = await Promise.all([
          fetchAPI('/scanners/day-gainers?limit=15'),
          fetchAPI('/scanners/day-losers?limit=15'),
        ]);

        const rawGainers = gainersData?.data || gainersData || [];
        const rawLosers = losersData?.data || losersData || [];

        setGainers(refineMovers(rawGainers));
        setLosers(refineMovers(rawLosers));
      } catch (error) {
        setGainers([]);
        setLosers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // Remove manual polling - let React Query handle refetching
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <MoversPanel
        title="Top Gainers"
        stocks={gainers}
        type="gainer"
        loading={loading}
        linkTo="/scanners?tab=gainers"
        linkLabel="View All Gainers"
      />
      <MoversPanel
        title="Top Losers"
        stocks={losers}
        type="loser"
        loading={loading}
        linkTo="/scanners?tab=losers"
        linkLabel="View All Losers"
      />
    </div>
  );
};

export default TopMovers;
