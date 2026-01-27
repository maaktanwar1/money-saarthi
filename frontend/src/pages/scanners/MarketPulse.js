import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, RefreshCw, TrendingUp, TrendingDown, Zap, Flame, Target, Eye, Info } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

// Signal badge with colors
const SignalBadge = ({ signal }) => {
  const getConfig = () => {
    if (signal === 'HOT BUY') return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', icon: Flame };
    if (signal === 'BUY') return { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e', icon: TrendingUp };
    if (signal === 'SELL') return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', icon: TrendingDown };
    if (signal === 'HOT SELL') return { bg: 'rgba(239, 68, 68, 0.3)', text: '#ef4444', icon: Flame };
    return { bg: 'rgba(156, 163, 175, 0.2)', text: '#9ca3af', icon: Eye };
  };
  const config = getConfig();
  const Icon = config.icon;
  return (
    <span className="px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 inline-flex" 
      style={{ backgroundColor: config.bg, color: config.text }}>
      <Icon className="w-3 h-3" />
      {signal}
    </span>
  );
};

// Pulse score bar
const PulseScoreBar = ({ score }) => {
  const getColor = () => {
    if (score >= 80) return '#ef4444'; // Hot
    if (score >= 60) return '#f97316'; // Warm
    if (score >= 40) return '#eab308'; // Moderate
    return '#22c55e'; // Cool
  };
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" 
          style={{ width: `${score}%`, backgroundColor: getColor() }} />
      </div>
      <span className="text-xs font-bold w-8" style={{ color: getColor() }}>{score}</span>
    </div>
  );
};

