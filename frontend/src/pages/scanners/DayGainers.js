import { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, RefreshCw, Zap, Target, AlertTriangle, BarChart2 } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

// Signal badge component
const SignalBadge = ({ signal }) => {
  const getColor = () => {
    if (signal === 'STRONG BUY') return { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e' };
    if (signal === 'BUY') return { bg: 'rgba(132, 204, 22, 0.2)', text: '#84cc16' };
    if (signal === 'WATCH') return { bg: 'rgba(234, 179, 8, 0.2)', text: '#eab308' };
    if (signal === 'AVOID') return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' };
    return { bg: 'rgba(156, 163, 175, 0.2)', text: '#9ca3af' };
  };
  const colors = getColor();
  return (
    <span className="px-2 py-1 rounded-full text-xs font-bold" 
      style={{ backgroundColor: colors.bg, color: colors.text }}>
      {signal}
    </span>
  );
};

// Score bar component
const ScoreBar = ({ score }) => {
  const getColor = () => {
    if (score >= 70) return '#22c55e';
    if (score >= 50) return '#84cc16';
    if (score >= 30) return '#eab308';
    return '#ef4444';
  };
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" 
          style={{ width: `${score}%`, backgroundColor: getColor() }} />
      </div>
      <span className="text-xs font-bold" style={{ color: getColor() }}>{score}</span>
    </div>
  );
};

export default function DayGainers() {
  const [data, setData] = useState([]);
  const [nseGainers, setNseGainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);
  const [viewMode, setViewMode] = useState('fno'); // 'fno' or 'nse'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [fnoResponse, nseResponse] = await Promise.all([
        axios.get(`${API}/scanners/gainers`),
        axios.get(`${API}/nse/gainers-losers`).catch(() => ({ data: { gainers: [] } }))
      ]);
      setData(fnoResponse.data);
      setNseGainers(nseResponse.data?.gainers || []);
    } catch (error) {
      console.error('Error fetching day gainers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sort by day_trading_score
  const sortedData = [...data].sort((a, b) => (b.day_trading_score || 0) - (a.day_trading_score || 0));

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}>
              <TrendingUp className="w-6 h-6" style={{ color: '#22c55e' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Day Gainers Scanner</h1>
              <p className="text-gray-400 text-sm">F&O stocks with momentum - sorted by Day Trading Score</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all hover:bg-white/10"
            style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.08))' }}
            data-testid="refresh-gainers"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setViewMode('fno')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              viewMode === 'fno'
                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
            }`}
          >
            F&O Stocks (Analyzed)
          </button>
          <button
            onClick={() => setViewMode('nse')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              viewMode === 'nse'
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
            }`}
          >
            NSE NIFTY 50 Live
          </button>
        </div>

        {/* Score Legend */}
        {viewMode === 'fno' && (
        <div className="flex gap-4 mb-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-green-500" /> 70+ = Strong Buy
          </div>
          <div className="flex items-center gap-1">
            <Target className="w-3 h-3 text-lime-500" /> 50-69 = Buy
          </div>
          <div className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-yellow-500" /> 30-49 = Watch
          </div>
        </div>
        )}

        {/* NSE Live Gainers Table */}
        {viewMode === 'nse' && (
          <div className="rounded-2xl border border-white/10 overflow-hidden mb-6" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-4 text-gray-400 font-medium">#</th>
                      <th className="text-left p-4 text-gray-400 font-medium">Symbol</th>
                      <th className="text-right p-4 text-gray-400 font-medium">LTP</th>
                      <th className="text-right p-4 text-gray-400 font-medium">Change</th>
                      <th className="text-right p-4 text-gray-400 font-medium">% Change</th>
                      <th className="text-right p-4 text-gray-400 font-medium">Volume</th>
                      <th className="text-right p-4 text-gray-400 font-medium">52W High</th>
                      <th className="text-right p-4 text-gray-400 font-medium">52W Low</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nseGainers.map((stock, idx) => (
                      <tr 
                        key={stock.symbol || idx}
                        onClick={() => setSelectedStock(stock.symbol)}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <td className="p-4 text-gray-500">{idx + 1}</td>
                        <td className="p-4 font-bold">{stock.symbol}</td>
                        <td className="p-4 text-right">₹{stock.lastPrice?.toLocaleString('en-IN')}</td>
                        <td className="p-4 text-right font-bold text-green-400">
                          +₹{stock.change?.toFixed(2)}
                        </td>
                        <td className="p-4 text-right font-bold text-green-400">
                          +{stock.pChange?.toFixed(2)}%
                        </td>
                        <td className="p-4 text-right text-gray-400">
                          {stock.totalTradedVolume?.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4 text-right text-emerald-400">
                          ₹{stock.yearHigh?.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4 text-right text-orange-400">
                          ₹{stock.yearLow?.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {!loading && nseGainers.length === 0 && (
              <div className="p-12 text-center text-gray-400">
                No NSE gainers data available
              </div>
            )}
          </div>
        )}

        {/* F&O Table */}
        {viewMode === 'fno' && (
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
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
                    <th className="text-center p-4 text-gray-400 font-medium">Score</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Signal</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Reasons</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedData.map((stock, idx) => (
                    <tr 
                      key={stock.symbol || idx}
                      onClick={() => setSelectedStock(stock.symbol)}
                      className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                      data-testid={`gainer-row-${stock.symbol}`}
                    >
                      <td className="p-4 font-bold">{stock.symbol?.replace('.NS', '')}</td>
                      <td className="p-4 text-right">₹{stock.price?.toFixed(2)}</td>
                      <td className="p-4 text-right font-bold" style={{ color: '#22c55e' }}>
                        {stock.change}
                      </td>
                      <td className="p-4 text-right text-gray-400">
                        {stock.volume ? (stock.volume / 1000000).toFixed(2) + 'M' : '-'}
                      </td>
                      <td className="p-4 text-right">
                        <span className={stock.volume_ratio > 1.5 ? 'text-green-400 font-bold' : 'text-gray-400'}>
                          {stock.volume_ratio ? stock.volume_ratio.toFixed(1) + 'x' : '-'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <ScoreBar score={stock.day_trading_score || 0} />
                      </td>
                      <td className="p-4 text-center">
                        <SignalBadge signal={stock.signal || 'WATCH'} />
                      </td>
                      <td className="p-4 text-left">
                        <div className="flex flex-wrap gap-1">
                          {(stock.signals || []).slice(0, 3).map((s, i) => (
                            <span key={i} className="px-2 py-0.5 rounded text-xs bg-white/10 text-gray-300">
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {!loading && data.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              No gainers found - market may be closed or no momentum today
            </div>
          )}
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
    </PageLayout>
  );
}
