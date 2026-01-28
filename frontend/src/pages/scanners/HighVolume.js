import { useState, useEffect } from 'react';
import axios from 'axios';
import { Zap, RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

// Signal badge with icon
const SignalBadge = ({ signal }) => {
  const getConfig = () => {
    if (signal === 'ACCUMULATION') return { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e', icon: TrendingUp };
    if (signal === 'DISTRIBUTION') return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', icon: TrendingDown };
    if (signal === 'BREAKOUT') return { bg: 'rgba(139, 92, 246, 0.2)', text: '#8b5cf6', icon: Zap };
    return { bg: 'rgba(156, 163, 175, 0.2)', text: '#9ca3af', icon: Activity };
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

// Volume ratio badge
const VolumeBadge = ({ ratio }) => {
  const getColor = () => {
    if (ratio >= 3) return { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' }; // Extreme
    if (ratio >= 2) return { bg: 'rgba(249, 115, 22, 0.2)', text: '#f97316' }; // Very High
    if (ratio >= 1.5) return { bg: 'rgba(234, 179, 8, 0.2)', text: '#eab308' }; // High
    return { bg: 'rgba(156, 163, 175, 0.2)', text: '#9ca3af' };
  };
  const colors = getColor();
  return (
    <span className="px-3 py-1 rounded-full text-sm font-bold" 
      style={{ backgroundColor: colors.bg, color: colors.text }}>
      {ratio?.toFixed(1)}x
    </span>
  );
};

export default function HighVolume() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);
  const [filter, setFilter] = useState('all'); // all, accumulation, distribution

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/scanners/high-volume`);
      // API returns object with all_high_volume array
      const stocks = response.data?.all_high_volume || response.data || [];
      setData(Array.isArray(stocks) ? stocks : []);
    } catch (error) {
      console.error('Error fetching high volume:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort data - ensure data is always an array
  const safeData = Array.isArray(data) ? data : [];
  const filteredData = safeData
    .filter(stock => {
      if (filter === 'all') return true;
      if (filter === 'accumulation') return stock.signal === 'ACCUMULATION';
      if (filter === 'distribution') return stock.signal === 'DISTRIBUTION';
      return true;
    })
    .sort((a, b) => (b.volume_ratio || 0) - (a.volume_ratio || 0));

  const accumCount = safeData.filter(s => s.signal === 'ACCUMULATION').length;
  const distCount = safeData.filter(s => s.signal === 'DISTRIBUTION').length;

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(139, 92, 246, 0.2)' }}>
              <Zap className="w-6 h-6" style={{ color: '#8b5cf6' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">High Volume Scanner</h1>
              <p className="text-gray-400 text-sm">Accumulation & Distribution detection via volume analysis</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all hover:bg-white/10"
            style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.08))' }}
            data-testid="refresh-volume"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4">
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-purple-500/20 text-purple-400' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            All ({data.length})
          </button>
          <button 
            onClick={() => setFilter('accumulation')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${filter === 'accumulation' ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            <TrendingUp className="w-4 h-4" /> Accumulation ({accumCount})
          </button>
          <button 
            onClick={() => setFilter('distribution')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${filter === 'distribution' ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            <TrendingDown className="w-4 h-4" /> Distribution ({distCount})
          </button>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mb-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> ACCUMULATION = High volume + Price Up (Smart money buying)
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span> DISTRIBUTION = High volume + Price Down (Smart money selling)
          </div>
        </div>

        {/* Table */}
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
                    <th className="text-right p-4 text-gray-400 font-medium">Avg Volume</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Vol Ratio</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Signal</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((stock, idx) => {
                    const change = stock.change_pct || 0;
                    const isPositive = change > 0;
                    return (
                      <tr 
                        key={stock.symbol || idx}
                        onClick={() => setSelectedStock(stock.symbol)}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                        data-testid={`volume-row-${stock.symbol}`}
                      >
                        <td className="p-4 font-bold">{stock.symbol?.replace('.NS', '')}</td>
                        <td className="p-4 text-right">₹{stock.price?.toFixed(2)}</td>
                        <td className="p-4 text-right font-bold" style={{ color: isPositive ? '#22c55e' : '#ef4444' }}>
                          {isPositive ? '+' : ''}{change?.toFixed(2)}%
                        </td>
                        <td className="p-4 text-right text-gray-300">
                          {stock.volume ? (stock.volume / 1000000).toFixed(2) + 'M' : '-'}
                        </td>
                        <td className="p-4 text-right text-gray-400">
                          {stock.avg_volume ? (stock.avg_volume / 1000000).toFixed(2) + 'M' : '-'}
                        </td>
                        <td className="p-4 text-center">
                          <VolumeBadge ratio={stock.volume_ratio} />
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
          
          {!loading && filteredData.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              No high volume stocks found for this filter
            </div>
          )}
        </div>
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
