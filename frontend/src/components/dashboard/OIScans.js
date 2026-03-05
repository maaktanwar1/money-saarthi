// OI Scans — Top 5 OI Buildup + Top 5 OI Unwinding
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Zap } from 'lucide-react';
import { Skeleton } from '../ui';
import { cn, fetchAPI } from '../../lib/utils';
import { CHART_COLORS } from '../../lib/chartTheme';

/* ─── Dark-mode color constants ─── */
const C = {
  success: '#10b981',
  error: '#ef4444',
};

/** Lightweight alpha helper */
const alpha = (hex, opacity) => {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
};

const OIScans = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOI = async () => {
      try {
        const res = await fetchAPI('/tools/fno-heatmap');
        const all = res?.stocks || [];
        setStocks(all);
      } catch (err) {
        console.error('OI Scan error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOI();
  }, []);

  const oiUp = [...stocks].filter(s => (s.oi_change ?? 0) > 0).sort((a, b) => (b.oi_change ?? 0) - (a.oi_change ?? 0)).slice(0, 5);
  const oiDown = [...stocks].filter(s => (s.oi_change ?? 0) < 0).sort((a, b) => (a.oi_change ?? 0) - (b.oi_change ?? 0)).slice(0, 5);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[0, 1].map(i => (
          <Skeleton key={i} className="h-[220px] rounded-xl" />
        ))}
      </div>
    );
  }

  const OIPanel = ({ title, items, type }) => {
    const isUp = type === 'up';
    const glowColor = isUp ? alpha(C.success, 0.12) : alpha(C.error, 0.12);
    const accentHex = isUp ? CHART_COLORS.bullish : CHART_COLORS.bearish;
    const accentColor = isUp ? C.success : C.error;
    const accentColorFaded = isUp ? alpha(C.success, 0.7) : alpha(C.error, 0.7);
    const maxOI = Math.max(...items.map(s => Math.abs(s.oi_change ?? 0)), 1);

    return (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: isUp ? 0 : 0.08 }}
      >
        <div className="glass-card relative overflow-hidden rounded-xl border border-white/[0.06] backdrop-blur-lg h-full">
          {/* Top accent strip */}
          <div
            className="h-0.5 w-full"
            style={{ background: `linear-gradient(to right, ${glowColor}, ${accentHex}, ${glowColor})` }}
          />

          {/* Background glow */}
          <div
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[48px] opacity-30 pointer-events-none"
            style={{ backgroundColor: glowColor }}
          />

          <div className="relative p-3">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: alpha(accentColor, 0.15),
                    boxShadow: `0 4px 14px ${glowColor}`,
                  }}
                >
                  {isUp
                    ? <TrendingUp style={{ width: 16, height: 16, color: accentColor }} />
                    : <TrendingDown style={{ width: 16, height: 16, color: accentColor }} />
                  }
                </div>
                <span className="text-sm font-bold" style={{ color: accentColor }}>
                  {title}
                </span>
              </div>
              <span
                className="text-[0.5625rem] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border"
                style={{
                  borderColor: alpha(accentColor, 0.25),
                  color: accentColor,
                  backgroundColor: alpha(accentColor, 0.1),
                }}
              >
                {isUp ? 'Buildup' : 'Unwinding'}
              </span>
            </div>

            {/* Stock rows */}
            {items.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No data available
              </p>
            ) : (
              <div className="flex flex-col gap-0.5">
                {items.map((stock, i) => {
                  const oiChg = stock.oi_change ?? 0;
                  const priceChg = stock.price_change ?? 0;
                  const barWidth = Math.min((Math.abs(oiChg) / maxOI) * 100, 100);
                  const isStrongOI = Math.abs(oiChg) > 5;

                  return (
                    <motion.div
                      key={stock.symbol}
                      initial={{ opacity: 0, x: isUp ? -16 : 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 25 }}
                    >
                      <div
                        onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`, '_blank')}
                        className="group relative flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/5"
                      >
                        {/* Background bar */}
                        <div
                          className="absolute top-0 bottom-0 left-0 rounded-xl opacity-[0.04] transition-all duration-200 group-hover:opacity-[0.08]"
                          style={{ backgroundColor: accentColor, width: `${barWidth}%` }}
                        />

                        {/* Rank */}
                        <div
                          className={cn(
                            'relative w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-[0.625rem] font-bold font-mono tabular-nums',
                            i !== 0 && 'bg-white/[0.06] text-muted-foreground'
                          )}
                          style={i === 0 ? {
                            backgroundColor: alpha(accentColor, 0.2),
                            color: accentColor,
                          } : undefined}
                        >
                          {i + 1}
                        </div>

                        {/* Symbol + price change */}
                        <div className="relative flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-foreground transition-colors duration-200 truncate">
                              {stock.symbol}
                            </span>
                            {isStrongOI && (
                              <Zap className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                            )}
                          </div>
                          {priceChg !== 0 && (
                            <span
                              className="text-[0.625rem] font-mono tabular-nums font-medium"
                              style={{ color: priceChg > 0 ? accentColorFaded : alpha(C.error, 0.7) }}
                            >
                              Price {priceChg > 0 ? '+' : ''}{priceChg.toFixed(1)}%
                            </span>
                          )}
                        </div>

                        {/* OI change badge */}
                        <div className="relative shrink-0">
                          <span
                            className="inline-flex items-center gap-0.5 text-xs font-bold font-mono tabular-nums px-2 py-1 rounded-lg"
                            style={{
                              backgroundColor: alpha(accentColor, 0.1),
                              color: accentColor,
                            }}
                          >
                            {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {oiChg > 0 ? '+' : ''}{oiChg.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <OIPanel title="OI Up" items={oiUp} type="up" />
      <OIPanel title="OI Down" items={oiDown} type="down" />
    </div>
  );
};

export default OIScans;
