// Dashboard — Sector Vertical Bars (myfno-style) with drill-down
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight, ArrowDownRight, Flame, X
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, Skeleton } from '../ui';
import { cn, formatINR, fetchAPI } from '../../lib/utils';

/* ─── Dark-mode color constants ─── */
const C = {
  success: '#10b981',
  successLight: '#34d399',
  successDark: '#059669',
  error: '#ef4444',
  errorLight: '#f87171',
  warning: '#f59e0b',
  warningLight: '#fbbf24',
  primary: '#6366f1',
  textPrimary: '#fafafa',
  textSecondary: '#a1a1aa',
};

/** Lightweight alpha helper (replaces MUI alpha) */
const alpha = (hex, opacity) => {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
};

const SectorPerformance = () => {
  const [sectors, setSectors] = useState([]);
  const [sectorStocks, setSectorStocks] = useState([]);
  const [selectedSector, setSelectedSector] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stocksLoading, setStocksLoading] = useState(false);
  const [stockTab, setStockTab] = useState('momentum');

  useEffect(() => {
    const fetchSectors = async () => {
      try {
        const res = await fetchAPI('/fno/sectors/performance');
        const arr = res?.sectors || [];
        const sorted = arr.sort((a, b) => (b.change_percent || 0) - (a.change_percent || 0));
        setSectors(sorted);
      } catch (err) {
        console.error('Sector fetch error:', err);
        setSectors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSectors();
  }, []);

  const handleSectorClick = useCallback(async (sector) => {
    if (selectedSector?.id === sector.id) {
      setSelectedSector(null);
      setSectorStocks([]);
      return;
    }
    setSelectedSector(sector);
    setStocksLoading(true);
    try {
      const res = await fetchAPI(`/fno/sectors/${sector.id}/stocks`);
      const stocks = res?.stocks || [];
      setSectorStocks(stocks);
    } catch {
      setSectorStocks([]);
    } finally {
      setStocksLoading(false);
    }
  }, [selectedSector]);

  const { momentumStocks, correctionStocks } = useMemo(() => {
    if (!sectorStocks.length) return { momentumStocks: [], correctionStocks: [] };
    const momentum = sectorStocks.filter(s => {
      const chg = s.change_pct ?? 0;
      const volR = s.volume_ratio ?? 1;
      return chg > 0.5 && volR >= 1.0;
    }).sort((a, b) => (b.change_pct ?? 0) - (a.change_pct ?? 0));

    const correction = sectorStocks.filter(s => {
      const chg = s.change_pct ?? 0;
      return chg < -0.3 && chg > -5;
    }).sort((a, b) => (a.change_pct ?? 0) - (b.change_pct ?? 0));

    return { momentumStocks: momentum.slice(0, 8), correctionStocks: correction.slice(0, 8) };
  }, [sectorStocks]);

  const maxAbsChange = useMemo(() => {
    return Math.max(...sectors.map(s => Math.abs(s.change_percent ?? 0)), 0.5);
  }, [sectors]);

  if (loading) {
    return (
      <div className="flex gap-2 overflow-hidden">
        {[...Array(11)].map((_, i) => (
          <Skeleton key={i} className="w-16 h-32 rounded-lg shrink-0" />
        ))}
      </div>
    );
  }

  if (!sectors.length) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Sector data unavailable. Market may be closed.
        </p>
      </Card>
    );
  }

  const MAX_BAR_H = 70;

  const getBarColor = (pct) => {
    if (pct >= 2) return { bg: C.success, glow: alpha(C.success, 0.25), textColor: C.successLight };
    if (pct >= 1) return { bg: alpha(C.success, 0.8), glow: alpha(C.success, 0.18), textColor: C.successLight };
    if (pct >= 0.3) return { bg: alpha(C.successDark, 0.6), glow: alpha(C.success, 0.12), textColor: C.successLight };
    if (pct >= 0) return { bg: alpha('#047857', 0.5), glow: alpha(C.success, 0.08), textColor: C.successLight };
    if (pct >= -0.5) return { bg: alpha('#be123c', 0.5), glow: alpha(C.error, 0.08), textColor: C.errorLight };
    if (pct >= -1) return { bg: alpha('#e11d48', 0.6), glow: alpha(C.error, 0.12), textColor: C.errorLight };
    if (pct >= -1.5) return { bg: alpha('#f43f5e', 0.75), glow: alpha(C.error, 0.18), textColor: C.errorLight };
    if (pct >= -2) return { bg: alpha('#f43f5e', 0.85), glow: alpha(C.error, 0.22), textColor: C.errorLight };
    return { bg: '#f43f5e', glow: alpha(C.error, 0.28), textColor: C.errorLight };
  };

  const gainers = sectors.filter(s => (s.change_percent ?? 0) >= 0).length;
  const losers = sectors.length - gainers;

  return (
    <div className="flex flex-col gap-4">
      {/* Vertical Bar Chart — myfno-style */}
      <div className="glass-card rounded-xl border border-white/[0.06] backdrop-blur-lg overflow-hidden">
        {/* Summary strip */}
        <div className="flex items-center justify-between px-4 pt-3 pb-1">
          <div className="flex items-center gap-3">
            {gainers > 0 && (
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[0.625rem] font-semibold text-emerald-400">
                  {gainers} Gaining
                </span>
              </div>
            )}
            {losers > 0 && (
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                <span className="text-[0.625rem] font-semibold text-red-400">
                  {losers} Declining
                </span>
              </div>
            )}
          </div>
          <span className="text-[0.625rem] text-muted-foreground">Click to drill down</span>
        </div>

        {/* Vertical bars container */}
        <div className="px-2 pb-2 pt-1">
          <div
            className="flex items-end justify-center w-full"
            style={{ minHeight: MAX_BAR_H * 2 + 36 }}
          >
            {sectors.map((sector, i) => {
              const pct = sector.change_percent ?? 0;
              const isPositive = pct >= 0;
              const barHeightPx = Math.max((Math.abs(pct) / maxAbsChange) * MAX_BAR_H, 4);
              const colors = getBarColor(pct);
              const isSelected = selectedSector?.id === sector.id;
              const sectorName = sector.name?.replace('NIFTY ', '').replace('Nifty ', '') || '';

              return (
                <motion.button
                  key={sector.id || i}
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ delay: i * 0.03, type: 'spring', stiffness: 300, damping: 25 }}
                  onClick={() => handleSectorClick(sector)}
                  style={{
                    flex: '1 1 0',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    position: 'relative',
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  {/* Percentage label above bar (for positive) */}
                  {isPositive && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 + 0.3 }}
                      className="font-mono font-bold tabular-nums leading-none mb-0.5"
                      style={{ fontSize: 'clamp(7px, 1.2vw, 8px)', color: colors.textColor }}
                    >
                      +{Number(pct).toFixed(1)}%
                    </motion.span>
                  )}

                  {/* The vertical bar */}
                  <div className="relative flex flex-col items-center">
                    {/* Glow effect */}
                    {Math.abs(pct) > 0.8 && (
                      <div
                        className="absolute pointer-events-none"
                        style={{
                          width: 12,
                          height: barHeightPx * 0.6,
                          borderRadius: 50,
                          filter: 'blur(8px)',
                          backgroundColor: colors.glow,
                          ...(isPositive
                            ? { bottom: 0, left: '50%', transform: 'translateX(-50%)' }
                            : { top: 0, left: '50%', transform: 'translateX(-50%)' }),
                        }}
                      />
                    )}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: barHeightPx }}
                      transition={{ delay: i * 0.03 + 0.1, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                      className="relative overflow-hidden rounded-t-sm transition-[filter] duration-200"
                      style={{
                        width: 'clamp(12px, 2.5vw, 20px)',
                        backgroundColor: colors.bg,
                        ...(isSelected && {
                          boxShadow: `0 0 0 1px ${alpha(C.primary, 0.5)}`,
                        }),
                      }}
                    >
                      {/* Shimmer */}
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, transparent, rgba(255,255,255,0.15), transparent)' }}
                      />
                      {/* Top edge highlight */}
                      <div
                        className="absolute top-0 left-0 w-full"
                        style={{
                          height: 1.5,
                          background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.4), transparent)',
                        }}
                      />
                    </motion.div>
                  </div>

                  {/* Percentage label below bar (for negative) */}
                  {!isPositive && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 + 0.3 }}
                      className="font-mono font-bold tabular-nums leading-none mt-0.5"
                      style={{ fontSize: 'clamp(7px, 1.2vw, 8px)', color: colors.textColor }}
                    >
                      {Number(pct).toFixed(1)}%
                    </motion.span>
                  )}

                  {/* Sector name — rotated vertically */}
                  <div className="mt-1 w-full flex items-center justify-center h-10">
                    <span
                      style={{
                        fontSize: 'clamp(7px, 1.2vw, 9px)',
                        fontWeight: isSelected ? 600 : 500,
                        whiteSpace: 'nowrap',
                        transition: 'color 0.2s ease',
                        color: isSelected ? C.textPrimary : alpha(C.textSecondary, 0.7),
                        writingMode: 'vertical-rl',
                        transform: 'rotate(180deg)',
                        maxHeight: 40,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {sectorName}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Drill-down: Sector -> Stocks */}
      <AnimatePresence>
        {selectedSector && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card
              className="glass-card rounded-xl"
              style={{ borderColor: alpha(C.primary, 0.3) }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-sm">
                      {selectedSector.name} — Stocks
                    </CardTitle>
                    <Badge
                      className={cn(
                        'text-xs',
                        (selectedSector.change_percent ?? 0) >= 0
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
                      )}
                    >
                      {(selectedSector.change_percent ?? 0) >= 0 ? '+' : ''}{Number(selectedSector.change_percent ?? 0).toFixed(2)}%
                    </Badge>
                    {selectedSector.advances != null && (
                      <span className="text-[0.625rem] text-muted-foreground">
                        <span className="text-emerald-400">{'\u25B2'}{selectedSector.advances}</span>
                        {' '}
                        <span className="text-red-400">{'\u25BC'}{selectedSector.declines}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setStockTab('momentum')}
                      className={cn(
                        'px-3 py-1 rounded-lg text-xs font-medium border-none cursor-pointer transition-all duration-200 inline-flex items-center',
                        stockTab === 'momentum'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-transparent text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <Flame className="w-3 h-3 mr-1" />Momentum
                    </button>
                    <button
                      onClick={() => setStockTab('correction')}
                      className={cn(
                        'px-3 py-1 rounded-lg text-xs font-medium border-none cursor-pointer transition-all duration-200 inline-flex items-center',
                        stockTab === 'correction'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-transparent text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <ArrowDownRight className="w-3 h-3 mr-1" />Pullback
                    </button>
                    <button
                      onClick={() => { setSelectedSector(null); setSectorStocks([]); }}
                      className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {stocksLoading ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[...Array(4)].map((_, i) => (
                      <Skeleton key={i} className="h-20 rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <>
                    {stockTab === 'momentum' && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {momentumStocks.length === 0 ? (
                          <p className="text-sm text-muted-foreground col-span-full text-center py-4">
                            No momentum stocks right now
                          </p>
                        ) : momentumStocks.map((stock, i) => {
                          const chg = stock.change_pct ?? 0;
                          const price = stock.price ?? 0;
                          const volR = stock.volume_ratio ?? 1;
                          return (
                            <motion.div
                              key={stock.symbol}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04 }}
                              onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`, '_blank')}
                              className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 cursor-pointer transition-all duration-200 hover:border-emerald-500/40 group"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-sm text-foreground transition-colors duration-200 group-hover:text-brand-500">
                                  {stock.symbol}
                                </span>
                                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatINR(price)}
                              </span>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold font-mono tabular-nums text-emerald-400">
                                  +{Number(chg).toFixed(2)}%
                                </span>
                                {volR > 1.2 && (
                                  <span className="text-[0.625rem] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-medium">
                                    Vol {volR.toFixed(1)}x
                                  </span>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                    {stockTab === 'correction' && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {correctionStocks.length === 0 ? (
                          <p className="text-sm text-muted-foreground col-span-full text-center py-4">
                            No pullback stocks right now
                          </p>
                        ) : correctionStocks.map((stock, i) => {
                          const chg = stock.change_pct ?? 0;
                          const price = stock.price ?? 0;
                          const volR = stock.volume_ratio ?? 1;
                          return (
                            <motion.div
                              key={stock.symbol}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04 }}
                              onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`, '_blank')}
                              className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 cursor-pointer transition-all duration-200 hover:border-amber-500/40 group"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-sm text-foreground transition-colors duration-200 group-hover:text-brand-500">
                                  {stock.symbol}
                                </span>
                                <ArrowDownRight className="w-3 h-3 text-amber-400" />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatINR(price)}
                              </span>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold font-mono tabular-nums text-amber-400">
                                  {Number(chg).toFixed(2)}%
                                </span>
                                {volR < 0.8 && (
                                  <span className="text-[0.625rem] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-medium">
                                    Low Vol
                                  </span>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                    {sectorStocks.length > 0 && (
                      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                        <span>Quick:</span>
                        <Link to="/options" className="text-xs text-brand-500 no-underline hover:underline">
                          Options Chain
                        </Link>
                        <span>{'\u2022'}</span>
                        <Link to="/trade-finder" className="text-xs text-brand-500 no-underline hover:underline">
                          Trade Finder
                        </Link>
                        <span>{'\u2022'}</span>
                        <Link to="/scanners" className="text-xs text-brand-500 no-underline hover:underline">
                          Full Scanner
                        </Link>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SectorPerformance;
