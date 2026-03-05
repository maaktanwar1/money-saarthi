import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../components/ui';
import { fetchAPI, isMarketHours } from '../lib/utils';
import { CHART_COLORS } from '../lib/chartTheme';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';

// ═══════════════════════════════════════════════════════════════════════════════
// TRADE FINDER — Full Advanced Page
// 5 Tabs: Strategy Finder | OI Sentiment | Option Clock | OI Blocks | Swing Spectrum
// ═══════════════════════════════════════════════════════════════════════════════

const TABS = [
  { id: 'strategy',  label: 'Strategy Finder',  desc: 'OI-backed trade suggestions' },
  { id: 'sentiment', label: 'OI Sentiment',      desc: 'PCR, \u0394OI, Support/Resistance' },
  { id: 'clock',     label: 'Option Clock',      desc: 'Time-slice OI targets' },
  { id: 'blocks',    label: 'OI Blocks',         desc: 'Candle-wise momentum' },
  { id: 'swing',     label: 'Swing Spectrum',    desc: 'Breakout & NR7 scanners' },
];

const ChartTooltipStyle = {
  backgroundColor: CHART_COLORS.bg, border: `1px solid ${CHART_COLORS.grid}`, borderRadius: '8px',
  color: CHART_COLORS.text, fontSize: '12px',
};

/** Map color name to hex value */
const getColor = (color) => ({
  primary: '#6366f1',
  green: '#22c55e',
  red: '#ef4444',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  yellow: '#f59e0b',
  gray: '#71717a',
}[color] || '#6366f1');

