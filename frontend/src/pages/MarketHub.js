// Market Hub - Comprehensive NSE Market Data Dashboard
import { useState, useEffect } from 'react';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { motion } from 'framer-motion';
import {
  Activity, Users, TrendingUp, TrendingDown,
  PieChart, Layers, RefreshCw,
  Info, Building2, Globe, Flame,
  Award, AlertTriangle,
  ArrowUp, ArrowDown, Volume2, Crown
} from 'lucide-react';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import {
  Card, CardHeader, CardTitle, CardContent, CardDescription,
  Button, Badge
} from '../components/ui';
import { formatNumber, formatPercent, fetchAPI } from '../lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// LIVE INDICES TICKER
// ═══════════════════════════════════════════════════════════════════════════════
const LiveIndicesTicker = () => {
  const [indices, setIndices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const data = await fetchAPI('/nse/indices');
        const allIndices = data?.all_indices || data?.data || [];
        const keyIndices = ['NIFTY 50', 'NIFTY BANK', 'NIFTY IT', 'NIFTY FIN', 'MIDCAP', 'INDIA VIX'];
        const filtered = allIndices.filter(idx =>
          keyIndices.some(k => (idx.symbol || idx.name || '').toUpperCase().includes(k.replace(' ', '')))
        ).slice(0, 8);
        setIndices(filtered.length > 0 ? filtered : allIndices.slice(0, 8));
      } catch {
        setIndices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchIndices();
    const interval = setInterval(() => { if (!document.hidden) fetchIndices(); }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="overflow-x-auto pb-2 -mx-2 px-2">
      <div className="flex gap-3 min-w-max">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="skeleton-shimmer w-36 h-20 rounded-xl" />
          ))
        ) : (
          indices.map((idx, i) => {
            const change = idx.pChange || idx.percentChange || 0;
            const isPositive = change >= 0;
            return (
              <motion.div
                key={idx.name || idx.symbol || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`min-w-[140px] p-3 rounded-xl border transition-all duration-200 ${
                  isPositive
                    ? 'border-emerald-500/20 bg-emerald-500/5'
                    : 'border-red-500/20 bg-red-500/5'
                }`}
              >
                <p className="text-xs text-secondary overflow-hidden text-ellipsis whitespace-nowrap mb-1">
                  {(idx.name || idx.symbol || '').replace('NIFTY ', '')}
                </p>
                <p className="text-lg font-bold text-primary font-mono">
                  {formatNumber(idx.last || idx.lastPrice, { decimals: idx.last < 100 ? 2 : 0 })}
                </p>
                <p className={`text-sm font-medium font-mono ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                  {isPositive ? '+' : ''}{formatPercent(change)}
                </p>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// FII DII SECTION
// ═══════════════════════════════════════════════════════════════════════════════
const FIIDIISection = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('today');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Pass timeframe to API
        const timeframe = view === 'today' ? 'week' : view;
        const response = await fetchAPI(`/fii-dii-data?timeframe=${timeframe}`);
        // API returns an array, get first element
        const cashData = Array.isArray(response) ? response[0] : response;
        setData({
          cash: {
            fii_buy: Number(cashData?.fii_buy) || 0,
            fii_sell: Number(cashData?.fii_sell) || 0,
            fii_net: Number(cashData?.fii_net) || 0,
            dii_buy: Number(cashData?.dii_buy) || 0,
            dii_sell: Number(cashData?.dii_sell) || 0,
            dii_net: Number(cashData?.dii_net) || 0,
          },
        });
      } catch (err) {
        console.error('FII/DII fetch error:', err);
        setData({
          cash: { fii_buy: 0, fii_sell: 0, fii_net: 0, dii_buy: 0, dii_sell: 0, dii_net: 0 },
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [view]);

  if (loading) return <div className="skeleton-shimmer h-[400px] rounded-2xl lg:col-span-2" />;

  const cash = data?.cash || {};
  const fiiNet = cash.fii_net || 0;
  const diiNet = cash.dii_net || 0;
  const totalNet = fiiNet + diiNet;

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Institutional Activity
            </CardTitle>
            <CardDescription>FII/DII cash market flows ({'\u20B9'} Crores)</CardDescription>
          </div>
          <div className="flex gap-1">
            {['today', 'week', 'month'].map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 capitalize border-none cursor-pointer ${
                  view === v
                    ? 'bg-indigo-500 text-white'
                    : 'text-secondary bg-transparent hover:bg-white/5'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* FII Card */}
          <div
            className={`p-4 rounded-xl border relative overflow-hidden ${
              fiiNet >= 0
                ? 'border-emerald-500/20 bg-emerald-500/5'
                : 'border-red-500/20 bg-red-500/5'
            }`}
          >
            <div className="absolute -right-4 -top-4 opacity-10">
              <Globe className="w-24 h-24" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium flex items-center gap-2 text-primary">
                  <Globe className="w-4 h-4 text-sky-400" />
                  FII/FPI
                </span>
                <Badge variant={fiiNet >= 0 ? 'success' : 'destructive'}>
                  {fiiNet >= 0 ? '\u2191 Buying' : '\u2193 Selling'}
                </Badge>
              </div>
              <p className={`text-3xl font-bold mb-2 font-mono ${fiiNet >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {fiiNet >= 0 ? '+' : ''}{formatNumber(fiiNet, { decimals: 0 })} Cr
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-white/5">
                  <p className="text-secondary">Buy</p>
                  <p className="font-semibold text-emerald-500">
                    {formatNumber(cash.fii_buy || 0, { decimals: 0 })} Cr
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-white/5">
                  <p className="text-secondary">Sell</p>
                  <p className="font-semibold text-red-500">
                    {formatNumber(cash.fii_sell || 0, { decimals: 0 })} Cr
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* DII Card */}
          <div
            className={`p-4 rounded-xl border relative overflow-hidden ${
              diiNet >= 0
                ? 'border-emerald-500/20 bg-emerald-500/5'
                : 'border-red-500/20 bg-red-500/5'
            }`}
          >
            <div className="absolute -right-4 -top-4 opacity-10">
              <Building2 className="w-24 h-24" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium flex items-center gap-2 text-primary">
                  <Building2 className="w-4 h-4 text-violet-400" />
                  DII
                </span>
                <Badge variant={diiNet >= 0 ? 'success' : 'destructive'}>
                  {diiNet >= 0 ? '\u2191 Buying' : '\u2193 Selling'}
                </Badge>
              </div>
              <p className={`text-3xl font-bold mb-2 font-mono ${diiNet >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {diiNet >= 0 ? '+' : ''}{formatNumber(diiNet, { decimals: 0 })} Cr
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-white/5">
                  <p className="text-secondary">Buy</p>
                  <p className="font-semibold text-emerald-500">
                    {formatNumber(cash.dii_buy || 0, { decimals: 0 })} Cr
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-white/5">
                  <p className="text-secondary">Sell</p>
                  <p className="font-semibold text-red-500">
                    {formatNumber(cash.dii_sell || 0, { decimals: 0 })} Cr
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Net Flow */}
          <div
            className={`p-4 rounded-xl border relative overflow-hidden ${
              totalNet >= 0
                ? 'border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-900/10'
                : 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-amber-900/10'
            }`}
          >
            <div className="absolute -right-4 -top-4 opacity-10">
              <Layers className="w-24 h-24" />
            </div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium flex items-center gap-2 text-primary">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Net Flow
                </span>
                <Badge variant={totalNet >= 0 ? 'success' : 'destructive'}>
                  {totalNet >= 0 ? 'BULLISH' : 'BEARISH'}
                </Badge>
              </div>
              <p className={`text-3xl font-bold mb-2 font-mono ${totalNet >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {totalNet >= 0 ? '+' : ''}{formatNumber(totalNet, { decimals: 0 })} Cr
              </p>
              <p className="text-xs text-secondary">
                {totalNet >= 0 ? '\u{1F7E2} Institutions net buying' : '\u{1F534} Institutions net selling'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-sm">
          <p className="font-medium mb-1">{'\u{1F4CA}'} Market Insight</p>
          <p className="text-secondary">
            {fiiNet >= 0 && diiNet >= 0 && 'Both FII & DII buying - Strong bullish signal'}
            {fiiNet >= 0 && diiNet < 0 && 'FII buying, DII profit booking - Selective approach'}
            {fiiNet < 0 && diiNet >= 0 && 'DII support while FII exit - Domestic support'}
            {fiiNet < 0 && diiNet < 0 && 'Both selling - Defensive stance recommended'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SECTOR HEATMAP WITH STOCKS - F&O SECTORS
// ═══════════════════════════════════════════════════════════════════════════════
// Sector name mapping for API
const SECTOR_API_MAP = {
  'BANK': 'Banking & Financial Services',
  'PSU BANK': 'Banking & Financial Services',
  'PVT BANK': 'Banking & Financial Services',
  'FIN SERVICE': 'Banking & Financial Services',
  'IT': 'Information Technology',
  'PHARMA': 'Healthcare & Pharmaceuticals',
  'HEALTHCARE': 'Healthcare & Pharmaceuticals',
  'AUTO': 'Automobile & Auto Components',
  'FMCG': 'FMCG & Consumer',
  'METAL': 'Metals & Mining',
  'ENERGY': 'Oil, Gas & Energy',
  'OIL AND GAS': 'Oil, Gas & Energy',
  'INFRA': 'Infrastructure & Construction',
  'REALTY': 'Infrastructure & Construction',
};

// Short display names for all 12 F&O sectors
const SECTOR_SHORT_NAMES = {
  'Financial Services': 'FINANCE',
  'Information Technology': 'IT',
  'Healthcare & Pharmaceuticals': 'PHARMA',
  'Automobile & Auto Components': 'AUTO',
  'FMCG & Consumer': 'FMCG',
  'Metals & Mining': 'METAL',
  'Oil, Gas & Energy': 'ENERGY',
  'Infrastructure & Construction': 'INFRA',
  'Telecom & Media': 'TELECOM',
  'Capital Goods & Industrials': 'CAPITAL',
  'Chemicals & Fertilizers': 'CHEMICAL',
};

const SectorHeatmap = () => {
  const [sectorData, setSectorData] = useState({});
  const [selectedSector, setSelectedSector] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch all 12 F&O sectors data with live prices
        const data = await fetchAPI('/scanners/fno-by-sector');
        setSectorData(data || {});
      } catch {
        setSectorData({});
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSectorClick = (sectorName) => {
    if (selectedSector === sectorName) {
      setSelectedSector(null);
    } else {
      setSelectedSector(sectorName);
    }
  };

  // Convert to array and sort by performance
  const sectors = Object.entries(sectorData).map(([name, data]) => ({
    name,
    pChange: data.avg_change || 0,
    trend: data.trend,
    stocks: data.stocks || []
  })).sort((a, b) => b.pChange - a.pChange);

  const maxChange = Math.max(...sectors.map(s => Math.abs(s.pChange)), 0.1);

  return (
    <Card>
      <CardHeader style={{ paddingBottom: 8 }}>
        <CardTitle className="flex items-center gap-2">
          <PieChart className="w-5 h-5 text-indigo-400" />
          F&O Sectors
        </CardTitle>
        <CardDescription className="text-xs">Click to view F&O stocks</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-2">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton-shimmer h-6 rounded" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {sectors.map((sector, i) => {
              const pctChange = sector.pChange || 0;
              const isPositive = pctChange >= 0;
              const barWidth = Math.min((Math.abs(pctChange) / maxChange) * 100, 100);
              const displayName = SECTOR_SHORT_NAMES[sector.name] || sector.name;
              const isSelected = selectedSector === sector.name;

              return (
                <div key={sector.name}>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => handleSectorClick(sector.name)}
                    className={`flex items-center gap-2 h-7 rounded px-1 cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'bg-indigo-500/10 ring-1 ring-indigo-500/30'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    {/* Sector Name */}
                    <div
                      className={`w-20 text-right text-xs font-medium overflow-hidden text-ellipsis whitespace-nowrap transition-colors duration-200 ${
                        isSelected ? 'text-indigo-400' : 'text-secondary'
                      }`}
                    >
                      {displayName}
                    </div>

                    {/* Bar Container */}
                    <div className="flex-1 h-5 relative flex items-center">
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10" />
                      <div
                        className="w-full h-full flex items-center"
                        style={{
                          justifyContent: isPositive ? 'flex-start' : 'flex-end',
                          paddingLeft: isPositive ? '50%' : 0,
                          paddingRight: isPositive ? 0 : '50%',
                        }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${barWidth}%` }}
                          transition={{ duration: 0.4 }}
                          className={`h-4 rounded-sm flex items-center min-w-[28px] px-1 ${
                            isPositive ? 'bg-emerald-500 justify-end' : 'bg-red-500 justify-start'
                          }`}
                        >
                          <span className="text-[10px] font-bold text-white whitespace-nowrap font-mono">
                            {pctChange >= 0 ? '+' : ''}{pctChange.toFixed(2)}%
                          </span>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Expanded Stocks View */}
                  {isSelected && sector.stocks.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="ml-2 mr-1 my-1 p-2 rounded-lg bg-white/5 border border-white/5"
                    >
                      <div className="flex items-center justify-between mb-2 px-1">
                        <span className="text-[10px] text-secondary">
                          {sector.stocks.length} F&O Stocks
                        </span>
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                            sector.trend === 'Bullish'
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : 'bg-red-500/20 text-red-500'
                          }`}
                        >
                          {sector.trend}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        {sector.stocks.slice(0, 10).map((stock) => (
                          <div
                            key={stock.symbol}
                            className="flex items-center justify-between py-1 px-2 rounded text-xs hover:bg-white/5"
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-1.5 h-1.5 rounded-full ${
                                  stock.change >= 0 ? 'bg-emerald-500' : 'bg-red-500'
                                }`}
                              />
                              <span className="font-medium text-primary">{stock.symbol}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-secondary font-mono">
                                {'\u20B9'}{stock.price?.toFixed(1)}
                              </span>
                              <span
                                className={`font-semibold w-14 text-right font-mono ${
                                  stock.change >= 0 ? 'text-emerald-500' : 'text-red-500'
                                }`}
                              >
                                {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                      {sector.stocks.length > 10 && (
                        <p className="text-[10px] text-secondary text-center mt-2">
                          +{sector.stocks.length - 10} more stocks
                        </p>
                      )}
                    </motion.div>
                  )}

                  {isSelected && sector.stocks.length === 0 && (
                    <div className="ml-2 my-1 p-2 rounded bg-violet-500/10 text-xs text-secondary text-center">
                      No stocks data available
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MARKET BREADTH
// ═══════════════════════════════════════════════════════════════════════════════
const MarketBreadth = () => {
  const [breadth, setBreadth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBreadth = async () => {
      try {
        const breadthData = await fetchAPI('/nse/market-breadth');
        setBreadth(breadthData);
      } catch {
        setBreadth({ advances: 0, declines: 0, unchanged: 0, advanceDeclineRatio: 0, newHighs: 0, newLows: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchBreadth();
  }, []);

  if (loading) return <div className="skeleton-shimmer h-64 rounded-2xl" />;

  const total = (breadth?.advances || 0) + (breadth?.declines || 0) + (breadth?.unchanged || 0);
  const advancePercent = total > 0 ? ((breadth?.advances || 0) / total * 100) : 50;
  const adRatio = breadth?.advanceDeclineRatio || (breadth?.advances / Math.max(breadth?.declines, 1));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400" />
          Market Breadth
        </CardTitle>
        <CardDescription>NSE advance/decline analysis</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <ArrowUp className="w-4 h-4 text-emerald-500" />
              <span className="text-emerald-500 font-semibold font-mono">
                {breadth?.advances}
              </span>
              <span className="text-xs text-secondary">Advances</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-secondary">Declines</span>
              <span className="text-red-500 font-semibold font-mono">
                {breadth?.declines}
              </span>
              <ArrowDown className="w-4 h-4 text-red-500" />
            </div>
          </div>

          <div className="h-6 rounded-full bg-red-500/20 overflow-hidden relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${advancePercent}%` }}
              transition={{ duration: 0.8 }}
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full relative"
            >
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-white font-mono">
                {advancePercent.toFixed(0)}%
              </span>
            </motion.div>
          </div>
          <p className="text-center text-xs text-secondary mt-1">
            {breadth?.unchanged} Unchanged
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-white/5 text-center">
            <p className="text-[10px] text-secondary mb-1">A/D Ratio</p>
            <p className={`text-xl font-bold font-mono ${adRatio > 1 ? 'text-emerald-500' : 'text-red-500'}`}>
              {adRatio?.toFixed(2)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white/5 text-center">
            <p className="text-[10px] text-secondary mb-1">52W Highs</p>
            <p className="text-xl font-bold text-emerald-500 font-mono">
              {breadth?.newHighs || 0}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white/5 text-center">
            <p className="text-[10px] text-secondary mb-1">52W Lows</p>
            <p className="text-xl font-bold text-red-500 font-mono">
              {breadth?.newLows || 0}
            </p>
          </div>
        </div>

        <div
          className={`mt-4 p-3 rounded-xl border text-center ${
            adRatio > 1.5
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : adRatio < 0.7
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-amber-500/10 border-amber-500/30'
          }`}
        >
          <p
            className={`font-bold text-lg ${
              adRatio > 1.5
                ? 'text-emerald-500'
                : adRatio < 0.7
                  ? 'text-red-500'
                  : 'text-amber-500'
            }`}
          >
            {adRatio > 1.5 ? '\u{1F680} STRONG BULLISH' : adRatio > 1.2 ? '\u{1F4C8} BULLISH' :
             adRatio > 0.8 ? '\u2696\uFE0F NEUTRAL' : adRatio > 0.5 ? '\u{1F4C9} BEARISH' : '\u{1F53B} STRONG BEARISH'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// INDIA VIX
// ═══════════════════════════════════════════════════════════════════════════════
const IndiaVIX = () => {
  const [vix, setVix] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVIX = async () => {
      try {
        const data = await fetchAPI('/nse/india-vix');
        setVix(data);
      } catch {
        setVix({ value: 0, change: 0, pChange: 0, high: 0, low: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchVIX();
  }, []);

  if (loading) return <div className="skeleton-shimmer h-64 rounded-2xl" />;

  const vixValue = vix?.value || vix?.last || 15;

  const getVIXLevel = (value) => {
    if (value < 13) return { label: 'Very Low', emoji: '\u{1F60E}', colorClass: 'text-emerald-400', bgClass: 'bg-emerald-500/20', desc: 'Extreme complacency' };
    if (value < 16) return { label: 'Low', emoji: '\u{1F60A}', colorClass: 'text-emerald-500', bgClass: 'bg-emerald-500/20', desc: 'Low fear - good for option sellers' };
    if (value < 20) return { label: 'Normal', emoji: '\u{1F610}', colorClass: 'text-amber-400', bgClass: 'bg-amber-500/20', desc: 'Average volatility' };
    if (value < 25) return { label: 'Elevated', emoji: '\u{1F61F}', colorClass: 'text-amber-600', bgClass: 'bg-amber-600/20', desc: 'Increased uncertainty' };
    if (value < 35) return { label: 'High', emoji: '\u{1F630}', colorClass: 'text-red-400', bgClass: 'bg-red-500/20', desc: 'High fear' };
    return { label: 'Extreme Fear', emoji: '\u{1F631}', colorClass: 'text-red-500', bgClass: 'bg-red-500/30', desc: 'Panic selling' };
  };

  const level = getVIXLevel(vixValue);
  const vixPosition = Math.min(100, (vixValue / 40) * 100);
  const vixChange = vix?.change || 0;
  const vixPChange = vix?.pChange || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-indigo-400" />
          India VIX
        </CardTitle>
        <CardDescription>Fear & Greed Index</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-4">
          <p className="text-5xl">{level.emoji}</p>
          <p className={`text-4xl font-bold mt-2 font-mono ${level.colorClass}`}>
            {vixValue.toFixed(2)}
          </p>
          <p
            className={`text-sm font-medium font-mono ${
              vixChange > 0 ? 'text-emerald-500' : vixChange < 0 ? 'text-red-500' : 'text-secondary'
            }`}
          >
            {vixChange >= 0 ? '+' : ''}{vixChange.toFixed(2)} ({formatPercent(vixPChange)})
          </p>
        </div>

        <div className="mb-4">
          <div className="h-4 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 relative overflow-visible">
            <motion.div
              initial={{ left: '20%' }}
              animate={{ left: `${vixPosition}%` }}
              className="absolute top-1/2 -translate-y-1/2 -ml-3 w-6 h-6 bg-white rounded-full shadow-lg border-2 border-indigo-500 flex items-center justify-center"
            >
              <div className="w-2 h-2 bg-indigo-500 rounded-full" />
            </motion.div>
          </div>
          <div className="flex justify-between text-[10px] text-secondary mt-2">
            <span>{'\u{1F60E}'} Greed</span>
            <span>{'\u{1F610}'} Neutral</span>
            <span>{'\u{1F631}'} Fear</span>
          </div>
        </div>

        <div className={`p-3 rounded-xl text-center ${level.bgClass}`}>
          <p className={`font-bold text-lg ${level.colorClass}`}>
            {level.label}
          </p>
          <p className="text-xs text-secondary mt-1">
            {level.desc}
          </p>
        </div>

        <div className="flex justify-between text-sm mt-4 pt-4 border-t border-white/10">
          <div className="text-center">
            <p className="text-xs text-secondary">Day Low</p>
            <p className="font-semibold text-emerald-500 font-mono">
              {(vix?.low || vixValue * 0.97).toFixed(2)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-secondary">Day High</p>
            <p className="font-semibold text-red-500 font-mono">
              {(vix?.high || vixValue * 1.03).toFixed(2)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// TOP GAINERS & LOSERS
// ═══════════════════════════════════════════════════════════════════════════════
const TopMovers = () => {
  const [data, setData] = useState({ gainers: [], losers: [] });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('gainers');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchAPI('/nse/gainers-losers');
        setData({
          gainers: response?.gainers?.slice(0, 5) || [],
          losers: response?.losers?.slice(0, 5) || []
        });
      } catch {
        setData({ gainers: [], losers: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stocks = view === 'gainers' ? data.gainers : data.losers;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-indigo-400" />
            Top Movers
          </CardTitle>
          <div className="flex gap-1">
            <button
              onClick={() => setView('gainers')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 border-none cursor-pointer ${
                view === 'gainers'
                  ? 'bg-emerald-500 text-white'
                  : 'text-secondary bg-transparent hover:bg-white/5'
              }`}
            >
              {'\u{1F680}'} Gainers
            </button>
            <button
              onClick={() => setView('losers')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 border-none cursor-pointer ${
                view === 'losers'
                  ? 'bg-red-500 text-white'
                  : 'text-secondary bg-transparent hover:bg-white/5'
              }`}
            >
              {'\u{1F4C9}'} Losers
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="skeleton-shimmer h-14 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {stocks.map((stock, i) => {
              const change = stock.pChange || 0;
              const isPositive = change >= 0;
              return (
                <motion.div
                  key={stock.symbol}
                  initial={{ opacity: 0, x: isPositive ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 hover:scale-[1.02] ${
                    isPositive
                      ? 'border-emerald-500/20 bg-emerald-500/5'
                      : 'border-red-500/20 bg-red-500/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm font-mono ${
                        isPositive
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-red-500/20 text-red-500'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-medium text-primary">{stock.symbol}</p>
                      <p className="text-xs text-secondary font-mono">
                        {'\u20B9'}{formatNumber(stock.lastPrice || stock.last, { decimals: 2 })}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`text-right px-3 py-1 rounded-lg font-semibold font-mono ${
                      isPositive
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'bg-red-500/20 text-red-500'
                    }`}
                  >
                    {isPositive ? '+' : ''}{formatPercent(change)}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// TOP DELIVERIES - Shows stocks with high delivery percentage
// ═══════════════════════════════════════════════════════════════════════════════
const TopDeliveries = () => {
  const [data, setData] = useState({ high: [], low: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('high');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchAPI('/market/delivery-data');
        setData({
          high: response?.high_delivery || response?.all_stocks?.slice(0, 15) || [],
          low: response?.low_delivery || []
        });
      } catch {
        setData({ high: [], low: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getSignalColor = (signal) => {
    if (signal?.includes('Strong Accumulation')) return 'text-bullish bg-bullish/10';
    if (signal?.includes('Accumulation')) return 'text-emerald-400 bg-emerald-500/10';
    if (signal?.includes('Distribution')) return 'text-bearish bg-bearish/10';
    if (signal?.includes('Selling')) return 'text-orange-400 bg-orange-500/10';
    if (signal?.includes('Intraday')) return 'text-purple-400 bg-purple-500/10';
    return 'text-amber-400 bg-amber-500/10';
  };

  const formatVolume = (vol) => {
    if (vol >= 10000000) return (vol / 10000000).toFixed(2) + ' Cr';
    if (vol >= 100000) return (vol / 100000).toFixed(2) + ' L';
    return vol?.toLocaleString();
  };

  const displayData = activeTab === 'high' ? data.high : data.low;

  return (
    <Card>
      <CardHeader style={{ paddingBottom: 8 }}>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Top Deliveries
          </CardTitle>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={activeTab === 'high' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('high')}
              style={{ fontSize: '0.75rem', height: 28, padding: '0 8px' }}
            >
              High ({data.high?.length || 0})
            </Button>
            <Button
              size="sm"
              variant={activeTab === 'low' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('low')}
              style={{ fontSize: '0.75rem', height: 28, padding: '0 8px' }}
            >
              Low ({data.low?.length || 0})
            </Button>
          </div>
        </div>
        <CardDescription className="text-xs">
          {activeTab === 'high' ? '\u{1F7E2} High delivery % = genuine investor interest' : '\u{1F7E3} Low delivery % = intraday speculation'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-shimmer h-12 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {/* Header */}
            <div className="grid grid-cols-12 gap-1 text-[10px] text-secondary px-2 py-1 border-b border-white/10">
              <div className="col-span-3">Stock</div>
              <div className="col-span-2 text-right">LTP</div>
              <div className="col-span-2 text-right">Chg%</div>
              <div className="col-span-2 text-right">Traded</div>
              <div className="col-span-3 text-right">Del%</div>
            </div>
            {displayData.slice(0, 8).map((stock, i) => (
              <motion.div
                key={stock.symbol}
                initial={{ opacity: 0, x: activeTab === 'high' ? -10 : 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="grid grid-cols-12 gap-1 items-center p-2 rounded-lg bg-violet-500/5 text-xs transition-colors duration-200 hover:bg-white/5"
              >
                <div className="col-span-3 font-medium overflow-hidden text-ellipsis whitespace-nowrap text-primary">
                  {stock.symbol}
                </div>
                <div className="col-span-2 text-right font-mono">
                  {'\u20B9'}{stock.price?.toFixed(0)}
                </div>
                <div
                  className={`col-span-2 text-right font-medium font-mono ${
                    stock.change_pct > 0 ? 'text-emerald-500' : stock.change_pct < 0 ? 'text-red-500' : 'text-secondary'
                  }`}
                >
                  {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct?.toFixed(2)}%
                </div>
                <div className="col-span-2 text-right text-secondary font-mono">
                  {formatVolume(stock.traded_volume)}
                </div>
                <div className="col-span-3 text-right">
                  <span
                    className={`font-bold px-1.5 py-0.5 rounded text-[11px] font-mono ${
                      activeTab === 'high'
                        ? (stock.change_pct >= 0
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-amber-600/20 text-amber-600')
                        : 'bg-violet-500/20 text-violet-400'
                    }`}
                  >
                    {stock.delivery_pct?.toFixed(1)}%
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        <div className="mt-2 pt-2 border-t border-white/10">
          <p className="text-[10px] text-secondary text-center">
            {activeTab === 'high'
              ? '\u{1F4A1} Del% > 60% with price \u2191 = Strong Accumulation'
              : '\u{1F4A1} Del% < 35% = Heavy intraday trading, no conviction'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// 52 WEEK HIGH/LOW
// ═══════════════════════════════════════════════════════════════════════════════
const Week52HighLow = () => {
  const [data, setData] = useState({ highs: [], lows: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchAPI('/nse/52week-high-low');
        setData({
          highs: response?.near_52_week_high?.slice(0, 5) || response?.highs?.slice(0, 5) || [],
          lows: response?.near_52_week_low?.slice(0, 5) || response?.lows?.slice(0, 5) || []
        });
      } catch {
        setData({ highs: [], lows: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-400" />
          52-Week Extremes
        </CardTitle>
        <CardDescription>Stocks at yearly highs & lows</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton-shimmer h-12 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Crown className="w-4 h-4 text-amber-400" />
                <p className="text-sm font-medium text-emerald-500">
                  52W Highs ({data.highs.length})
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {data.highs.slice(0, 3).map((stock, i) => (
                  <div
                    key={i}
                    className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
                  >
                    <p className="font-medium text-sm text-primary overflow-hidden text-ellipsis whitespace-nowrap">
                      {stock.symbol}
                    </p>
                    <p className="text-xs text-emerald-500 font-mono">
                      {'\u20B9'}{formatNumber(stock.lastPrice || stock.last, { decimals: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="w-4 h-4 text-red-500" />
                <p className="text-sm font-medium text-red-500">
                  52W Lows ({data.lows.length})
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {data.lows.slice(0, 3).map((stock, i) => (
                  <div
                    key={i}
                    className="p-2 rounded-lg bg-red-500/10 border border-red-500/20"
                  >
                    <p className="font-medium text-sm text-primary overflow-hidden text-ellipsis whitespace-nowrap">
                      {stock.symbol}
                    </p>
                    <p className="text-xs text-red-500 font-mono">
                      {'\u20B9'}{formatNumber(stock.lastPrice || stock.last, { decimals: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// VOLUME SHOCKERS
// ═══════════════════════════════════════════════════════════════════════════════
const VolumeShockers = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchAPI('/nse/volume-shockers');
        setStocks(response?.data?.slice(0, 5) || response?.slice(0, 5) || []);
      } catch {
        setStocks([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-indigo-400" />
          Volume Shockers
        </CardTitle>
        <CardDescription>Unusual volume activity</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton-shimmer h-14 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {stocks.map((stock, i) => {
              const change = stock.pChange || 0;
              const volRatio = stock.volumeRatio || stock.volume_ratio || 2;
              return (
                <div
                  key={stock.symbol || i}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 transition-colors duration-200 hover:bg-white/[0.08]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                      <Volume2 className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <p className="font-medium text-primary">{stock.symbol}</p>
                      <p className="text-xs text-secondary font-mono">
                        {'\u20B9'}{formatNumber(stock.lastPrice || stock.last, { decimals: 2 })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-semibold font-mono ${
                        change > 0 ? 'text-emerald-500' : change < 0 ? 'text-red-500' : 'text-secondary'
                      }`}
                    >
                      {change >= 0 ? '+' : ''}{formatPercent(change)}
                    </p>
                    <p className="text-xs font-medium text-amber-400 font-mono">
                      {volRatio.toFixed(1)}x Vol
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const MarketHub = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/market')} path="/market" />
      <PageHeader
        title="Market Pulse"
        description="Live NSE market data, institutional flows, sector performance & volatility"
        breadcrumbs={[{ label: 'Dashboard', link: '/' }, { label: 'Market Pulse' }]}
        actions={
          <Button variant="outline" size="sm" onClick={() => setRefreshKey(p => p + 1)}>
            <RefreshCw style={{ width: 16, height: 16, marginRight: 8 }} />
            Refresh
          </Button>
        }
      />

      <Section key={`ticker-${refreshKey}`}>
        <LiveIndicesTicker />
      </Section>

      <div
        key={`main-${refreshKey}`}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6"
      >
        <FIIDIISection />
        <SectorHeatmap />
        <MarketBreadth />
        <IndiaVIX />
        <TopMovers />
        <TopDeliveries />
        <Week52HighLow />
        <VolumeShockers />
      </div>

      <Card className="mt-8 p-5 bg-gradient-to-r from-indigo-500/5 to-transparent border-indigo-500/20">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-xl bg-indigo-500/10">
            <Info className="w-6 h-6 text-indigo-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-primary mb-3">
              {'\u{1F4DA}'} Market Intelligence Guide
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-secondary">
              <div className="p-3 rounded-lg bg-white/5">
                <p className="font-medium text-primary mb-1">FII/DII Flows</p>
                <p>FII+DII buying = Strong Rally. FII selling + DII buying = Support.</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="font-medium text-primary mb-1">VIX Signals</p>
                <p>VIX &lt; 13: Complacent. VIX &gt; 20: Fear. Spike above 25 = bottoms.</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="font-medium text-primary mb-1">A/D Ratio</p>
                <p>A/D &gt; 1.5: Strong breadth. A/D &lt; 0.7: Weak. Divergences = reversals.</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="font-medium text-primary mb-1">Sector Rotation</p>
                <p>IT/Pharma = Defensive. Metal/Auto = Risk-on. Track the flow!</p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </PageLayout>
  );
};

export default MarketHub;
