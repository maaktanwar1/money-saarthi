/**
 * PatternMatrix - Unified OHLC & Momentum Pattern Scanner
 * Merged: OHLCScanner + MomentumMatrix
 * 
 * Features:
 * - Open=High/Low patterns (bullish/bearish)
 * - Inside/Outside bar patterns
 * - NR7/WR7 (Narrow/Wide Range)
 * - Real-time pattern detection for F&O stocks
 */

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  TrendingUp, TrendingDown, RefreshCw, Target, Layers, BarChart2, 
  Info, ArrowUp, ArrowDown, Zap, Activity, AlertTriangle, Minus,
  Filter, SortAsc, Eye
} from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Pattern types with descriptions and trading signals
const PATTERN_TYPES = [
  { 
    id: 'open_equal_low', 
    label: 'Open = Low', 
    shortLabel: 'O=L',
    description: 'Bullish - Buyers controlled from market open', 
    tradingTip: 'Look for long entries on pullbacks',
    icon: TrendingUp, 
    color: '#22c55e',
    bgColor: 'from-green-500/20 to-emerald-500/20',
    borderColor: 'border-green-500/50'
  },
  { 
    id: 'open_equal_high', 
    label: 'Open = High', 
    shortLabel: 'O=H',
    description: 'Bearish - Sellers controlled from market open', 
    tradingTip: 'Look for short entries on rallies',
    icon: TrendingDown, 
    color: '#ef4444',
    bgColor: 'from-red-500/20 to-rose-500/20',
    borderColor: 'border-red-500/50'
  },
  { 
    id: 'inside_bar', 
    label: 'Inside Bar', 
    shortLabel: 'IB',
    description: 'Consolidation pattern - Breakout expected', 
    tradingTip: 'Trade breakout of mother bar range',
    icon: Layers, 
    color: '#f59e0b',
    bgColor: 'from-yellow-500/20 to-amber-500/20',
    borderColor: 'border-yellow-500/50'
  },
  { 
    id: 'outside_bar', 
    label: 'Outside Bar', 
    shortLabel: 'OB',
    description: 'Engulfing pattern - Strong momentum', 
    tradingTip: 'Trade in direction of close',
    icon: Zap, 
    color: '#8b5cf6',
    bgColor: 'from-purple-500/20 to-violet-500/20',
    borderColor: 'border-purple-500/50'
  },
  { 
    id: 'narrow_range', 
    label: 'NR7', 
    shortLabel: 'NR7',
    description: 'Narrow Range 7 - Volatility contraction', 
    tradingTip: 'Expect volatility expansion, prepare for breakout',
    icon: Target, 
    color: '#06b6d4',
    bgColor: 'from-cyan-500/20 to-teal-500/20',
    borderColor: 'border-cyan-500/50'
  },
  { 
    id: 'wide_range', 
    label: 'WR7', 
    shortLabel: 'WR7',
    description: 'Wide Range 7 - Strong momentum day', 
    tradingTip: 'Trade continuation in direction of trend',
    icon: Activity, 
    color: '#ec4899',
    bgColor: 'from-pink-500/20 to-rose-500/20',
    borderColor: 'border-pink-500/50'
  },
];

