import { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, RefreshCw, Check, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

export default function SwingScanner() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API}/scanners/swing`);
      // Handle both array and object responses
      const stockData = Array.isArray(response.data) ? response.data : (response.data?.stocks || []);
      setData(stockData);
    } catch (error) {
      console.error('Error fetching swing scanner:', error);
      setError('Failed to load swing scanner data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--theme-primary, #8b5cf6)', opacity: 0.2 }}>
              <Target className="w-6 h-6" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Swing Scanner</h1>
              <p className="text-gray-400 text-sm">Stocks above 50/200 EMA for swing trading opportunities</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
            style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}
            data-testid="refresh-swing"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-300">{error}</span>
          </div>
        )}

        {/* Info Card */}
        <div className="p-4 rounded-xl mb-6 border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <p className="text-sm text-gray-400">
            <strong className="text-white">Swing Trading Criteria:</strong> Price above both 50 EMA and 200 EMA indicates bullish momentum ideal for swing trades.
          </p>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
            </div>
          ) : data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">Symbol</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Price</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Change</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Signal</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Score</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Target</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((stock, idx) => {
                    const changeStr = stock.change || '0%';
                    const changePct = stock.change_pct || 0;
                    const isPositive = changePct > 0 || changeStr.includes('+');
                    const signalColor = stock.signal === 'BUY' || stock.signal === 'STRONG BUY' 
                      ? 'bg-green-500/20 text-green-400' 
                      : stock.signal === 'WATCH' 
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-gray-500/20 text-gray-400';
                    
                    return (
                      <tr 
                        key={stock.symbol || idx}
                        onClick={() => setSelectedStock(stock.symbol)}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                        data-testid={`swing-row-${stock.symbol}`}
                      >
                        <td className="p-4">
                          <div className="font-bold">{stock.symbol?.replace('.NS', '')}</div>
                          <div className="text-xs text-gray-500 truncate max-w-[150px]">{stock.name}</div>
                        </td>
                        <td className="p-4 text-right font-medium">{stock.price}</td>
                        <td className="p-4 text-right">
                          <span className="flex items-center justify-end gap-1" style={{ color: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)' }}>
                            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {stock.change}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${signalColor}`}>
                            {stock.signal}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-2 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all"
                                style={{ 
                                  width: `${stock.score || 0}%`,
                                  backgroundColor: (stock.score || 0) >= 70 ? '#22c55e' : (stock.score || 0) >= 50 ? '#eab308' : '#9ca3af'
                                }}
                              />
                            </div>
                            <span className="text-xs text-gray-400">{stock.score || 0}</span>
                          </div>
                        </td>
                        <td className="p-4 text-right" style={{ color: 'var(--theme-primary, #8b5cf6)' }}>
                          {stock.target}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400">
              <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No swing trade opportunities found</p>
              <p className="text-sm mt-2">Try refreshing or check back later</p>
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
