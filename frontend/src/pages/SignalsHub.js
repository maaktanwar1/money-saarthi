// Stock Scanner Hub - Real scanner data from NSE
import { useState, useEffect, useMemo, useCallback } from 'react';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, TrendingUp, TrendingDown, Target, Clock,
  RefreshCw, AlertCircle, ExternalLink,
  BarChart3, Info
} from 'lucide-react';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import {
  Card, Button, Badge, Select, Skeleton,
} from '../components/ui';
import { formatINR, formatPercent, fetchAPI } from '../lib/utils';

// ===============================================================================
// HELPER: Tailwind change color class
// ===============================================================================
const getChangeClass = (value) => {
  if (value > 0) return 'text-emerald-500';
  if (value < 0) return 'text-red-500';
  return 'text-muted';
};

const getScoreClass = (score) => {
  if (score >= 70) return 'text-emerald-500';
  if (score >= 50) return 'text-amber-500';
  return 'text-muted';
};

// ===============================================================================
// SCANNER CATEGORIES
// ===============================================================================
const SCANNER_TYPES = [
  { id: 'all', label: 'All Stocks', icon: Zap },
  { id: 'buy', label: 'Gainers', icon: TrendingUp },
  { id: 'sell', label: 'Losers', icon: TrendingDown },
  { id: 'swing', label: 'Swing Setups', icon: Target },
];

const TIMEFRAMES = [
  { value: 'intraday', label: 'Intraday' },
  { value: 'swing', label: 'Swing (2-5 days)' },
];