// Signal badge component
const SignalBadge = ({ signal }) => {
  const getStyle = () => {
    if (signal?.includes('BULLISH')) return { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e' };
    if (signal?.includes('BEARISH')) return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' };
    if (signal?.includes('BREAKOUT')) return { bg: 'rgba(59, 130, 246, 0.2)', text: '#3b82f6' };
    return { bg: 'rgba(156, 163, 175, 0.2)', text: '#9ca3af' };
  };
  const style = getStyle();
  return (
    <span className="px-2 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: style.bg, color: style.text }}>
      {signal}
    </span>
  );
};

// Strength bar component
const StrengthBar = ({ strength, label = '' }) => {
  const getColor = () => {
    if (strength >= 80) return '#22c55e';
    if (strength >= 60) return '#84cc16';
    if (strength >= 40) return '#eab308';
    return '#ef4444';
  };
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs text-gray-400 w-12">{label}</span>}
      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${strength}%`, backgroundColor: getColor() }} />
      </div>
      <span className="text-xs font-bold w-8 text-right" style={{ color: getColor() }}>{strength}</span>
    </div>
  );
};

// Stock card component
const StockCard = ({ stock, onClick, isSelected }) => {
  const changeColor = stock.change >= 0 ? 'text-green-400' : 'text-red-400';
  const changeBg = stock.change >= 0 ? 'bg-green-500/20' : 'bg-red-500/20';
  
  return (
    <div 
      onClick={() => onClick(stock)}
      className={`p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] ${
        isSelected 
          ? 'border-blue-500/50 bg-blue-500/10' 
          : 'border-white/10 bg-white/5 hover:border-white/30'
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-lg">{stock.symbol}</h3>
          <p className="text-xs text-gray-400">{stock.sector || 'F&O Stock'}</p>
        </div>
        <SignalBadge signal={stock.signal} />
      </div>
      
      <div className="flex justify-between items-center mb-3">
        <div>
          <p className="text-xl font-bold">₹{stock.price?.toLocaleString()}</p>
          <p className={`text-sm font-semibold ${changeColor}`}>
            {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}%
          </p>
        </div>
        <div className={`p-2 rounded-lg ${changeBg}`}>
          {stock.change >= 0 ? <ArrowUp className="w-5 h-5 text-green-400" /> : <ArrowDown className="w-5 h-5 text-red-400" />}
        </div>
      </div>

      <StrengthBar strength={stock.strength || 70} label="Signal" />
      
      <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-gray-400">Volume:</span>
          <span className="ml-1 font-semibold">{stock.volume}</span>
        </div>
        <div>
          <span className="text-gray-400">OI Chg:</span>
          <span className={`ml-1 font-semibold ${stock.oi_change?.includes('+') ? 'text-green-400' : 'text-red-400'}`}>
            {stock.oi_change || 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default function PatternMatrix() {
  const [patternType, setPatternType] = useState('open_equal_low');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [patternInfo, setPatternInfo] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [sortBy, setSortBy] = useState('strength'); // strength, change, volume
  const [showInfo, setShowInfo] = useState(true);

  useEffect(() => {
    fetchData();
  }, [patternType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Try both endpoints and merge data
      const [ohlcRes, momentumRes] = await Promise.allSettled([
        axios.get(`${API}/tools/ohlc-scanner?scan_type=${patternType}`),
        axios.get(`${API}/tools/momentum-matrix?scan_type=${patternType}`)
      ]);
      
      // Merge and deduplicate results
      const ohlcStocks = ohlcRes.status === 'fulfilled' ? (ohlcRes.value.data.stocks || []) : [];
      const momentumStocks = momentumRes.status === 'fulfilled' ? (momentumRes.value.data.stocks || []) : [];
      
      // Combine and deduplicate by symbol
      const combined = [...ohlcStocks, ...momentumStocks];
      const unique = Array.from(new Map(combined.map(s => [s.symbol, s])).values());
      
      setData(unique);
      setPatternInfo(ohlcRes.status === 'fulfilled' ? ohlcRes.value.data.pattern_info : momentumRes.value?.data?.pattern_info);
    } catch (error) {
      console.error('Error fetching pattern data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sort data
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      if (sortBy === 'strength') return (b.strength || 0) - (a.strength || 0);
      if (sortBy === 'change') return Math.abs(b.change || 0) - Math.abs(a.change || 0);
      return 0;
    });
  }, [data, sortBy]);

  const activePattern = PATTERN_TYPES.find(p => p.id === patternType);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${activePattern?.bgColor || 'from-blue-500/20 to-purple-500/20'}`}>
              {activePattern?.icon && <activePattern.icon className="w-6 h-6" style={{ color: activePattern.color }} />}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Pattern Matrix</h1>
              <p className="text-gray-400 text-sm">OHLC & Momentum Patterns for F&O Stocks</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className={`p-2 rounded-lg transition-colors ${showInfo ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 hover:bg-white/20'}`}
            >
              <Info className="w-5 h-5" />
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm"
            >
              <option value="strength">Sort by Strength</option>
              <option value="change">Sort by Change</option>
            </select>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 transition-opacity"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Pattern Type Selection */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 mb-6">
          {PATTERN_TYPES.map(pattern => (
            <button
              key={pattern.id}
              onClick={() => setPatternType(pattern.id)}
              className={`p-3 sm:p-4 rounded-xl border transition-all ${
                patternType === pattern.id 
                  ? `${pattern.borderColor} bg-gradient-to-br ${pattern.bgColor}` 
                  : 'border-white/10 bg-white/5 hover:border-white/30'
              }`}
            >
              <div className="flex items-center justify-center gap-1 sm:gap-2 mb-1">
                <pattern.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: pattern.color }} />
                <span className="font-bold text-xs sm:text-sm hidden sm:inline">{pattern.label}</span>
                <span className="font-bold text-xs sm:hidden">{pattern.shortLabel}</span>
              </div>
              <p className="text-[10px] text-gray-400 hidden sm:block text-center">{pattern.description}</p>
            </button>
          ))}
        </div>

        {/* Pattern Info Box */}
        {showInfo && (
          <div className={`p-4 rounded-xl border mb-6 bg-gradient-to-r ${activePattern?.bgColor} ${activePattern?.borderColor}`}>
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 mt-0.5" style={{ color: activePattern?.color }} />
              <div>
                <h3 className="font-bold text-lg mb-1">{activePattern?.label} Pattern</h3>
                <p className="text-sm text-gray-300 mb-2">{activePattern?.description}</p>
                <p className="text-sm">
                  <span className="text-gray-400">Trading Tip:</span>{' '}
                  <span className="text-white font-medium">{activePattern?.tradingTip}</span>
                </p>
                {patternInfo && (
                  <p className="text-xs text-gray-400 mt-2">
                    Found {data.length} stocks matching this pattern
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div className="grid grid-cols-3 gap-6">
          {/* Stock List */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-48 rounded-xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : sortedData.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sortedData.map((stock, idx) => (
                  <StockCard 
                    key={stock.symbol} 
                    stock={stock} 
                    onClick={setSelectedStock}
                    isSelected={selectedStock?.symbol === stock.symbol}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
                <p className="text-gray-400">No stocks found matching {activePattern?.label} pattern</p>
                <p className="text-gray-500 text-sm mt-2">Try a different pattern type</p>
              </div>
            )}
          </div>

          {/* Stock Chart */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              {selectedStock ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <h3 className="font-bold text-lg mb-3">{selectedStock.symbol} Chart</h3>
                  <AdvancedStockChart 
                    symbol={selectedStock.symbol} 
                    height={300}
                  />
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-400">Signal:</span>
                        <span className="ml-2 font-semibold">{selectedStock.signal}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Strength:</span>
                        <span className="ml-2 font-semibold">{selectedStock.strength || 70}%</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Day Range:</span>
                        <span className="ml-2 font-semibold">₹{selectedStock.low} - ₹{selectedStock.high}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Volume:</span>
                        <span className="ml-2 font-semibold">{selectedStock.volume}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
                  <Eye className="w-12 h-12 mx-auto mb-4 text-gray-500" />
                  <p className="text-gray-400">Select a stock to view chart</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
            <p className="text-xs text-gray-400">Bullish Signals</p>
            <p className="text-2xl font-bold text-green-400">
              {data.filter(s => s.signal?.includes('BULLISH')).length}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
            <p className="text-xs text-gray-400">Bearish Signals</p>
            <p className="text-2xl font-bold text-red-400">
              {data.filter(s => s.signal?.includes('BEARISH')).length}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
            <p className="text-xs text-gray-400">Breakout Expected</p>
            <p className="text-2xl font-bold text-yellow-400">
              {data.filter(s => s.signal?.includes('BREAKOUT') || s.signal?.includes('CONSOLIDATION')).length}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
            <p className="text-xs text-gray-400">High Strength (80+)</p>
            <p className="text-2xl font-bold text-blue-400">
              {data.filter(s => (s.strength || 0) >= 80).length}
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
