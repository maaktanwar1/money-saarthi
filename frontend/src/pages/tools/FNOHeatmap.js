import { useState, useEffect } from 'react';
import axios from 'axios';
import { Grid3X3, RefreshCw, Filter, TrendingUp, TrendingDown, Info } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Color scale for heatmap - Dark theme compatible
const getColor = (value, type) => {
  if (type === 'price' || type === 'oi') {
    if (value >= 3) return { bg: '#166534', text: '#fff' };      // Dark green
    if (value >= 2) return { bg: '#22c55e', text: '#fff' };      // Green
    if (value >= 1) return { bg: 'rgba(34, 197, 94, 0.4)', text: '#22c55e' };   // Green transparent
    if (value >= 0) return { bg: 'rgba(34, 197, 94, 0.2)', text: '#4ade80' };   // Light green transparent
    if (value >= -1) return { bg: 'rgba(239, 68, 68, 0.2)', text: '#f87171' };  // Light red transparent
    if (value >= -2) return { bg: 'rgba(239, 68, 68, 0.4)', text: '#ef4444' };  // Red transparent
    if (value >= -3) return { bg: '#ef4444', text: '#fff' };     // Red
    return { bg: '#991b1b', text: '#fff' };                       // Dark red
  }
  // Volume - always shades of purple
  if (value >= 100) return { bg: '#7c3aed', text: '#fff' };
  if (value >= 50) return { bg: 'rgba(139, 92, 246, 0.7)', text: '#fff' };
  if (value >= 20) return { bg: 'rgba(167, 139, 250, 0.5)', text: '#a78bfa' };
  return { bg: 'rgba(167, 139, 250, 0.2)', text: '#c4b5fd' };
};

export default function FNOHeatmap() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [viewMode, setViewMode] = useState('price'); // price, oi, volume

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API}/tools/fno-heatmap`);
      setStocks(response.data.stocks || response.data || []);
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      setError('Failed to load heatmap data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Get value based on view mode
  const getValue = (stock) => {
    switch (viewMode) {
      case 'price': return stock.price_change || stock.change_pct || 0;
      case 'oi': return stock.oi_change || 0;
      case 'volume': return stock.volume_change || 0;
      default: return 0;
    }
  };

  // Sort stocks by absolute value
  const sortedStocks = [...stocks].sort((a, b) => Math.abs(getValue(b)) - Math.abs(getValue(a)));

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500/20 to-orange-500/20">
              <Grid3X3 className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">F&O Heatmap</h1>
              <p className="text-gray-400 text-sm">Visual snapshot of F&O stock movements</p>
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

        {/* View Mode Tabs */}
        <div className="flex gap-2 mb-6">
          <button 
            onClick={() => setViewMode('price')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${viewMode === 'price' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            Price
          </button>
          <button 
            onClick={() => setViewMode('oi')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${viewMode === 'oi' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            OI
          </button>
          <button 
            onClick={() => setViewMode('volume')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${viewMode === 'volume' ? 'bg-amber-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            Volume
          </button>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-amber-500/30 bg-amber-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p><strong>Price:</strong> Shows % price change - Green (positive) / Red (negative)</p>
              <p><strong>OI:</strong> Shows % Open Interest change - Build up vs Unwinding</p>
              <p><strong>Volume:</strong> Shows relative volume compared to average</p>
            </div>
          </div>
        </div>

        {/* Heatmap Grid */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-amber-400" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-12 rounded-xl bg-red-500/10 border border-red-500/30">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={fetchData}
              className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : stocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <p className="text-amber-400">No heatmap data available</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-1">
            {sortedStocks.map((stock, idx) => {
              const value = getValue(stock);
              const colors = getColor(value, viewMode);
              return (
                <div
                  key={stock.symbol || idx}
                  onClick={() => setSelectedStock(stock.symbol)}
                  className="aspect-square p-2 rounded-lg cursor-pointer transition-all hover:scale-105 hover:z-10 flex flex-col items-center justify-center text-center"
                  style={{ backgroundColor: colors.bg, color: colors.text }}
                >
                  <div className="font-bold text-xs truncate w-full">{stock.symbol?.replace('.NS', '')}</div>
                  <div className="text-[10px] mt-0.5">P {value >= 0 ? '+' : ''}{(stock.price_change || stock.change_pct || 0).toFixed(2)}%</div>
                  <div className="text-[10px]">OI: {stock.oi_change >= 0 ? '+' : ''}{(stock.oi_change || 0).toFixed(2)}%</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="mt-6 p-4 rounded-xl bg-slate-800/50 border border-white/10">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <div className="flex gap-1">
                <span className="w-6 h-4 rounded" style={{ backgroundColor: '#166534' }}></span>
                <span className="w-6 h-4 rounded" style={{ backgroundColor: '#22c55e' }}></span>
                <span className="w-6 h-4 rounded" style={{ backgroundColor: 'rgba(34, 197, 94, 0.4)' }}></span>
                <span className="w-6 h-4 rounded" style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}></span>
              </div>
              <span className="text-xs text-gray-400">Positive</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-red-400" />
              <div className="flex gap-1">
                <span className="w-6 h-4 rounded" style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)' }}></span>
                <span className="w-6 h-4 rounded" style={{ backgroundColor: 'rgba(239, 68, 68, 0.4)' }}></span>
                <span className="w-6 h-4 rounded" style={{ backgroundColor: '#ef4444' }}></span>
                <span className="w-6 h-4 rounded" style={{ backgroundColor: '#991b1b' }}></span>
              </div>
              <span className="text-xs text-gray-400">Negative</span>
            </div>
          </div>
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