// ===============================================================================
// STOCK CARD COMPONENT -- shows real scanner data only
// ===============================================================================
const StockCard = ({ stock, onView }) => {
  const isBuy = stock.type === 'BUY';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <div
        className={`glass-card p-4 cursor-pointer transition-all duration-200 border-l-4 ${
          isBuy ? 'border-l-emerald-500 hover:border-l-emerald-400' : 'border-l-red-500 hover:border-l-red-400'
        }`}
        onClick={() => onView(stock)}
      >
        {/* Top row: symbol + badge + change */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-bold text-primary">{stock.symbol}</span>
              <Badge variant={isBuy ? 'success' : 'destructive'}>
                {isBuy ? 'GAINER' : 'LOSER'}
              </Badge>
              <Badge variant="outline">{stock.category}</Badge>
            </div>
            <span className="text-xs text-muted">{stock.strategy}</span>
          </div>
          <div className="text-right">
            <span className={`text-xl font-bold font-mono ${getChangeClass(stock.changePercent)}`}>
              {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
            </span>
            <p className="text-xs text-muted">Day Change</p>
          </div>
        </div>

        {/* Middle row: LTP / Target|Volume / StopLoss|Score */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div>
            <span className="text-xs text-muted block">LTP</span>
            <span className="text-sm font-medium font-mono text-primary">{formatINR(stock.ltp)}</span>
          </div>
          {stock.target ? (
            <div>
              <span className="text-xs text-muted block">Target</span>
              <span className="text-sm font-medium font-mono text-emerald-500">{formatINR(stock.target)}</span>
            </div>
          ) : (
            <div>
              <span className="text-xs text-muted block">Volume</span>
              <span className="text-sm font-medium font-mono text-primary">
                {stock.volume ? stock.volume.toLocaleString('en-IN') : '\u2014'}
              </span>
            </div>
          )}
          {stock.stopLoss ? (
            <div>
              <span className="text-xs text-muted block">Stop Loss</span>
              <span className="text-sm font-medium font-mono text-red-500">{formatINR(stock.stopLoss)}</span>
            </div>
          ) : (
            <div>
              <span className="text-xs text-muted block">Scanner Score</span>
              <span className={`text-sm font-medium font-mono ${getScoreClass(stock.score)}`}>
                {stock.score || '\u2014'}/100
              </span>
            </div>
          )}
        </div>

        {/* Bottom row: timeframe + chart link */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-muted" />
            <span className="text-xs text-muted">{stock.timeframe}</span>
          </div>
          <a
            href={`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-xs text-indigo-400 hover:underline"
          >
            Chart <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Optional reason */}
        {stock.reason && (
          <p className="text-xs text-muted mt-3 line-clamp-2">{stock.reason}</p>
        )}
      </div>
    </motion.div>
  );
};

// ===============================================================================
// STOCK DETAIL MODAL -- shows real data only, no fabricated metrics
// ===============================================================================
const StockDetailModal = ({ stock, onClose }) => {
  if (!stock) return null;

  const isBuy = stock.type === 'BUY';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl"
      >
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* Header */}
          <div className={`p-6 border-b border-border ${isBuy ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-xl font-bold text-primary">{stock.symbol}</h2>
                  <Badge variant={isBuy ? 'success' : 'destructive'}>
                    {isBuy ? 'GAINER' : 'LOSER'}
                  </Badge>
                  <Badge variant="outline">{stock.timeframe}</Badge>
                </div>
                <p className="text-sm text-muted">
                  {stock.strategy} &mdash; {stock.category}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-3xl font-bold font-mono ${getChangeClass(stock.changePercent)}`}>
                  {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                </span>
                <p className="text-sm text-muted">Day Change</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 flex flex-col gap-6">
            {/* Price Info Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="glass-card p-3 text-center">
                <span className="text-xs text-muted block mb-1">LTP</span>
                <span className="text-lg font-bold font-mono text-primary">{formatINR(stock.ltp)}</span>
              </div>
              {stock.target && (
                <div className="glass-card p-3 text-center border-emerald-500/30">
                  <span className="text-xs text-muted block mb-1">Target</span>
                  <span className="text-lg font-bold font-mono text-emerald-500">{formatINR(stock.target)}</span>
                </div>
              )}
              {stock.stopLoss && (
                <div className="glass-card p-3 text-center border-red-500/30">
                  <span className="text-xs text-muted block mb-1">Stop Loss</span>
                  <span className="text-lg font-bold font-mono text-red-500">{formatINR(stock.stopLoss)}</span>
                </div>
              )}
              {stock.score && (
                <div className="glass-card p-3 text-center">
                  <span className="text-xs text-muted block mb-1">Scanner Score</span>
                  <span className={`text-lg font-bold font-mono ${getScoreClass(stock.score)}`}>
                    {stock.score}/100
                  </span>
                </div>
              )}
            </div>

            {/* Extra details if available */}
            {stock.volume && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white/[0.03]">
                  <span className="text-xs text-muted block">Volume</span>
                  <span className="text-lg font-bold font-mono text-primary">
                    {stock.volume.toLocaleString('en-IN')}
                  </span>
                </div>
                {stock.riskReward && (
                  <div className="p-3 rounded-xl bg-white/[0.03]">
                    <span className="text-xs text-muted block">Risk:Reward</span>
                    <span className={`text-lg font-bold font-mono ${stock.riskReward >= 2 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      1:{stock.riskReward}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Scanner Reasoning */}
            {stock.reason && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-semibold text-primary">Scanner Notes</span>
                </div>
                <p className="text-sm text-muted">{stock.reason}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Close
              </Button>
              <a
                href={`https://www.tradingview.com/chart/?symbol=NSE:${stock.symbol}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button variant="gradient" className="w-full">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Chart
                </Button>
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ===============================================================================
// SCANNER SUMMARY -- real derived stats, no fabricated accuracy
// ===============================================================================
const ScannerSummary = ({ stocks = [] }) => {
  const totalStocks = stocks.length;
  const avgScore = totalStocks > 0 ? Math.round(stocks.reduce((sum, s) => sum + (s.score || 0), 0) / totalStocks) : 0;
  const buyCount = stocks.filter(s => s.type === 'BUY').length;
  const avgChange = totalStocks > 0 ? (stocks.reduce((sum, s) => sum + (s.changePercent || 0), 0) / totalStocks).toFixed(2) : '0';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      <div className="glass-card p-4">
        <span className="text-xs text-muted block mb-1">Stocks Found</span>
        <span className="text-2xl font-bold font-mono text-primary">{totalStocks}</span>
        <span className="text-xs text-muted block mt-0.5">From scanners</span>
      </div>

      <div className="glass-card p-4">
        <span className="text-xs text-muted block mb-1">Avg Scanner Score</span>
        <span className={`text-2xl font-bold font-mono ${getScoreClass(avgScore)}`}>
          {avgScore}/100
        </span>
        <span className="text-xs text-muted block mt-0.5">Technical score</span>
      </div>

      <div className="glass-card p-4">
        <span className="text-xs text-muted block mb-1">Gainers</span>
        <span className="text-2xl font-bold font-mono text-emerald-500">{buyCount}</span>
        <span className="text-xs text-muted block mt-0.5">Stocks up today</span>
      </div>

      <div className="glass-card p-4">
        <span className="text-xs text-muted block mb-1">Avg Change</span>
        <span className={`text-2xl font-bold font-mono ${getChangeClass(parseFloat(avgChange))}`}>
          {avgChange}%
        </span>
        <span className="text-xs text-muted block mt-0.5">Across scanned stocks</span>
      </div>
    </div>
  );
};

// ===============================================================================
// MAIN STOCK SCANNER COMPONENT -- real data, no synthetic dressing
// ===============================================================================
const SignalsHub = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('all');
  const [timeframe, setTimeframe] = useState('all');
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchScannerData = useCallback(async () => {
    setLoading(true);
    try {
      const [gainers, losers, swing] = await Promise.all([
        fetchAPI('/scanners/day-gainers?limit=8').catch(() => ({ data: [] })),
        fetchAPI('/scanners/day-losers?limit=8').catch(() => ({ data: [] })),
        fetchAPI('/scanners/swing?limit=8').catch(() => ({ data: [] }))
      ]);

      const scannedStocks = [];

      // Gainers -- show real data only
      (gainers?.data || []).forEach((s, i) => {
        scannedStocks.push({
          id: `gainer-${i}`,
          symbol: s.symbol,
          type: 'BUY',
          category: 'Day Gainer',
          strategy: 'Momentum',
          ltp: s.ltp || s.entry || 0,
          changePercent: s.change_percent || 0,
          target: s.target_1 || null,
          stopLoss: s.stop_loss || null,
          score: s.score || null,
          volume: s.volume || null,
          timeframe: 'Intraday',
          riskReward: (s.target_1 && s.stop_loss && s.ltp)
            ? (((s.target_1 - s.ltp) / (s.ltp - s.stop_loss)).toFixed(1))
            : null,
          reason: s.signal || (s.change_percent > 3
            ? `Up ${s.change_percent.toFixed(1)}% today with momentum.`
            : `Moderate gain of ${(s.change_percent || 0).toFixed(1)}%.`),
        });
      });

      // Losers -- show real data only
      (losers?.data || []).forEach((s, i) => {
        scannedStocks.push({
          id: `loser-${i}`,
          symbol: s.symbol,
          type: 'SELL',
          category: 'Day Loser',
          strategy: 'Breakdown',
          ltp: s.ltp || s.entry || 0,
          changePercent: s.change_percent || 0,
          target: s.target_1 || null,
          stopLoss: s.stop_loss || null,
          score: s.score || null,
          volume: s.volume || null,
          timeframe: 'Intraday',
          riskReward: (s.target_1 && s.stop_loss && s.ltp)
            ? (((s.ltp - s.target_1) / (s.stop_loss - s.ltp)).toFixed(1))
            : null,
          reason: s.signal || `Down ${Math.abs(s.change_percent || 0).toFixed(1)}% today.`,
        });
      });

      // Swing setups -- show real data only
      (swing?.data || []).forEach((s, i) => {
        scannedStocks.push({
          id: `swing-${i}`,
          symbol: s.symbol,
          type: s.signal === 'SELL' ? 'SELL' : 'BUY',
          category: 'Swing Setup',
          strategy: 'Swing Trade',
          ltp: s.ltp || s.entry || 0,
          changePercent: s.change_percent || 0,
          target: s.target_1 || null,
          stopLoss: s.stop_loss || null,
          score: s.score || null,
          volume: s.volume || null,
          timeframe: 'Swing',
          riskReward: (s.target_1 && s.stop_loss && s.ltp)
            ? (Math.abs((s.target_1 - s.ltp) / (s.ltp - s.stop_loss)).toFixed(1))
            : null,
          reason: s.reason || s.signal || 'Swing setup detected by scanner.',
        });
      });

      setStocks(scannedStocks);
    } catch (error) {
      console.error('Error fetching scanner data:', error);
      setStocks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScannerData();
    const interval = setInterval(() => { if (!document.hidden) fetchScannerData(); }, 60000);
    return () => clearInterval(interval);
  }, [fetchScannerData]);

  // Filter stocks
  const filteredStocks = useMemo(() => {
    return stocks.filter((stock) => {
      if (activeType === 'buy' && stock.type !== 'BUY') return false;
      if (activeType === 'sell' && stock.type !== 'SELL') return false;
      if (activeType === 'swing' && stock.category !== 'Swing Setup') return false;
      if (timeframe !== 'all' && stock.timeframe.toLowerCase() !== timeframe) return false;
      return true;
    });
  }, [stocks, activeType, timeframe]);

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/signals')} path="/signals" />
      <PageHeader
        title="Stock Scanner"
        description="Real-time scanner results from NSE -- gainers, losers & swing setups"
        breadcrumbs={[
          { label: 'Dashboard', link: '/' },
          { label: 'Scanner' },
        ]}
        actions={
          <Button variant="outline" size="sm" onClick={fetchScannerData}>
            <RefreshCw style={{ width: 16, height: 16, marginRight: 8 }} />
            Refresh
          </Button>
        }
      />

      {/* Scanner Summary */}
      <ScannerSummary stocks={stocks} />

      {/* Filters */}
      <Section>
        <div className="glass-card p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Scanner type toggle buttons */}
            <div className="flex gap-1">
              {SCANNER_TYPES.map((type) => {
                const isActive = activeType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => setActiveType(type.id)}
                    className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-indigo-500 text-white'
                        : 'text-muted hover:text-primary hover:bg-white/5'
                    }`}
                  >
                    <type.icon className="w-4 h-4" />
                    {type.label}
                  </button>
                );
              })}
            </div>

            {/* Timeframe selector */}
            <div className="flex items-center gap-2 md:ml-auto">
              <span className="text-sm text-muted">Timeframe:</span>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-40 bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="all">All</option>
                {TIMEFRAMES.map((tf) => (
                  <option key={tf.value} value={tf.value}>{tf.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Section>

      {/* Stocks Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : filteredStocks.length === 0 ? (
        <div className="glass-card py-12 px-6 text-center">
          <AlertCircle className="w-12 h-12 text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-primary mb-2">No Stocks Found</h3>
          <p className="text-sm text-muted">
            No stocks match your current filters. Try adjusting the timeframe or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStocks.map((stock) => (
            <StockCard
              key={stock.id}
              stock={stock}
              onView={setSelectedStock}
            />
          ))}
        </div>
      )}

      {/* Disclaimer -- honest about data source */}
      <div className="glass-card mt-8 p-4 bg-indigo-500/5 border-indigo-500/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-primary mb-1">About Scanner Data</h4>
            <p className="text-sm text-muted">
              This page shows real-time results from our NSE stock scanners. Gainers and losers
              are based on live market data. Swing setups use technical indicators (EMA, RSI, VWAP).
              Scanner scores reflect technical alignment &mdash; they are not predictions. Always do your
              own analysis and use proper risk management.
            </p>
          </div>
        </div>
      </div>

      {/* Stock Detail Modal */}
      <AnimatePresence>
        {selectedStock && (
          <StockDetailModal
            stock={selectedStock}
            onClose={() => setSelectedStock(null)}
          />
        )}
      </AnimatePresence>
    </PageLayout>
  );
};

export default SignalsHub;
