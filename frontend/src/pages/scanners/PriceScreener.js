import { useState, useEffect } from 'react';
import axios from 'axios';
import { Filter, RefreshCw, TrendingUp, TrendingDown, ArrowUpCircle, ArrowDownCircle, Star, BarChart3, Info, Grid, List } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Screener categories
const SCREENER_CATEGORIES = [
  { id: 'price', label: 'Price', icon: TrendingUp, color: '#3b82f6' },
  { id: 'fundamental', label: 'Fundamental', icon: BarChart3, color: '#8b5cf6' },
  { id: 'volume', label: 'Volume & Delivery', icon: Filter, color: '#f59e0b' },
  { id: 'technical', label: 'Studies & Indicators', icon: Star, color: '#10b981' },
];

// Price screeners
const PRICE_SCREENERS = [
  { id: 'price_above_prev_high', label: 'Price Above Previous Day High', icon: ArrowUpCircle, color: '#22c55e', description: 'Stocks trading above their previous day high' },
  { id: 'price_below_prev_low', label: 'Price Below Previous Day Low', icon: ArrowDownCircle, color: '#ef4444', description: 'Stocks trading below their previous day low' },
  { id: 'opening_at_high', label: 'Opening at High', icon: TrendingUp, color: '#22c55e', description: 'Stocks that opened at their day high' },
  { id: 'opening_at_low', label: 'Opening at Low', icon: TrendingDown, color: '#ef4444', description: 'Stocks that opened at their day low' },
  { id: 'outperforming_nifty', label: 'Outperforming Nifty 50', icon: TrendingUp, color: '#3b82f6', description: 'Stocks outperforming Nifty 50 today' },
  { id: 'underperforming_nifty', label: 'Underperforming Nifty 50', icon: TrendingDown, color: '#f97316', description: 'Stocks underperforming Nifty 50 today' },
  { id: '52_week_high', label: '52 Week High', icon: ArrowUpCircle, color: '#10b981', description: 'Stocks at 52 week high' },
  { id: '52_week_low', label: '52 Week Low', icon: ArrowDownCircle, color: '#dc2626', description: 'Stocks at 52 week low' },
];