// ─── Small reusable cards ───────────────────────────────────────────────────
const StatCard = ({ label, value, color = 'primary', icon }) => {
  const c = getColor(color);
  return (
    <div
      className="p-3 rounded-lg border"
      style={{ backgroundColor: `${c}1a`, borderColor: `${c}33` }}
    >
      <span className="text-xs text-zinc-400">{icon} {label}</span>
      <p className="text-sm font-bold mt-0.5" style={{ color: c }}>{value}</p>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
export default function TradeFinder() {
  const [activeTab, setActiveTab] = useState('strategy');
  const [selectedIndex, setSelectedIndex] = useState('NIFTY');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const refreshTimerRef = useRef(null);

  // ── Inputs ──
  const [riskAppetite, setRiskAppetite] = useState('moderate');
  const [marketOutlook, setMarketOutlook] = useState('neutral');

  // ── Data from backend ──
  const [analysis, setAnalysis] = useState(null);
  const [sentiment, setSentiment] = useState(null);
  const [clockData, setClockData] = useState(null);
  const [blocksData, setBlocksData] = useState(null);
  const [swingData, setSwingData] = useState(null);
  const [spotPrice, setSpotPrice] = useState(0);
  const [spotChange, setSpotChange] = useState(0);

  // ════════════════════════════════════════════════════════════════════════
  // DATA FETCHING
  // ════════════════════════════════════════════════════════════════════════
  const fetchData = useCallback(async (index) => {
    const symbol = index || selectedIndex;
    setLoading(true);
    setError(null);
    try {
      const [analyzeRes, sentimentRes, clockRes, blocksRes, swingRes, tickerRes] = await Promise.allSettled([
        fetchAPI(`/tradefinder/analyze/${symbol}?outlook=${marketOutlook}&risk=${riskAppetite}`),
        fetchAPI(`/tradefinder/oi-sentiment/${symbol}`),
        fetchAPI(`/tradefinder/option-clock/${symbol}`),
        fetchAPI(`/tradefinder/oi-blocks/${symbol}`),
        fetchAPI(`/tradefinder/swing-scan/${symbol}`),
        fetchAPI('/ticker-data'),
      ]);

      if (analyzeRes.status === 'fulfilled' && analyzeRes.value) {
        setAnalysis(analyzeRes.value);
        if (analyzeRes.value.spot > 0) setSpotPrice(analyzeRes.value.spot);
      }
      if (sentimentRes.status === 'fulfilled') setSentiment(sentimentRes.value);
      if (clockRes.status === 'fulfilled') setClockData(clockRes.value);
      if (blocksRes.status === 'fulfilled') setBlocksData(blocksRes.value);
      if (swingRes.status === 'fulfilled') setSwingData(swingRes.value);

      if (tickerRes.status === 'fulfilled' && Array.isArray(tickerRes.value)) {
        const t = tickerRes.value.find(x => x.symbol === symbol) || tickerRes.value.find(x => x.symbol === 'NIFTY');
        if (t) setSpotChange(t.change || 0);
      }

      setLastUpdated(new Date());
    } catch (err) {
      console.error('TradeFinder fetch error:', err);
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [selectedIndex, marketOutlook, riskAppetite]);

  useEffect(() => { fetchData(); return () => { if (refreshTimerRef.current) clearInterval(refreshTimerRef.current); }; }, [selectedIndex]); // eslint-disable-line
  useEffect(() => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    if (autoRefresh) {
      refreshTimerRef.current = setInterval(() => { if (!document.hidden && isMarketHours()) fetchData(); }, 30000);
    }
    return () => { if (refreshTimerRef.current) clearInterval(refreshTimerRef.current); };
  }, [autoRefresh, fetchData]);

  // Re-fetch strategies when outlook/risk changes
  useEffect(() => {
    if (spotPrice > 0) {
      fetchAPI(`/tradefinder/analyze/${selectedIndex}?outlook=${marketOutlook}&risk=${riskAppetite}`)
        .then(r => { if (r) setAnalysis(r); })
        .catch(() => {});
    }
  }, [marketOutlook, riskAppetite]); // eslint-disable-line

  // Derived
  const strategies = analysis?.strategies || [];
  const pcr = analysis?.pcr || {};
  const sr = analysis?.support_resistance || {};

  // OI change chart data
  const oiChangeChart = useMemo(() => {
    if (!sentiment?.oi_changes_top10) return [];
    return sentiment.oi_changes_top10.map(r => ({
      strike: r.strike,
      'Call OI Chg': Math.round((r.call_oi_change || 0) / 1000),
      'Put OI Chg': Math.round((r.put_oi_change || 0) / 1000),
    }));
  }, [sentiment]);

  // OI Blocks chart data
  const blocksChart = useMemo(() => {
    if (!blocksData?.blocks) return [];
    return blocksData.blocks.map(b => ({
      time: b.time,
      change: Math.round(b.price_change * 100) / 100,
      type: b.type,
    }));
  }, [blocksData]);

  // ════════════════════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════════════════════
  return (
    <PageLayout>
      <SEO {...getSeoConfig('/trade-finder')} path="/trade-finder" />
      <PageHeader
        title="Trade Finder Pro"
        subtitle="OI Sentiment \u2022 Strategy Suggestions \u2022 Option Clock \u2022 OI Blocks \u2022 Swing Scanners"
      />

      {/* ── Status Bar ── */}
      <div className="flex flex-wrap items-center gap-3 px-4 mb-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${isMarketHours() ? 'bg-green-500 animate-pulse' : 'bg-zinc-500'}`}
          />
          <span className="text-xs text-zinc-400">
            {isMarketHours() ? 'Market Open' : 'Market Closed'}
          </span>
        </div>

        {spotPrice > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-indigo-500">{selectedIndex}</span>
            <span className="text-sm font-bold text-zinc-100 font-mono">
              {spotPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
            <span className={`text-xs font-medium ${spotChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {spotChange >= 0 ? '\u25B2' : '\u25BC'} {Math.abs(spotChange).toFixed(2)}%
            </span>
          </div>
        )}

        {lastUpdated && (
          <span className="text-xs text-zinc-400">
            Updated: {lastUpdated.toLocaleTimeString()}
          </span>
        )}

        <div className="flex items-center gap-2 ml-auto">
          {['NIFTY', 'BANKNIFTY', 'FINNIFTY'].map(idx => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                selectedIndex === idx
                  ? 'bg-indigo-500 text-white'
                  : 'bg-zinc-800 border border-white/[0.06] text-zinc-400 hover:border-indigo-500/50'
              }`}
            >
              {idx}
            </button>
          ))}

          <button
            type="button"
            onClick={() => fetchData()}
            disabled={loading}
            className="px-3 py-1 rounded-lg text-xs bg-indigo-500/20 text-indigo-400 transition-all hover:bg-indigo-500/30 disabled:opacity-50 disabled:cursor-default cursor-pointer"
          >
            {loading ? '\u23F3' : '\uD83D\uDD04'} Refresh
          </button>

          <button
            type="button"
            onClick={() => setAutoRefresh(p => !p)}
            className={`px-3 py-1 rounded-lg text-xs transition-all cursor-pointer ${
              autoRefresh
                ? 'bg-green-500/20 text-green-400'
                : 'bg-zinc-800 border border-white/[0.06] text-zinc-400'
            }`}
          >
            {autoRefresh ? '\uD83D\uDFE2 Auto' : '\u26AA Manual'}
          </button>
        </div>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="mx-4 mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          \u274C {error}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-1 px-4 mb-4 overflow-x-auto pb-1">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-zinc-800 border border-white/[0.06] text-zinc-400 hover:border-indigo-500/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Section>
        <AnimatePresence mode="wait">

          {/* ═══════ TAB 1: STRATEGY FINDER ═══════ */}
          {activeTab === 'strategy' && (
            <motion.div key="strategy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="flex flex-col gap-6">
                {/* Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Market Outlook */}
                  <Card>
                    <CardContent className="p-4">
                      <label className="text-sm text-zinc-400 block mb-2">Market Outlook</label>
                      <div className="flex gap-2">
                        {[
                          { id: 'bullish', label: '\uD83D\uDFE2 Bullish', color: 'green' },
                          { id: 'neutral', label: '\u2696\uFE0F Neutral', color: 'blue' },
                          { id: 'bearish', label: '\uD83D\uDD34 Bearish', color: 'red' },
                        ].map(o => {
                          const c = getColor(o.color);
                          return (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => setMarketOutlook(o.id)}
                              className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                                marketOutlook === o.id
                                  ? 'border-2'
                                  : 'bg-zinc-800 border border-white/[0.06] text-zinc-400'
                              }`}
                              style={marketOutlook === o.id ? { backgroundColor: `${c}33`, borderColor: c, color: c } : undefined}
                            >
                              {o.label}
                            </button>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Risk Appetite */}
                  <Card>
                    <CardContent className="p-4">
                      <label className="text-sm text-zinc-400 block mb-2">Risk Appetite</label>
                      <div className="flex gap-2">
                        {[
                          { id: 'conservative', label: '\uD83D\uDEE1\uFE0F Safe' },
                          { id: 'moderate', label: '\u2696\uFE0F Moderate' },
                          { id: 'aggressive', label: '\uD83D\uDD25 Aggressive' },
                        ].map(r => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setRiskAppetite(r.id)}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              riskAppetite === r.id
                                ? 'bg-indigo-500 text-white'
                                : 'bg-zinc-800 border border-white/[0.06] text-zinc-400'
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Spot Price */}
                  <Card>
                    <CardContent className="p-4">
                      <label className="text-sm text-zinc-400 block mb-2">{selectedIndex} Spot</label>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 rounded-lg bg-[#09090b] border border-white/[0.06] px-3 py-2.5 text-sm font-bold text-indigo-500 font-mono">
                          {spotPrice > 0
                            ? spotPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })
                            : 'Loading...'}
                        </div>
                        <Badge className={spotChange >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                          {spotChange >= 0 ? '\u25B2' : '\u25BC'}{' '}
                          {Math.abs(spotChange).toFixed(2)}%
                        </Badge>
                      </div>
                      <span className="text-xs text-zinc-400 mt-1 block">
                        Support: {sr.support || '\u2014'} | Resistance: {sr.resistance || '\u2014'} | PCR: {pcr.pcr_oi || '\u2014'}
                      </span>
                    </CardContent>
                  </Card>
                </div>

                {/* OI Interpretation Banner */}
                {analysis?.oi_interpretation && (() => {
                  const sig = analysis.oi_interpretation.signal;
                  const bc = sig === 'Bullish' ? '#22c55e' : sig === 'Bearish' ? '#ef4444' : '#3b82f6';
                  return (
                    <div
                      className="p-3 rounded-lg border text-sm flex items-center gap-3"
                      style={{ backgroundColor: `${bc}1a`, borderColor: `${bc}4d`, color: bc }}
                    >
                      <span className="text-xl">{analysis.oi_interpretation.icon}</span>
                      <div>
                        <span className="font-bold">{analysis.oi_interpretation.label}</span>
                        <span className="text-xs ml-2 opacity-80">{analysis.oi_interpretation.explanation}</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Strategy cards */}
                <div className="flex flex-col gap-4">
                  {strategies.length === 0 && !loading && (
                    <Card className="text-center">
                      <CardContent className="py-8">
                        <p className="text-4xl mb-3">\uD83D\uDD0D</p>
                        <p className="text-zinc-400">
                          {spotPrice === 0
                            ? 'Loading market data...'
                            : 'Adjust outlook & risk to see strategies'}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {strategies.map((trade, idx) => (
                    <motion.div
                      key={trade.name + idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08 }}
                    >
                      <Card className="transition-all hover:ring-1 hover:ring-indigo-500/30">
                        <CardContent className="p-5">
                          {/* Header */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-lg font-bold text-indigo-500 font-mono">
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-bold text-lg text-zinc-100">{trade.name}</p>
                                <span className="text-xs text-zinc-400">{trade.timeframe} \u2022 {trade.risk} risk</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-1">
                                <div className="w-24 h-2 rounded bg-zinc-800 border border-white/[0.06] overflow-hidden">
                                  <div
                                    className={`h-full rounded ${
                                      trade.confidence >= 70 ? 'bg-green-500'
                                      : trade.confidence >= 50 ? 'bg-amber-500'
                                      : 'bg-red-500'
                                    }`}
                                    style={{ width: `${trade.confidence}%` }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-zinc-100 font-mono">{trade.confidence}%</span>
                              </div>
                              <span className="text-xs text-zinc-400">Confidence</span>
                            </div>
                          </div>

                          {/* Legs */}
                          <div className="flex flex-col gap-2 mb-4">
                            {trade.legs?.map((leg, li) => (
                              <div
                                key={li}
                                className={`flex items-center gap-3 p-2.5 rounded-lg border ${
                                  leg.type === 'Buy'
                                    ? 'bg-green-500/10 border-green-500/20'
                                    : 'bg-red-500/10 border-red-500/20'
                                }`}
                              >
                                <Badge className={leg.type === 'Buy' ? 'bg-green-500/30 text-green-400' : 'bg-red-500/30 text-red-400'}>
                                  {leg.type}
                                </Badge>
                                <span className={`font-bold ${leg.option === 'CE' ? 'text-green-400' : 'text-red-400'}`}>
                                  {leg.strike} {leg.option}
                                </span>
                                <span className="text-xs text-zinc-400 ml-auto">{leg.action}</span>
                              </div>
                            ))}
                          </div>

                          {/* Stats grid */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            <div className="p-2 rounded bg-green-500/10 border border-green-500/20">
                              <span className="text-xs text-zinc-400">Max Profit</span>
                              <span className="text-xs font-bold text-green-400 block">{trade.maxProfit}</span>
                            </div>
                            <div className="p-2 rounded bg-red-500/10 border border-red-500/20">
                              <span className="text-xs text-zinc-400">Max Loss</span>
                              <span className="text-xs font-bold text-red-400 block">{trade.maxLoss}</span>
                            </div>
                            <div className="p-2 rounded bg-blue-500/10 border border-blue-500/20">
                              <span className="text-xs text-zinc-400">Win Rate</span>
                              <span className="text-xs font-bold text-blue-400 block">{trade.winRate}</span>
                            </div>
                            <div className="p-2 rounded bg-purple-500/10 border border-purple-500/20">
                              <span className="text-xs text-zinc-400">Risk</span>
                              <span className="text-xs font-bold text-purple-400 block">{trade.risk}</span>
                            </div>
                          </div>

                          {/* Tags */}
                          {trade.tags?.length > 0 && (
                            <div className="flex gap-1 mb-2 flex-wrap">
                              {trade.tags.map(t => (
                                <Badge key={t} className="bg-indigo-500/10 text-indigo-500 text-[10px]">
                                  {t}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {/* Reasoning */}
                          <div className="p-2.5 rounded-lg bg-zinc-800 border border-white/[0.06] text-xs text-zinc-400">
                            <span className="text-indigo-500 font-semibold">
                              \uD83D\uDCCA Reasoning:
                            </span>{' '}
                            {trade.reasoning}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Disclaimer */}
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
                  \u26A0\uFE0F Strategies are based on live OI data. NOT financial advice. Use proper risk management.
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════ TAB 2: OI SENTIMENT ═══════ */}
          {activeTab === 'sentiment' && (
            <motion.div key="sentiment" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard label="PCR (OI)" value={sentiment?.pcr?.pcr_oi ?? '\u2014'} color="blue" icon="\uD83D\uDCCA" />
                  <StatCard label="PCR (Volume)" value={sentiment?.pcr?.pcr_vol ?? '\u2014'} color="purple" icon="\uD83D\uDCC8" />
                  <StatCard
                    label="Sentiment"
                    value={sentiment?.pcr?.sentiment ?? '\u2014'}
                    color={
                      sentiment?.pcr?.sentiment?.includes('Bullish') ? 'green'
                      : sentiment?.pcr?.sentiment?.includes('Bearish') ? 'red'
                      : 'blue'
                    }
                    icon="\uD83C\uDFAF"
                  />
                  <StatCard
                    label="Interpretation"
                    value={sentiment?.interpretation?.label ?? '\u2014'}
                    color={
                      sentiment?.interpretation?.signal === 'Bullish' ? 'green'
                      : sentiment?.interpretation?.signal === 'Bearish' ? 'red'
                      : 'yellow'
                    }
                    icon={sentiment?.interpretation?.icon ?? '\u26AA'}
                  />
                </div>

                {/* Support / Resistance */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">OI-Based Support &amp; Resistance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Support */}
                      <div>
                        <span className="text-xs text-zinc-400 mb-2 block">\uD83D\uDFE2 Top 3 Support (Max Put OI)</span>
                        {sentiment?.support_resistance?.top3_support?.map((s, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-2 mb-1 rounded bg-green-500/10 border border-green-500/20 text-sm"
                          >
                            <span className="font-bold text-green-400">{s.strike}</span>
                            <span className="text-xs text-zinc-400">OI: {(s.put_oi / 100000).toFixed(1)}L</span>
                            <span className={`text-xs ${s.put_oi_chg >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              \u0394 {(s.put_oi_chg / 1000).toFixed(0)}K
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Resistance */}
                      <div>
                        <span className="text-xs text-zinc-400 mb-2 block">\uD83D\uDD34 Top 3 Resistance (Max Call OI)</span>
                        {sentiment?.support_resistance?.top3_resistance?.map((s, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center p-2 mb-1 rounded bg-red-500/10 border border-red-500/20 text-sm"
                          >
                            <span className="font-bold text-red-400">{s.strike}</span>
                            <span className="text-xs text-zinc-400">OI: {(s.call_oi / 100000).toFixed(1)}L</span>
                            <span className={`text-xs ${s.call_oi_chg >= 0 ? 'text-red-400' : 'text-green-400'}`}>
                              \u0394 {(s.call_oi_chg / 1000).toFixed(0)}K
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* OI Change Chart */}
                {oiChangeChart.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Top OI Changes by Strike (in '000s)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="min-h-[288px]">
                        <ResponsiveContainer width="100%" height={288} minWidth={0} minHeight={0}>
                          <BarChart data={oiChangeChart} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                            <XAxis dataKey="strike" tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
                            <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
                            <Tooltip contentStyle={ChartTooltipStyle} />
                            <Bar dataKey="Call OI Chg" fill="#ef4444" radius={[3, 3, 0, 0]} />
                            <Bar dataKey="Put OI Chg" fill="#22c55e" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* OI Interpretation Matrix */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">\uD83D\uDCD8 OI + Price Interpretation Matrix</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {[
                        { label: 'Price \u2191 + Call OI \u2191', signal: '\uD83D\uDFE2 Long Build-Up', color: 'green' },
                        { label: 'Price \u2191 + Put OI \u2193', signal: '\uD83D\uDFE2 Short Covering', color: 'green' },
                        { label: 'Price \u2193 + Put OI \u2191', signal: '\uD83D\uDD34 Short Build-Up', color: 'red' },
                        { label: 'Price \u2193 + Call OI \u2193', signal: '\uD83D\uDD34 Long Unwinding', color: 'red' },
                        { label: 'PCR < 0.7', signal: '\u26A0\uFE0F Call Heavy (Bearish)', color: 'yellow' },
                        { label: 'PCR > 1.3', signal: '\uD83D\uDFE2 Put Heavy (Bullish)', color: 'green' },
                      ].map((item, i) => {
                        const c = getColor(item.color);
                        return (
                          <div
                            key={i}
                            className="p-2.5 rounded-lg border"
                            style={{ backgroundColor: `${c}1a`, borderColor: `${c}33` }}
                          >
                            <span className="text-xs text-zinc-400">{item.label}</span>
                            <span className="text-xs font-bold mt-0.5 block" style={{ color: c }}>{item.signal}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* ═══════ TAB 3: OPTION CLOCK ═══════ */}
          {activeTab === 'clock' && (
            <motion.div key="clock" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <StatCard label="Intraday Support" value={clockData?.targets?.intraday_support || '\u2014'} color="green" icon="\uD83D\uDEE1\uFE0F" />
                  <StatCard label="Intraday Resistance" value={clockData?.targets?.intraday_resistance || '\u2014'} color="red" icon="\uD83E\uDDF1" />
                  <StatCard
                    label="Max Put OI"
                    value={clockData?.targets?.max_put_oi ? `${(clockData.targets.max_put_oi / 100000).toFixed(1)}L` : '\u2014'}
                    color="green"
                    icon="\uD83D\uDCCA"
                  />
                  <StatCard
                    label="Max Call OI"
                    value={clockData?.targets?.max_call_oi ? `${(clockData.targets.max_call_oi / 100000).toFixed(1)}L` : '\u2014'}
                    color="red"
                    icon="\uD83D\uDCCA"
                  />
                </div>

                {clockData?.targets?.resistance_shifted && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
                    \u26A0\uFE0F Resistance shifted from {clockData.targets.first_resistance} \u2192{' '}
                    {clockData.targets.intraday_resistance} during the day
                  </div>
                )}
                {clockData?.targets?.support_shifted && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
                    \u26A0\uFE0F Support shifted from {clockData.targets.first_support} \u2192{' '}
                    {clockData.targets.intraday_support} during the day
                  </div>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">
                      \uD83D\uDD50 OI Snapshots Timeline ({clockData?.snapshots_count || 0} stored)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {clockData?.snapshots?.length > 0 ? (
                      <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
                        {[...clockData.snapshots].reverse().map((snap, i) => {
                          const maxCe = snap.strikes?.reduce((a, b) => (b.ce_oi > a.ce_oi ? b : a), { ce_oi: 0 });
                          const maxPe = snap.strikes?.reduce((a, b) => (b.pe_oi > a.pe_oi ? b : a), { pe_oi: 0 });
                          return (
                            <div
                              key={i}
                              className="flex items-center gap-4 p-3 rounded-lg bg-zinc-800 border border-white/[0.06] text-sm"
                            >
                              <span className="font-mono font-bold text-indigo-500 min-w-[56px]">{snap.time}</span>
                              <span className="text-zinc-400">Spot: {snap.spot?.toLocaleString('en-IN')}</span>
                              <span className="text-xs text-green-400">\uD83D\uDEE1\uFE0F {maxPe?.strike || '\u2014'}</span>
                              <span className="text-xs text-red-400">\uD83E\uDDF1 {maxCe?.strike || '\u2014'}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-3xl mb-2">\uD83D\uDD50</p>
                        <p className="text-sm text-zinc-400">No snapshots yet. Data builds as you refresh during market hours.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">\uD83D\uDCD8 How Option Clock Works</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-zinc-400">{'\u2022'} Every refresh stores a time-slice snapshot of strike-wise CE &amp; PE OI</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-indigo-500">Intraday Support</strong> = strike with maximum Put OI at that time</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-indigo-500">Intraday Resistance</strong> = strike with maximum Call OI at that time</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} If max OI strike <strong className="text-amber-400">shifts</strong> during the day \u2192 level broke, new target formed</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} Price approaching MaxCallStrike from below \u2192 intraday resistance/target</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} Price approaching MaxPutStrike from above \u2192 intraday support/target</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* ═══════ TAB 4: OI BLOCKS ═══════ */}
          {activeTab === 'blocks' && (
            <motion.div key="blocks" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="flex flex-col gap-6">
                {blocksData?.momentum && (() => {
                  const mom = blocksData.momentum.momentum;
                  const momColor = mom === 'bullish' ? '#22c55e' : mom === 'bearish' ? '#ef4444' : '#71717a';
                  return (
                    <div
                      className="p-4 rounded-lg border text-sm flex items-center gap-4"
                      style={{ backgroundColor: `${momColor}1a`, borderColor: `${momColor}4d` }}
                    >
                      <span className="text-2xl">
                        {mom === 'bullish' ? '\uD83D\uDFE2' : mom === 'bearish' ? '\uD83D\uDD34' : '\u26AA'}
                      </span>
                      <div>
                        <p className="font-bold text-zinc-100">{blocksData.momentum.signal}</p>
                        <span className="text-xs text-zinc-400 mt-0.5">
                          Bullish: {blocksData.momentum.total_bullish} | Bearish: {blocksData.momentum.total_bearish} | Neutral: {blocksData.momentum.total_neutral}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {blocksChart.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Candle-wise Price Change (OI Block coloring)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="min-h-[320px]">
                        <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={0}>
                          <BarChart data={blocksChart} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                            <XAxis dataKey="time" tick={{ fill: CHART_COLORS.axis, fontSize: 9 }} interval="preserveStartEnd" />
                            <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
                            <Tooltip contentStyle={ChartTooltipStyle} />
                            <ReferenceLine y={0} stroke={CHART_COLORS.axis} />
                            <Bar dataKey="change" radius={[2, 2, 0, 0]}>
                              {blocksChart.map((entry, i) => (
                                <Cell
                                  key={i}
                                  fill={
                                    entry.type === 'bullish' ? CHART_COLORS.bullish
                                    : entry.type === 'bearish' ? CHART_COLORS.bearish
                                    : CHART_COLORS.axis
                                  }
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Recent OI Blocks ({blocksData?.blocks?.length || 0} candles)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-1 max-h-72 overflow-y-auto">
                      {blocksData?.blocks
                        ?.slice(-20)
                        .reverse()
                        .map((b, i) => (
                          <div
                            key={i}
                            className={`flex items-center gap-3 p-2 rounded text-xs ${
                              b.type === 'bullish' ? 'bg-green-500/10'
                              : b.type === 'bearish' ? 'bg-red-500/10'
                              : 'bg-zinc-500/5'
                            }`}
                          >
                            <span className="font-mono min-w-[48px]">{b.time}</span>
                            <span className={`font-bold min-w-[80px] ${
                              b.type === 'bullish' ? 'text-green-400'
                              : b.type === 'bearish' ? 'text-red-400'
                              : 'text-zinc-400'
                            }`}>
                              {b.type === 'bullish' ? '\uD83D\uDFE2' : b.type === 'bearish' ? '\uD83D\uDD34' : '\u26AA'}{' '}
                              {b.type}
                            </span>
                            <span className="text-zinc-400">\u0394 Price: {b.price_change > 0 ? '+' : ''}{b.price_change}</span>
                            <span className="text-zinc-400 ml-auto">CE: {b.ce_oi_change > 0 ? '+' : ''}{b.ce_oi_change}</span>
                            <span className="text-zinc-400">PE: {b.pe_oi_change > 0 ? '+' : ''}{b.pe_oi_change}</span>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">\uD83D\uDCD8 OI Block Logic (Apex-style)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-green-400">Bullish Block</strong>: Price \u2191 AND (Call OI \u2191 OR Put OI \u2193)</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-red-400">Bearish Block</strong>: Price \u2193 AND (Put OI \u2191 OR Call OI \u2193)</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} 3+ consecutive same-direction blocks \u2192 <strong className="text-indigo-500">Momentum Signal</strong></span>
                      <span className="text-xs text-zinc-400">{'\u2022'} 3\u20134 bullish blocks + price above VWAP \u2192 Call buy or Put sell setup</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} 3\u20134 bearish blocks + price below VWAP \u2192 Put buy or Call sell setup</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* ═══════ TAB 5: SWING SPECTRUM ═══════ */}
          {activeTab === 'swing' && (
            <motion.div key="swing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="flex flex-col gap-6">
                {swingData?.scanners &&
                  Object.entries(swingData.scanners).map(([key, scan]) => {
                    const isActive = scan.breakout || scan.is_nr7 || scan.reversal;
                    const color = isActive
                      ? scan.breakout === 'bullish' || scan.reversal === 'bullish' ? 'green'
                      : scan.breakout === 'bearish' || scan.reversal === 'bearish' ? 'red'
                      : 'yellow'
                      : 'gray';
                    const labels = {
                      breakout_10d: '10-Day Breakout',
                      breakout_50d: '50-Day Breakout',
                      channel_breakout: 'Channel Breakout (20D)',
                      nr7: 'NR7 (Narrow Range 7)',
                      reversal_radar: 'Reversal Radar',
                    };
                    const tc = getColor(color);
                    return (
                      <Card
                        key={key}
                        className={isActive ? 'ring-1' : ''}
                        style={isActive ? { '--tw-ring-color': `${tc}66` } : undefined}
                      >
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-3 h-3 rounded-full ${isActive ? 'animate-pulse' : ''}`}
                                style={{ backgroundColor: isActive ? tc : '#52525b' }}
                              />
                              <p className="font-bold text-sm text-zinc-100">{labels[key] || key}</p>
                            </div>
                            <Badge style={{ backgroundColor: `${tc}33`, color: tc }}>
                              {isActive ? scan.signal || 'Active' : 'Inactive'}
                            </Badge>
                          </div>

                          <span className="text-xs text-zinc-400 mb-3 block">
                            {scan.description || 'No signal detected'}
                          </span>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {scan.close != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Close</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">
                                  {typeof scan.close === 'number' ? scan.close.toLocaleString('en-IN') : scan.close}
                                </span>
                              </div>
                            )}
                            {scan.prev_high != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">{scan.n}D High</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">{scan.prev_high?.toLocaleString('en-IN')}</span>
                              </div>
                            )}
                            {scan.prev_low != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">{scan.n}D Low</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">{scan.prev_low?.toLocaleString('en-IN')}</span>
                              </div>
                            )}
                            {scan.channel_high != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Ch. High</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">{scan.channel_high?.toLocaleString('en-IN')}</span>
                              </div>
                            )}
                            {scan.channel_low != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Ch. Low</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">{scan.channel_low?.toLocaleString('en-IN')}</span>
                              </div>
                            )}
                            {scan.today_range != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Today Range</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">\u20B9{scan.today_range}</span>
                              </div>
                            )}
                            {scan.avg_range_7d != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">7D Avg Range</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">\u20B9{scan.avg_range_7d}</span>
                              </div>
                            )}
                            {scan.range_contraction_pct != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Contraction</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">{scan.range_contraction_pct}%</span>
                              </div>
                            )}
                            {scan.volume != null && scan.avg_volume != null && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Vol Ratio</span>
                                <span className="text-xs font-bold block text-zinc-100 font-mono">{(scan.volume / Math.max(scan.avg_volume, 1)).toFixed(1)}x</span>
                              </div>
                            )}
                            {scan.pattern && (
                              <div className="p-2 rounded bg-zinc-800 border border-white/[0.06]">
                                <span className="text-xs text-zinc-400">Pattern</span>
                                <span className="text-xs font-bold block text-zinc-100">{scan.pattern}</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}

                {!swingData?.scanners && !loading && (
                  <Card className="text-center">
                    <CardContent className="py-8">
                      <p className="text-4xl mb-3">\uD83D\uDCC8</p>
                      <p className="text-zinc-400">Loading swing scanner data...</p>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">\uD83D\uDCD8 Scanner Formulas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-indigo-500">10/50D Breakout</strong>: Close &gt; highest high of N previous days + volume surge (1.2x avg)</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-indigo-500">Channel Breakout</strong>: Close breaks above/below N-day high-low channel with 1% buffer</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-indigo-500">NR7</strong>: Today&#39;s range (H-L) is smallest in 7 days \u2192 volatility expansion expected</span>
                      <span className="text-xs text-zinc-400">{'\u2022'} <strong className="text-indigo-500">Reversal Radar</strong>: Hammer/Shooting star near OI-based S/R + 1.5x volume spike</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </Section>
    </PageLayout>
  );
}