export default function MarketPulse() {
  const [data, setData] = useState({ hot_stocks: [], bullish: [], bearish: [], all: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);
  const [filter, setFilter] = useState('hot');

  useEffect(() => {
    fetchData();
    // Auto refresh every 2 minutes
    const interval = setInterval(fetchData, 120000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/scanners/market-pulse`);
      // Handle both new structured and old array format
      if (Array.isArray(response.data)) {
        // Old format - convert to new
        const all = response.data;
        setData({
          hot_stocks: all.filter(s => s.pulse_score >= 70 || s.signal?.includes('HOT')),
          bullish: all.filter(s => s.change_pct > 0),
          bearish: all.filter(s => s.change_pct < 0),
          all: all,
          summary: { total_scanned: all.length }
        });
      } else {
        setData(response.data);
      }
    } catch (error) {
      console.error('Error fetching market pulse:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get filtered stocks
  const getFilteredStocks = () => {
    switch(filter) {
      case 'hot': return data.hot_stocks || [];
      case 'bullish': return data.bullish || [];
      case 'bearish': return data.bearish || [];
      default: return data.all || [];
    }
  };

  const filteredStocks = getFilteredStocks();
  const summary = data.summary || {};

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-pink-500/20 to-rose-500/20">
              <Activity className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Market Pulse Scanner</h1>
              <p className="text-gray-400 text-sm">Real-time momentum detection with pulse scoring</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Summary Stats */}
        {summary.total_scanned && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="text-gray-400 text-xs mb-1">Scanned</div>
              <div className="text-2xl font-bold">{summary.total_scanned}</div>
            </div>
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              <div className="text-red-400 text-xs mb-1 flex items-center gap-1"><Flame className="w-3 h-3" /> Hot Stocks</div>
              <div className="text-2xl font-bold text-red-400">{(data.hot_stocks || []).length}</div>
            </div>
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
              <div className="text-green-400 text-xs mb-1 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Bullish</div>
              <div className="text-2xl font-bold text-green-400">{(data.bullish || []).length}</div>
            </div>
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              <div className="text-red-400 text-xs mb-1 flex items-center gap-1"><TrendingDown className="w-3 h-3" /> Bearish</div>
              <div className="text-2xl font-bold text-red-400">{(data.bearish || []).length}</div>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-pink-500/30 bg-pink-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-pink-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-medium text-pink-400 mb-1">Pulse Score Algorithm</p>
              <p><strong>Score 70+:</strong> HOT stock - High momentum + Volume spike + Technical strength</p>
              <p><strong>Score 50-69:</strong> Active momentum - Worth monitoring</p>
              <p><strong>Score &lt;50:</strong> Low pulse - No significant activity</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <button 
            onClick={() => setFilter('hot')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${filter === 'hot' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            <Flame className="w-4 h-4" /> Hot ({(data.hot_stocks || []).length})
          </button>
          <button 
            onClick={() => setFilter('bullish')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${filter === 'bullish' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            <TrendingUp className="w-4 h-4" /> Bullish ({(data.bullish || []).length})
          </button>
          <button 
            onClick={() => setFilter('bearish')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${filter === 'bearish' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            <TrendingDown className="w-4 h-4" /> Bearish ({(data.bearish || []).length})
          </button>
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            All ({(data.all || []).length})
          </button>
        </div>

        {/* Stock Table */}
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="w-8 h-8 animate-spin text-pink-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">Symbol</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Price</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Change</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Volume</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Vol Ratio</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Pulse Score</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Signal</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock, idx) => {
                    // Handle change - can be string "+4.82%" or number or change_value
                    let change = stock.change_value || stock.change_pct || 0;
                    if (typeof change === 'string') {
                      change = parseFloat(change.replace('%', '').replace('+', '')) || 0;
                    }
                    const isPositive = change > 0;
                    
                    // Handle price - can be string "₹149.33" or number
                    let priceDisplay = stock.price;
                    if (typeof priceDisplay === 'string') {
                      priceDisplay = priceDisplay; // Already formatted
                    } else if (typeof priceDisplay === 'number') {
                      priceDisplay = `₹${priceDisplay.toFixed(2)}`;
                    } else {
                      priceDisplay = '-';
                    }
                    
                    // Handle volume - can be string "66.1M" or number
                    let volumeDisplay = stock.volume;
                    if (typeof volumeDisplay === 'string') {
                      volumeDisplay = volumeDisplay;
                    } else if (typeof volumeDisplay === 'number') {
                      volumeDisplay = (volumeDisplay / 1000000).toFixed(2) + 'M';
                    } else {
                      volumeDisplay = '-';
                    }
                    
                    // Handle volume_ratio - can be string "5.1x" or number
                    let volRatioDisplay = stock.volume_ratio;
                    let volRatioNum = 0;
                    if (typeof volRatioDisplay === 'string') {
                      volRatioNum = parseFloat(volRatioDisplay.replace('x', '')) || 0;
                    } else if (typeof volRatioDisplay === 'number') {
                      volRatioNum = volRatioDisplay;
                      volRatioDisplay = volRatioDisplay.toFixed(1) + 'x';
                    } else {
                      volRatioDisplay = '-';
                    }
                    
                    return (
                      <tr 
                        key={stock.symbol || idx}
                        onClick={() => setSelectedStock(stock.symbol)}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <td className="p-4 font-bold">{stock.symbol?.replace('.NS', '')}</td>
                        <td className="p-4 text-right">{priceDisplay}</td>
                        <td className="p-4 text-right font-bold" style={{ color: isPositive ? '#22c55e' : '#ef4444' }}>
                          {isPositive ? '+' : ''}{change.toFixed(2)}%
                        </td>
                        <td className="p-4 text-right text-gray-400">
                          {volumeDisplay}
                        </td>
                        <td className="p-4 text-right">
                          <span className={volRatioNum > 1.5 ? 'text-yellow-400 font-bold' : 'text-gray-400'}>
                            {volRatioDisplay}
                          </span>
                        </td>
                        <td className="p-4">
                          <PulseScoreBar score={stock.pulse_score || 0} />
                        </td>
                        <td className="p-4 text-center">
                          <SignalBadge signal={stock.signal || 'NEUTRAL'} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filteredStocks.length === 0 && (
            <div className="text-center py-12">
              <Activity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-400">No stocks in this category</h3>
              <p className="text-sm text-gray-500 mt-2">Try a different filter</p>
            </div>
          )}
        </div>

        {selectedStock && (
          <AdvancedStockChart 
            symbol={selectedStock} 
            onClose={() => setSelectedStock(null)}
            darkMode={true}
          />
        )}
      </div>
    </PageLayout>
  );
}
