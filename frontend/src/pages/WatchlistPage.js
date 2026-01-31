import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Star, RefreshCw, Plus, X, Trash2, Wifi, WifiOff } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import AdvancedStockChart from '../components/AdvancedStockChart';
import { useLivePrices, useWebSocketContext } from '../context/WebSocketContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Live price cell component
function LivePriceCell({ symbol, field, wsPrice, fallbackValue, isChangeField = false }) {
  const value = wsPrice?.[field] ?? fallbackValue;
  const isPositive = isChangeField ? (value || 0) >= 0 : true;
  
  if (value === null || value === undefined) return <span className="text-gray-400">-</span>;
  
  const color = isChangeField 
    ? (isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)')
    : 'inherit';
  
  const prefix = isChangeField && isPositive ? '+' : '';
  const formattedValue = typeof value === 'number' 
    ? (field === 'volume' 
        ? value.toLocaleString('en-IN') 
        : `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`)
    : value;
  
  return (
    <span 
      className={`transition-colors duration-300 ${wsPrice ? 'animate-pulse' : ''}`}
      style={{ color }}
    >
      {field === 'price' ? '' : prefix}{formattedValue}{field === 'change_pct' ? '%' : ''}
    </span>
  );
}

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [adding, setAdding] = useState(false);

  // Get WebSocket context - always call hooks unconditionally
  const wsContext = useWebSocketContext();

  // Get symbols for live price subscription
  const symbols = useMemo(() => 
    watchlist.map(s => s.symbol?.replace('.NS', '')).filter(Boolean),
    [watchlist]
  );

  // Subscribe to live prices for watchlist symbols - always call the hook
  const { prices: livePrices = {} } = useLivePrices(symbols);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/watchlist`, { withCredentials: true });
      setWatchlist(response.data);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async () => {
    if (!newSymbol.trim()) return;
    
    try {
      setAdding(true);
      const symbol = newSymbol.toUpperCase().endsWith('.NS') 
        ? newSymbol.toUpperCase() 
        : `${newSymbol.toUpperCase()}.NS`;
      
      await axios.post(`${API}/watchlist`, { symbol }, { withCredentials: true });
      setNewSymbol('');
      setShowAddModal(false);
      await fetchWatchlist();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      alert(error.response?.data?.detail || 'Failed to add stock');
    } finally {
      setAdding(false);
    }
  };

  const removeFromWatchlist = async (itemId) => {
    try {
      await axios.delete(`${API}/watchlist/${encodeURIComponent(itemId)}`, { withCredentials: true });
      await fetchWatchlist();
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--theme-secondary, #ec4899)', opacity: 0.2 }}>
              <Star className="w-6 h-6" style={{ color: 'var(--theme-secondary, #ec4899)' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Watchlist</h1>
              <p className="text-gray-400 text-sm">Track your favorite stocks</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
              data-testid="add-stock-btn"
            >
              <Plus className="w-4 h-4" />
              Add Stock
            </button>
            <button
              onClick={fetchWatchlist}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
              style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}
              data-testid="refresh-watchlist"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Live Status Indicator */}
        {wsContext?.isConnected && (
          <div className="mb-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
            <Wifi className="w-4 h-4" />
            <span>Live prices enabled - updating every 5 seconds</span>
          </div>
        )}

        {/* Watchlist Table */}
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
            </div>
          ) : watchlist.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">Symbol</th>
                    <th className="text-right p-4 text-gray-400 font-medium">
                      Price {wsContext?.isConnected && <span className="text-green-400 text-xs ml-1">● LIVE</span>}
                    </th>
                    <th className="text-right p-4 text-gray-400 font-medium">Change</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Change %</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Volume</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {watchlist.map((stock, idx) => {
                    const symbol = stock.symbol?.replace('.NS', '');
                    const wsPrice = livePrices[symbol];
                    const displayPrice = wsPrice?.price ?? stock.price;
                    const displayChange = wsPrice?.change ?? stock.change;
                    const displayChangePct = wsPrice?.change_pct ?? stock.change_percent;
                    const displayVolume = wsPrice?.volume ?? stock.volume;
                    const isPositive = (displayChange || 0) >= 0;
                    
                    return (
                      <tr 
                        key={stock.symbol || idx}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td 
                          className="p-4 font-bold cursor-pointer hover:text-purple-400 flex items-center gap-2"
                          onClick={() => setSelectedStock(stock.symbol)}
                          data-testid={`watchlist-row-${stock.symbol}`}
                        >
                          {symbol}
                          {wsPrice && (
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right font-medium">
                          ₹{displayPrice?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) || '-'}
                        </td>
                        <td className="p-4 text-right" style={{ 
                          color: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)' 
                        }}>
                          {isPositive ? '+' : ''}{displayChange?.toFixed(2) || '-'}
                        </td>
                        <td className="p-4 text-right" style={{ 
                          color: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)' 
                        }}>
                          {isPositive ? '+' : ''}{displayChangePct?.toFixed(2) || '-'}%
                        </td>
                        <td className="p-4 text-right text-gray-400">
                          {displayVolume?.toLocaleString('en-IN') || '-'}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => removeFromWatchlist(stock.id)}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                            data-testid={`remove-${stock.symbol}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Star className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400 mb-4">Your watchlist is empty</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 rounded-xl font-medium text-white"
                style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
              >
                Add Your First Stock
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Stock Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Add Stock to Watchlist</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Stock Symbol (NSE)</label>
                <input
                  type="text"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  placeholder="e.g., RELIANCE, TCS, INFY"
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  onKeyDown={(e) => e.key === 'Enter' && addToWatchlist()}
                  data-testid="new-symbol-input"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={addToWatchlist}
                  disabled={adding || !newSymbol.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
                  data-testid="confirm-add-btn"
                >
                  {adding ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                  Add
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-3 rounded-xl font-bold bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