export default function PriceScreener() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('price');
  const [selectedScreener, setSelectedScreener] = useState(PRICE_SCREENERS[0]);
  const [viewMode, setViewMode] = useState('list'); // list or grid

  useEffect(() => {
    fetchData();
  }, [selectedScreener]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/scanners/price-screener`, { 
        params: { type: selectedScreener.id } 
      });
      setStocks(response.data.stocks || response.data || []);
    } catch (error) {
      console.error('Error fetching screener data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-indigo-500/20">
              <Filter className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Price Stock Screener</h1>
              <p className="text-gray-400 text-sm">Find stocks based on price patterns and movements</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'}`}
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors ml-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
          {SCREENER_CATEGORIES.map(cat => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap border ${
                  selectedCategory === cat.id 
                    ? 'text-white border-white/30' 
                    : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                }`}
                style={selectedCategory === cat.id ? { backgroundColor: cat.color + '30', borderColor: cat.color + '50' } : {}}
              >
                <Icon className="w-5 h-5" style={{ color: selectedCategory === cat.id ? cat.color : undefined }} />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Info */}
        <div className="p-4 rounded-xl mb-6 border border-blue-500/30 bg-blue-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              The price of an asset provides essential insights into market sentiment and trend strength. 
              By closely analyzing price movements alongside other technical indicators, you can predict future momentum and make informed trading decisions.
            </div>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Screener Sidebar */}
          <div className="w-72 flex-shrink-0">
            <div className="p-4 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <h3 className="font-bold text-sm text-gray-400 mb-3 flex items-center gap-2">
                <Filter className="w-4 h-4" /> Daily Screeners
              </h3>
              <div className="space-y-1">
                {PRICE_SCREENERS.map(screener => {
                  const Icon = screener.icon;
                  const isActive = selectedScreener.id === screener.id;
                  return (
                    <button
                      key={screener.id}
                      onClick={() => setSelectedScreener(screener)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all ${
                        isActive 
                          ? 'bg-blue-500/20 border border-blue-500/30' 
                          : 'hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-5 h-5" style={{ color: screener.color }} />
                      <span className={`text-sm ${isActive ? 'text-white font-medium' : 'text-gray-400'}`}>
                        {screener.label}
                      </span>
                      <RefreshCw className="w-3 h-3 text-gray-600 ml-auto" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              {/* Selected Screener Header */}
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: selectedScreener.color + '20' }}>
                  <selectedScreener.icon className="w-5 h-5" style={{ color: selectedScreener.color }} />
                </div>
                <div>
                  <h2 className="font-bold text-lg">{selectedScreener.label}</h2>
                  <p className="text-sm text-gray-400">{selectedScreener.description}</p>
                </div>
                <span className="ml-auto px-3 py-1 rounded-full text-xs font-bold bg-white/10">
                  {stocks.length} stocks
                </span>
              </div>

              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <RefreshCw className="w-8 h-8 animate-spin text-blue-400" />
                </div>
              ) : viewMode === 'list' ? (
                /* List View */
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left p-3 text-gray-400 font-medium text-sm">Symbol</th>
                        <th className="text-right p-3 text-gray-400 font-medium text-sm">Price</th>
                        <th className="text-right p-3 text-gray-400 font-medium text-sm">Prev High</th>
                        <th className="text-right p-3 text-gray-400 font-medium text-sm">High</th>
                        <th className="text-right p-3 text-gray-400 font-medium text-sm">Volume</th>
                        <th className="text-right p-3 text-gray-400 font-medium text-sm">M.Cap (Cr)</th>
                        <th className="text-center p-3 text-gray-400 font-medium text-sm">Watchlist</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stocks.map((stock, idx) => (
                        <tr 
                          key={stock.symbol || idx}
                          onClick={() => setSelectedStock(stock.symbol)}
                          className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                        >
                          <td className="p-3">
                            <div className="font-bold">{stock.symbol?.replace('.NS', '')}</div>
                            <div className="text-xs text-gray-500">{stock.sector || stock.industry}</div>
                          </td>
                          <td className="p-3 text-right">
                            <div className="font-semibold">₹{(stock.price || stock.ltp || 0).toLocaleString()}</div>
                            <div className={`text-xs ${(stock.change_pct || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {(stock.change_pct || 0) >= 0 ? '+' : ''}{(stock.change_pct || 0).toFixed(2)}%
                            </div>
                          </td>
                          <td className="p-3 text-right text-gray-400">{stock.prev_high?.toLocaleString() || '-'}</td>
                          <td className="p-3 text-right text-gray-400">{stock.high?.toLocaleString() || '-'}</td>
                          <td className="p-3 text-right text-gray-400">{(stock.volume / 1000).toFixed(0)}K</td>
                          <td className="p-3 text-right text-gray-400">{stock.market_cap?.toLocaleString() || '-'}</td>
                          <td className="p-3 text-center">
                            <button className="p-1 hover:bg-white/10 rounded-lg transition-colors">
                              <Star className="w-4 h-4 text-gray-500 hover:text-yellow-400" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Grid View */
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {stocks.map((stock, idx) => (
                    <div
                      key={stock.symbol || idx}
                      onClick={() => setSelectedStock(stock.symbol)}
                      className="p-4 rounded-xl border border-white/10 hover:border-white/20 cursor-pointer transition-all hover:scale-[1.02]"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold">{stock.symbol?.replace('.NS', '')}</span>
                        <Star className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="text-lg font-semibold">₹{(stock.price || stock.ltp || 0).toLocaleString()}</div>
                      <div className={`text-sm ${(stock.change_pct || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {(stock.change_pct || 0) >= 0 ? '+' : ''}{(stock.change_pct || 0).toFixed(2)}%
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!loading && stocks.length === 0 && (
                <div className="text-center py-12">
                  <Filter className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No stocks match this criteria</p>
                </div>
              )}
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
