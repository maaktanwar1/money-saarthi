// SectorPerformance – 11 NSE F&O Sectoral Index performance (TradeFinder-style)
import { useState, useEffect, useMemo, useCallback } from 'react';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Minus, RefreshCw, BarChart3,
  ArrowUpRight, ArrowDownRight, ChevronDown, ChevronUp,
  Activity, ExternalLink
} from 'lucide-react';
import { PageLayout, PageHeader } from '../components/PageLayout';
import { Card, Button } from '../components/ui';
import { SkeletonPage } from '../components/ui/Skeleton';
import { fetchAPI, formatINR } from '../lib/utils';

// ─── small stat pill ─────────────────────────────────────────
const Pill = ({ label, value, positive }) => (
  <div className="flex flex-col items-center px-3 py-1.5 rounded-lg bg-white/[0.04]">
    <span className="text-[10px] text-muted uppercase tracking-wider">
      {label}
    </span>
    <p className={`text-sm font-bold font-mono ${positive === true ? 'text-emerald-500' : positive === false ? 'text-red-500' : 'text-primary'}`}>
      {value}
    </p>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// SECTOR ROW – single sector bar
// ═══════════════════════════════════════════════════════════════
const SectorRow = ({ sector, maxAbsChange, isExpanded, onToggle }) => {
  const getStatusTextClass = (status) => {
    if (status === 'bullish') return 'text-emerald-500';
    if (status === 'bearish') return 'text-red-500';
    return 'text-muted';
  };

  const getStatusBgClass = (status) => {
    if (status === 'bullish') return 'bg-emerald-500/15';
    if (status === 'bearish') return 'bg-red-500/15';
    return 'bg-white/10';
  };

  const getBarColorClass = (status) => {
    if (status === 'bullish') return 'bg-emerald-500';
    if (status === 'bearish') return 'bg-red-500';
    return 'bg-zinc-400';
  };

  const statusTextClass = getStatusTextClass(sector.status);
  const pct = sector.change_percent;
  const barWidth = maxAbsChange > 0 ? Math.min(100, (Math.abs(pct) / maxAbsChange) * 100) : 0;
  const isPos = pct >= 0;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className={`overflow-hidden transition-all duration-200 ${isExpanded ? 'ring-1 ring-white/10' : ''}`}>
        {/* main clickable row */}
        <button
          onClick={onToggle}
          className="w-full text-left p-3 sm:p-4 flex items-center gap-3 cursor-pointer bg-transparent border-none text-primary hover:bg-white/[0.03] transition-colors"
        >
          {/* icon */}
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${getStatusBgClass(sector.status)}`}>
            {sector.status === 'bullish' ? (
              <TrendingUp className={`w-4 h-4 ${statusTextClass}`} />
            ) : sector.status === 'bearish' ? (
              <TrendingDown className={`w-4 h-4 ${statusTextClass}`} />
            ) : (
              <Minus className={`w-4 h-4 ${statusTextClass}`} />
            )}
          </div>

          {/* name + index + bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold truncate text-primary">
                {sector.name}
              </p>
              <span className="hidden sm:inline text-[10px] text-muted">
                {sector.index_name}
              </span>
            </div>
            {/* bar */}
            <div className="mt-1 h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className={`h-full rounded-full ${getBarColorClass(sector.status)} opacity-80 transition-all duration-500`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>

          {/* LTP + change */}
          <div className="text-right flex-shrink-0 min-w-[100px]">
            <p className="text-sm font-medium font-mono text-primary">
              {sector.ltp > 0 ? formatINR(sector.ltp) : '\u2014'}
            </p>
            <div className={`flex items-center justify-end gap-0.5 ${statusTextClass}`}>
              {isPos ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : pct < 0 ? (
                <ArrowDownRight className="w-3 h-3" />
              ) : null}
              <p className="text-sm font-bold font-mono">
                {isPos ? '+' : ''}{pct.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* chevron */}
          <div className="flex-shrink-0">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-muted" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted" />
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
                  <Pill label="Prev Close" value={sector.prev_close > 0 ? formatINR(sector.prev_close) : '\u2014'} />
                  <Pill label="Advances" value={sector.advances} positive={true} />
                  <Pill label="Declines" value={sector.declines} positive={false} />
                  {sector.pe && <Pill label="P/E" value={sector.pe} />}
                  {sector.pb && <Pill label="P/B" value={sector.pb} />}
                  {sector.change_30d !== 0 && (
                    <Pill label="30D" value={`${sector.change_30d > 0 ? '+' : ''}${sector.change_30d.toFixed(1)}%`} positive={sector.change_30d > 0} />
                  )}
                  {sector.change_365d !== 0 && (
                    <Pill label="1Y" value={`${sector.change_365d > 0 ? '+' : ''}${sector.change_365d.toFixed(1)}%`} positive={sector.change_365d > 0} />
                  )}
                </div>

                {/* 52-week range */}
                {sector.year_high > 0 && sector.year_low > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] text-muted uppercase tracking-wider block mb-1">
                      52-Week Range
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted font-mono">{formatINR(sector.year_low)}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] relative">
                        <div
                          className="absolute h-3 w-3 rounded-full bg-indigo-500 border-2 border-zinc-900 top-1/2 -translate-y-1/2"
                          style={{ left: `${Math.min(100, Math.max(0, ((sector.ltp - sector.year_low) / (sector.year_high - sector.year_low)) * 100))}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted font-mono">{formatINR(sector.year_high)}</span>
                    </div>
                  </div>
                )}

                {/* constituent stocks */}
                <div>
                  <span className="text-[10px] text-muted uppercase tracking-wider block mb-1.5">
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
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
const SectorPerformance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expanded, setExpanded] = useState(new Set());
  const [sortBy, setSortBy] = useState('change'); // change | name

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetchAPI('/fno/sectors/performance');
      if (res && res.sectors) setData(res);
      else setError('No sector data returned');
    } catch (err) {
      console.error('Sector perf error:', err);
      setError('Failed to load sector data. Market may be closed.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const iv = setInterval(() => { if (!document.hidden) fetchData(true); }, 120_000); // 2 min refresh
    return () => clearInterval(iv);
  }, [fetchData]);

  const toggle = (id) =>
    setExpanded((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const sectors = useMemo(() => {
    if (!data?.sectors) return [];
    const arr = [...data.sectors];
    if (sortBy === 'name') arr.sort((a, b) => a.name.localeCompare(b.name));
    // default already sorted by change from backend
    return arr;
  }, [data, sortBy]);

  const maxAbsChange = useMemo(() => {
    if (!sectors.length) return 1;
    return Math.max(...sectors.map((s) => Math.abs(s.change_percent)), 0.01);
  }, [sectors]);

  const mood = data?.market_mood || {};

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/sector-performance')} path="/sector-performance" />
      <PageHeader
        title="Sector Performance"
        description="11 NSE F&O sectoral indices \u2014 live index data"
        icon={BarChart3}
      />

      {/* Top summary cards */}
      {!loading && data && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Card className="p-3">
            <span className="text-[10px] text-muted uppercase tracking-wider block">
              Sectors
            </span>
            <h2 className="text-xl font-bold text-primary">{data.total_sectors}</h2>
          </Card>
          <Card className="p-3">
            <span className="text-[10px] text-muted uppercase tracking-wider block">
              Mood
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-bold text-emerald-500 font-mono">{mood.bullish || 0}</span>
              <span className="text-xs text-muted">/</span>
              <span className="text-sm font-bold text-red-500 font-mono">{mood.bearish || 0}</span>
              <span className="text-xs text-muted">/</span>
              <span className="text-sm font-bold text-muted font-mono">{mood.neutral || 0}</span>
            </div>
          </Card>
          {sectors[0] && (
            <Card className="p-3">
              <span className="text-[10px] text-muted uppercase tracking-wider block">
                Top Sector
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <p className="text-sm font-bold truncate text-primary">{sectors[0].name}</p>
                <span className="text-xs font-bold text-emerald-500 font-mono">
                  +{sectors[0].change_percent.toFixed(2)}%
                </span>
              </div>
            </Card>
          )}
          {sectors.length > 1 && (
            <Card className="p-3">
              <span className="text-[10px] text-muted uppercase tracking-wider block">
                Worst Sector
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <p className="text-sm font-bold truncate text-primary">{sectors[sectors.length - 1].name}</p>
                <span className="text-xs font-bold text-red-500 font-mono">
                  {sectors[sectors.length - 1].change_percent.toFixed(2)}%
                </span>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Controls */}
      {!loading && data && (
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-1 bg-white/[0.06] rounded-lg p-0.5">
            {[
              { key: 'change', label: 'By Change' },
              { key: 'name', label: 'A-Z' },
            ].map((o) => (
              <button
                key={o.key}
                onClick={() => setSortBy(o.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer border-none transition-all ${
                  sortBy === o.key
                    ? 'bg-indigo-500 text-white'
                    : 'bg-transparent text-muted hover:text-primary'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setExpanded(new Set(sectors.map((s) => s.id)))}
              className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-none bg-white/[0.06] text-primary hover:bg-white/10 transition-colors"
            >
              Expand All
            </button>
            <button
              onClick={() => setExpanded(new Set())}
              className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-none bg-white/[0.06] text-primary hover:bg-white/10 transition-colors"
            >
              Collapse All
            </button>
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="p-2 rounded-lg hover:bg-white/10 bg-white/[0.06] border-none cursor-pointer transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 text-primary ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && <SkeletonPage cards={11} cols={4} />}

      {/* Error */}
      {error && !loading && (
        <Card className="p-8 text-center">
          <Activity className="w-10 h-10 mx-auto mb-3 text-muted" />
          <p className="text-sm text-muted mb-3">{error}</p>
          <Button onClick={() => fetchData()}>
            Try Again
          </Button>
        </Card>
      )}

      {/* Sector rows */}
      {!loading && !error && sectors.length > 0 && (
        <div className="flex flex-col gap-2">
          {sectors.map((s) => (
            <SectorRow
              key={s.id}
              sector={s}
              maxAbsChange={maxAbsChange}
              isExpanded={expanded.has(s.id)}
              onToggle={() => toggle(s.id)}
            />
          ))}
        </div>
      )}

      {/* Footer */}
      {!loading && !error && data && (
        <span className="text-xs text-muted block text-center mt-6">
          Data from NSE sectoral indices {'\u2022'} Auto-refreshes every 2 minutes {'\u2022'} Click stock to view on TradingView
        </span>
      )}
    </PageLayout>
  );
};

export default SectorPerformance;
