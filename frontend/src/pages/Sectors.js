// Sectors – Merged: Sectoral Index Performance + Stock Map (by sector)
import { useState, useEffect, useMemo, useCallback } from 'react';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp,
  RefreshCw, Search, ArrowUpRight, ArrowDownRight,
  BarChart3, Filter, ExternalLink, Layers, Activity
} from 'lucide-react';
import { PageLayout, PageHeader } from '../components/PageLayout';
import { Card, Button } from '../components/ui';
import { SkeletonPage } from '../components/ui/Skeleton';
import { fetchAPI, formatINR } from '../lib/utils';

// ─── small stat pill ─────────────────────────────────────────
const Pill = ({ label, value, positive }) => (
  <div className="flex flex-col items-center px-3 py-1.5 rounded-lg bg-white/[0.04]">
    <span className="text-[10px] text-muted uppercase tracking-wide">
      {label}
    </span>
    <p
      className={`text-sm font-bold font-mono ${
        positive === true
          ? 'text-emerald-500'
          : positive === false
          ? 'text-red-500'
          : 'text-primary'
      }`}
    >
      {value}
    </p>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// SECTOR ROW – single index (for Index Performance tab)
// ═══════════════════════════════════════════════════════════════
const SectorRow = ({ sector, maxAbsChange, isExpanded, onToggle }) => {
  const getStatusBg = (status) => {
    if (status === 'bullish') return 'bg-emerald-500/15';
    if (status === 'bearish') return 'bg-red-500/15';
    return 'bg-white/10';
  };

  const getStatusBarColor = (status) => {
    if (status === 'bullish') return 'bg-emerald-500';
    if (status === 'bearish') return 'bg-red-500';
    return 'bg-zinc-400';
  };

  const getStatusRawColor = (status) => {
    if (status === 'bullish') return '#22c55e';
    if (status === 'bearish') return '#ef4444';
    return '#a1a1aa';
  };

  const statusClr = getStatusRawColor(sector.status);
  const pct = sector.change_percent;
  const barWidth = maxAbsChange > 0 ? Math.min(100, (Math.abs(pct) / maxAbsChange) * 100) : 0;
  const isPos = pct >= 0;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card
        className={`overflow-hidden transition-all duration-200 ${
          isExpanded ? 'ring-1' : ''
        }`}
        style={isExpanded ? { boxShadow: `0 0 0 1px ${statusClr}4d` } : {}}
      >
        {/* main clickable row */}
        <button
          onClick={onToggle}
          className="w-full text-left p-3 sm:p-4 flex items-center gap-3 cursor-pointer bg-transparent border-none text-primary hover:bg-white/[0.03] transition-colors"
        >
          {/* icon */}
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${getStatusBg(
              sector.status
            )}`}
          >
            {sector.status === 'bullish' ? (
              <TrendingUp style={{ width: 16, height: 16, color: statusClr }} />
            ) : sector.status === 'bearish' ? (
              <TrendingDown style={{ width: 16, height: 16, color: statusClr }} />
            ) : (
              <Minus style={{ width: 16, height: 16, color: statusClr }} />
            )}
          </div>

          {/* name + index + bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-primary truncate">{sector.name}</p>
              <span className="text-[10px] text-secondary hidden sm:inline">
                {sector.index_name}
              </span>
            </div>
            {/* bar */}
            <div className="mt-1 h-1.5 w-full rounded-xl bg-white/[0.06] overflow-hidden">
              <div
                className={`h-full rounded-xl opacity-80 transition-[width] duration-500 ${getStatusBarColor(
                  sector.status
                )}`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>

          {/* LTP + change */}
          <div className="text-right flex-shrink-0 min-w-[100px]">
            <p className="text-sm font-medium text-primary font-mono">
              {sector.ltp > 0 ? formatINR(sector.ltp) : '\u2014'}
            </p>
            <div
              className="flex items-center justify-end gap-0.5"
              style={{ color: statusClr }}
            >
              {isPos ? (
                <ArrowUpRight style={{ width: 12, height: 12 }} />
              ) : pct < 0 ? (
                <ArrowDownRight style={{ width: 12, height: 12 }} />
              ) : null}
              <p className="text-sm font-bold font-mono" style={{ color: 'inherit' }}>
                {isPos ? '+' : ''}
                {pct.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* chevron */}
          <div className="flex-shrink-0">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-secondary" />
            ) : (
              <ChevronDown className="w-4 h-4 text-secondary" />
            )}
          </div>
        </button>

        {/* expanded detail */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="px-4 pb-4 border-t border-white/[0.06] pt-3">
                {/* stats row */}
                <div className="flex flex-wrap gap-2 mb-3">
                  <Pill label="Open" value={sector.open > 0 ? formatINR(sector.open) : '\u2014'} />
                  <Pill label="High" value={sector.high > 0 ? formatINR(sector.high) : '\u2014'} />
                  <Pill label="Low" value={sector.low > 0 ? formatINR(sector.low) : '\u2014'} />
                  <Pill
                    label="Prev Close"
                    value={sector.prev_close > 0 ? formatINR(sector.prev_close) : '\u2014'}
                  />
                  <Pill label="Advances" value={sector.advances} positive={true} />
                  <Pill label="Declines" value={sector.declines} positive={false} />
                  {sector.pe && <Pill label="P/E" value={sector.pe} />}
                  {sector.pb && <Pill label="P/B" value={sector.pb} />}
                  {sector.change_30d !== 0 && (
                    <Pill
                      label="30D"
                      value={`${sector.change_30d > 0 ? '+' : ''}${sector.change_30d.toFixed(1)}%`}
                      positive={sector.change_30d > 0}
                    />
                  )}
                  {sector.change_365d !== 0 && (
                    <Pill
                      label="1Y"
                      value={`${sector.change_365d > 0 ? '+' : ''}${sector.change_365d.toFixed(1)}%`}
                      positive={sector.change_365d > 0}
                    />
                  )}
                </div>

                {/* 52-week range */}
                {sector.year_high > 0 && sector.year_low > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] text-secondary uppercase tracking-wide mb-1 block">
                      52-Week Range
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-secondary font-mono">
                        {formatINR(sector.year_low)}
                      </span>
                      <div className="flex-1 h-1.5 rounded-xl bg-white/[0.06] relative">
                        <div
                          className="absolute h-3 w-3 rounded-full bg-indigo-500 border-2 border-zinc-900 top-1/2 -translate-y-1/2"
                          style={{
                            left: `${Math.min(
                              100,
                              Math.max(
                                0,
                                ((sector.ltp - sector.year_low) /
                                  (sector.year_high - sector.year_low)) *
                                  100
                              )
                            )}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-secondary font-mono">
                        {formatINR(sector.year_high)}
                      </span>
                    </div>
                  </div>
                )}

                {/* constituent stocks */}
                <div>
                  <span className="text-[10px] text-secondary uppercase tracking-wide mb-1.5 block">
                    Key Stocks ({sector.stocks_count})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(sector.all_stocks || []).map((sym) => (
                      <a
                        key={sym}
                        href={`https://www.tradingview.com/chart/?symbol=NSE:${sym}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-white/[0.06] text-xs font-medium text-primary no-underline hover:bg-indigo-500/10 hover:text-indigo-400 transition-all group"
                      >
                        {sym}
                        <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
};

// ═══════════════════════════════════════════════════════════════
// SECTOR CARD – Shows sector name + expandable stock list (for Stock Map tab)
// ═══════════════════════════════════════════════════════════════
const SectorCard = ({ sector, stocks, avgChange, trend, isExpanded, onToggle, searchQuery }) => {
  const gainers = stocks.filter((s) => s.change > 0).length;
  const losers = stocks.filter((s) => s.change < 0).length;
  const isPositive = avgChange >= 0;

  const bullishClr = '#22c55e';
  const bearishClr = '#ef4444';

  // Filter stocks by search query
  const filteredStocks = useMemo(() => {
    if (!searchQuery) return stocks;
    const q = searchQuery.toLowerCase();
    return stocks.filter(
      (s) => s.symbol?.toLowerCase().includes(q) || s.name?.toLowerCase().includes(q)
    );
  }, [stocks, searchQuery]);

  // If search is active and no stocks match, hide entire sector
  if (searchQuery && filteredStocks.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ overflow: 'hidden' }}
    >
      <Card
        className={`transition-all duration-200 ${
          isExpanded ? 'ring-1 ring-indigo-500/30' : ''
        }`}
      >
        {/* Sector Header - clickable to expand */}
        <button
          onClick={onToggle}
          className="w-full text-left p-4 flex items-center justify-between cursor-pointer bg-transparent border-none text-primary hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isPositive ? 'bg-emerald-500/15' : 'bg-red-500/15'
              }`}
            >
              {isPositive ? (
                <TrendingUp style={{ width: 20, height: 20, color: bullishClr }} />
              ) : (
                <TrendingDown style={{ width: 20, height: 20, color: bearishClr }} />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-primary truncate">{sector}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-secondary">{stocks.length} stocks</span>
                <span className="text-xs text-secondary">{'\u2022'}</span>
                <span className="text-xs" style={{ color: bullishClr }}>
                  {gainers} up
                </span>
                <span className="text-xs" style={{ color: bearishClr }}>
                  {losers} down
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-right">
              <p
                className="text-sm font-bold font-mono"
                style={{ color: isPositive ? bullishClr : bearishClr }}
              >
                {isPositive ? '+' : ''}
                {avgChange.toFixed(2)}%
              </p>
              <span
                className="text-[10px] font-medium"
                style={{
                  color:
                    trend === 'Bullish' ? `${bullishClr}b3` : `${bearishClr}b3`,
                }}
              >
                {trend}
              </span>
            </div>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-secondary" />
            ) : (
              <ChevronDown className="w-4 h-4 text-secondary" />
            )}
          </div>
        </button>

        {/* Expanded stock list */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="px-4 pb-4 border-t border-white/[0.08]">
                {/* Column headers */}
                <div className="grid grid-cols-[4fr_3fr_5fr] sm:grid-cols-[3fr_3fr_3fr_3fr] gap-2 py-2">
                  <span className="text-[10px] font-semibold text-secondary uppercase tracking-wide">
                    Symbol
                  </span>
                  <span className="text-[10px] font-semibold text-secondary uppercase tracking-wide text-right">
                    Price
                  </span>
                  <span className="text-[10px] font-semibold text-secondary uppercase tracking-wide text-right">
                    Change %
                  </span>
                  <span className="text-[10px] font-semibold text-secondary uppercase tracking-wide text-right hidden sm:block">
                    Volume
                  </span>
                </div>

                {/* Stock rows */}
                {filteredStocks.map((stock, i) => {
                  const isUp = stock.change > 0;
                  const isFlat = stock.change === 0;
                  return (
                    <motion.div
                      key={stock.symbol}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02 }}
                    >
                      <div
                        onClick={() =>
                          window.open(
                            `https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`,
                            '_blank'
                          )
                        }
                        className={`grid grid-cols-[4fr_3fr_5fr] sm:grid-cols-[3fr_3fr_3fr_3fr] gap-2 py-2 items-center cursor-pointer rounded-lg px-1 -mx-1 hover:bg-white/[0.04] transition-colors group ${
                          i > 0 ? 'border-t border-white/[0.05]' : ''
                        }`}
                      >
                        {/* Symbol */}
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-sm font-semibold text-primary truncate transition-colors group-hover:text-indigo-400">
                            {stock.symbol}
                          </p>
                          <ExternalLink className="w-3 h-3 text-secondary flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>

                        {/* Price */}
                        <p className="text-sm text-secondary text-right font-mono">
                          {stock.price > 0 ? formatINR(stock.price) : '\u2014'}
                        </p>

                        {/* Change % */}
                        <div className="flex items-center justify-end gap-0.5">
                          {isUp && (
                            <ArrowUpRight
                              style={{ width: 12, height: 12, color: bullishClr }}
                            />
                          )}
                          {!isUp && !isFlat && (
                            <ArrowDownRight
                              style={{ width: 12, height: 12, color: bearishClr }}
                            />
                          )}
                          <p
                            className="text-sm font-bold font-mono"
                            style={{
                              color: isFlat ? '#a1a1aa' : isUp ? bullishClr : bearishClr,
                            }}
                          >
                            {isUp ? '+' : ''}
                            {stock.change.toFixed(2)}%
                          </p>
                        </div>

                        {/* Volume */}
                        <span className="text-xs text-secondary text-right hidden sm:block font-mono">
                          {stock.volume > 0 ? `${stock.volume.toFixed(1)}M` : '\u2014'}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}

                {filteredStocks.length === 0 && (
                  <p className="text-sm text-secondary text-center py-4">
                    No stocks match your search
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
};

// ═══════════════════════════════════════════════════════════════
// TAB BUTTON
// ═══════════════════════════════════════════════════════════════
const TabButton = ({ active, icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border-none cursor-pointer transition-all ${
      active
        ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
        : 'bg-white/[0.06] text-secondary hover:bg-white/10 hover:text-primary'
    }`}
  >
    <Icon style={{ width: 16, height: 16 }} />
    {label}
  </button>
);

// ═══════════════════════════════════════════════════════════════
// MAIN MERGED PAGE
// ═══════════════════════════════════════════════════════════════
const Sectors = () => {
  const [tab, setTab] = useState('index'); // 'index' | 'stocks'

  // ── Index Performance state ──
  const [indexData, setIndexData] = useState(null);
  const [indexLoading, setIndexLoading] = useState(true);
  const [indexError, setIndexError] = useState(null);
  const [indexRefreshing, setIndexRefreshing] = useState(false);
  const [indexExpanded, setIndexExpanded] = useState(new Set());
  const [indexSort, setIndexSort] = useState('change');

  // ── Stock Map state ──
  const [stockData, setStockData] = useState({});
  const [stockLoading, setStockLoading] = useState(true);
  const [stockError, setStockError] = useState(null);
  const [stockRefreshing, setStockRefreshing] = useState(false);
  const [stockExpanded, setStockExpanded] = useState(new Set());
  const [stockSort, setStockSort] = useState('change');
  const [searchQuery, setSearchQuery] = useState('');

  // ── Fetch: Index Performance ──
  const fetchIndex = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIndexRefreshing(true);
    else setIndexLoading(true);
    setIndexError(null);
    try {
      const res = await fetchAPI('/fno/sectors/performance');
      if (res && res.sectors) setIndexData(res);
      else setIndexError('No sector data returned');
    } catch (err) {
      console.error('Sector perf error:', err);
      setIndexError('Failed to load sector data. Market may be closed.');
    } finally {
      setIndexLoading(false);
      setIndexRefreshing(false);
    }
  }, []);

  // ── Fetch: Stock Map ──
  const fetchStocks = useCallback(async (isRefresh = false) => {
    if (isRefresh) setStockRefreshing(true);
    else setStockLoading(true);
    setStockError(null);
    try {
      const data = await fetchAPI('/scanners/fno-by-sector');
      if (data && typeof data === 'object') setStockData(data);
      else setStockError('Invalid data format');
    } catch (err) {
      console.error('Sector fetch error:', err);
      setStockError('Failed to load sector data. Market may be closed.');
    } finally {
      setStockLoading(false);
      setStockRefreshing(false);
    }
  }, []);

  // Fetch both on mount
  useEffect(() => {
    fetchIndex();
    fetchStocks();
    const iv = setInterval(() => {
      if (!document.hidden) {
        fetchIndex(true);
        fetchStocks(true);
      }
    }, 120_000);
    return () => clearInterval(iv);
  }, [fetchIndex, fetchStocks]);

  // ── Index Performance derived ──
  const indexSectors = useMemo(() => {
    if (!indexData?.sectors) return [];
    const arr = [...indexData.sectors];
    if (indexSort === 'name') arr.sort((a, b) => a.name.localeCompare(b.name));
    return arr;
  }, [indexData, indexSort]);

  const maxAbsChange = useMemo(() => {
    if (!indexSectors.length) return 1;
    return Math.max(...indexSectors.map((s) => Math.abs(s.change_percent)), 0.01);
  }, [indexSectors]);

  const indexMood = indexData?.market_mood || {};

  const toggleIndex = (id) =>
    setIndexExpanded((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  // ── Stock Map derived ──
  const sortedStockSectors = useMemo(() => {
    const entries = Object.entries(stockData);
    switch (stockSort) {
      case 'change':
        return entries.sort((a, b) => (b[1].avg_change || 0) - (a[1].avg_change || 0));
      case 'name':
        return entries.sort((a, b) => a[0].localeCompare(b[0]));
      case 'stocks':
        return entries.sort(
          (a, b) => (b[1].stocks?.length || 0) - (a[1].stocks?.length || 0)
        );
      default:
        return entries;
    }
  }, [stockData, stockSort]);

  const stockSummary = useMemo(() => {
    const entries = Object.entries(stockData);
    const totalStocks = entries.reduce((acc, [, v]) => acc + (v.stocks?.length || 0), 0);
    const bullishSectors = entries.filter(([, v]) => (v.avg_change || 0) > 0).length;
    const bearishSectors = entries.filter(([, v]) => (v.avg_change || 0) < 0).length;
    const topSector = entries.sort(
      (a, b) => (b[1].avg_change || 0) - (a[1].avg_change || 0)
    )[0];
    return { totalStocks, bullishSectors, bearishSectors, topSector, totalSectors: entries.length };
  }, [stockData]);

  const toggleStock = (sector) => {
    setStockExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(sector)) next.delete(sector);
      else next.add(sector);
      return next;
    });
  };

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/sectors')} path="/sectors" />
      <PageHeader
        title="Sectors"
        subtitle="Sectoral index performance & F&O stocks by sector"
        icon={Layers}
      />

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 mb-5">
        <TabButton
          active={tab === 'index'}
          icon={BarChart3}
          label="Index Performance"
          onClick={() => setTab('index')}
        />
        <TabButton
          active={tab === 'stocks'}
          icon={Layers}
          label="Stock Map"
          onClick={() => setTab('stocks')}
        />
      </div>

      {/* ═══════════════════════════════════════════════════════════
          INDEX PERFORMANCE TAB
          ═══════════════════════════════════════════════════════════ */}
      {tab === 'index' && (
        <>
          {!indexLoading && indexData && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              <Card className="p-3">
                <span className="text-[10px] text-secondary uppercase tracking-wide">
                  Sectors
                </span>
                <h2 className="text-xl font-bold text-primary font-mono">
                  {indexData.total_sectors}
                </h2>
              </Card>
              <Card className="p-3">
                <span className="text-[10px] text-secondary uppercase tracking-wide">
                  Mood
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-sm font-bold text-emerald-500 font-mono">
                    {indexMood.bullish || 0}
                  </p>
                  <span className="text-xs text-secondary">/</span>
                  <p className="text-sm font-bold text-red-500 font-mono">
                    {indexMood.bearish || 0}
                  </p>
                  <span className="text-xs text-secondary">/</span>
                  <p className="text-sm font-bold text-secondary font-mono">
                    {indexMood.neutral || 0}
                  </p>
                </div>
              </Card>
              {indexSectors[0] && (
                <Card className="p-3">
                  <span className="text-[10px] text-secondary uppercase tracking-wide">
                    Top Sector
                  </span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <p className="text-sm font-bold text-primary truncate">
                      {indexSectors[0].name}
                    </p>
                    <span className="text-xs font-bold text-emerald-500 font-mono">
                      +{indexSectors[0].change_percent.toFixed(2)}%
                    </span>
                  </div>
                </Card>
              )}
              {indexSectors.length > 1 && (
                <Card className="p-3">
                  <span className="text-[10px] text-secondary uppercase tracking-wide">
                    Worst Sector
                  </span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <p className="text-sm font-bold text-primary truncate">
                      {indexSectors[indexSectors.length - 1].name}
                    </p>
                    <span className="text-xs font-bold text-red-500 font-mono">
                      {indexSectors[indexSectors.length - 1].change_percent.toFixed(2)}%
                    </span>
                  </div>
                </Card>
              )}
            </div>
          )}

          {!indexLoading && indexData && (
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1 bg-white/[0.06] rounded-lg p-0.5">
                {[
                  { key: 'change', label: 'By Change' },
                  { key: 'name', label: 'A-Z' },
                ].map((o) => (
                  <button
                    key={o.key}
                    onClick={() => setIndexSort(o.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer border-none transition-all ${
                      indexSort === o.key
                        ? 'bg-indigo-500 text-white'
                        : 'bg-transparent text-secondary hover:text-primary'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIndexExpanded(new Set(indexSectors.map((s) => s.id)))}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-none bg-white/[0.06] text-primary hover:bg-white/10 transition-colors"
                >
                  Expand All
                </button>
                <button
                  onClick={() => setIndexExpanded(new Set())}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-none bg-white/[0.06] text-primary hover:bg-white/10 transition-colors"
                >
                  Collapse All
                </button>
                <button
                  onClick={() => fetchIndex(true)}
                  disabled={indexRefreshing}
                  className="p-2 rounded-lg hover:bg-white/10 bg-white/[0.06] border-none cursor-pointer transition-colors"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-primary ${
                      indexRefreshing ? 'animate-spin' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {indexLoading && <SkeletonPage cards={11} cols={4} />}
          {indexError && !indexLoading && (
            <Card className="p-8 text-center">
              <Activity className="w-10 h-10 mx-auto mb-3 text-secondary" />
              <p className="text-secondary mb-3">{indexError}</p>
              <Button onClick={() => fetchIndex()}>Try Again</Button>
            </Card>
          )}
          {!indexLoading && !indexError && indexSectors.length > 0 && (
            <div className="flex flex-col gap-2">
              {indexSectors.map((s) => (
                <SectorRow
                  key={s.id}
                  sector={s}
                  maxAbsChange={maxAbsChange}
                  isExpanded={indexExpanded.has(s.id)}
                  onToggle={() => toggleIndex(s.id)}
                />
              ))}
            </div>
          )}
          {!indexLoading && !indexError && indexData && (
            <span className="text-xs text-secondary block text-center mt-6">
              Data from NSE sectoral indices {'\u2022'} Auto-refreshes every 2 minutes{' '}
              {'\u2022'} Click stock to view on TradingView
            </span>
          )}
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════
          STOCK MAP TAB
          ═══════════════════════════════════════════════════════════ */}
      {tab === 'stocks' && (
        <>
          {!stockLoading && Object.keys(stockData).length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              <Card className="p-3">
                <span className="text-xs text-secondary">Total Sectors</span>
                <h2 className="text-xl font-bold text-primary font-mono">
                  {stockSummary.totalSectors}
                </h2>
              </Card>
              <Card className="p-3">
                <span className="text-xs text-secondary">Stocks Tracked</span>
                <h2 className="text-xl font-bold text-primary font-mono">
                  {stockSummary.totalStocks}
                </h2>
              </Card>
              <Card className="p-3">
                <span className="text-xs text-secondary">Market Mood</span>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-emerald-500">
                    {stockSummary.bullishSectors} Bullish
                  </p>
                  <span className="text-secondary">/</span>
                  <p className="text-sm font-bold text-red-500">
                    {stockSummary.bearishSectors} Bearish
                  </p>
                </div>
              </Card>
              <Card className="p-3">
                <span className="text-xs text-secondary">Top Sector</span>
                {stockSummary.topSector && (
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-bold text-primary truncate">
                      {stockSummary.topSector[0]}
                    </p>
                    <span className="text-xs font-bold text-emerald-500 font-mono">
                      +{stockSummary.topSector[1].avg_change?.toFixed(2)}%
                    </span>
                  </div>
                )}
              </Card>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            {/* Search input */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary z-10" />
              <input
                type="text"
                placeholder="Search stock or sector..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-white/[0.06] rounded-lg p-0.5">
                <Filter className="w-3 h-3 text-secondary ml-2" />
                {[
                  { key: 'change', label: 'By Change' },
                  { key: 'name', label: 'A-Z' },
                  { key: 'stocks', label: 'By Size' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setStockSort(opt.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer border-none transition-all ${
                      stockSort === opt.key
                        ? 'bg-indigo-500 text-white'
                        : 'bg-transparent text-secondary hover:text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStockExpanded(new Set(Object.keys(stockData)))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-none bg-white/[0.06] text-primary hover:bg-white/10 transition-colors"
              >
                Expand All
              </button>
              <button
                onClick={() => setStockExpanded(new Set())}
                className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-none bg-white/[0.06] text-primary hover:bg-white/10 transition-colors"
              >
                Collapse All
              </button>
              <button
                onClick={() => fetchStocks(true)}
                disabled={stockRefreshing}
                className="p-2 rounded-lg hover:bg-white/10 bg-white/[0.06] border-none cursor-pointer transition-colors"
              >
                <RefreshCw
                  className={`w-4 h-4 text-primary ${
                    stockRefreshing ? 'animate-spin' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {stockLoading && <SkeletonPage cards={8} cols={4} />}
          {stockError && !stockLoading && (
            <Card className="p-8 text-center">
              <p className="text-secondary mb-3">{stockError}</p>
              <Button onClick={() => fetchStocks()}>Try Again</Button>
            </Card>
          )}
          {!stockLoading && !stockError && (
            <div className="flex flex-col gap-3">
              {sortedStockSectors.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-secondary">No sector data available</p>
                </Card>
              ) : (
                sortedStockSectors.map(([sectorName, data]) => (
                  <SectorCard
                    key={sectorName}
                    sector={sectorName}
                    stocks={data.stocks || []}
                    avgChange={data.avg_change || 0}
                    trend={data.trend || 'Neutral'}
                    isExpanded={stockExpanded.has(sectorName)}
                    onToggle={() => toggleStock(sectorName)}
                    searchQuery={searchQuery}
                  />
                ))
              )}
            </div>
          )}
          {!stockLoading && !stockError && sortedStockSectors.length > 0 && (
            <span className="text-xs text-secondary block text-center mt-6">
              Data from NSE F&O stocks list {'\u2022'} Click any stock to view chart on
              TradingView
            </span>
          )}
        </>
      )}
    </PageLayout>
  );
};

export default Sectors;
