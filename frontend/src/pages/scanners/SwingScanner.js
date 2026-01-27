import { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, RefreshCw, Check } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

export default function SwingScanner() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/scanners/swing`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching swing scanner:', error);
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
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">Symbol</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Price</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Change</th>
                    <th className="text-center p-4 text-gray-400 font-medium">EMA Status</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Target</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Signal</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((stock, idx) => {
                    const changeStr = stock.change || '0%';
                    const isPositive = changeStr.includes('+') || (!changeStr.includes('-') && parseFloat(changeStr) > 0);
                    return (
                      <tr 
                        key={stock.symbol || idx}
                        onClick={() => setSelectedStock(stock.symbol)}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                        data-testid={`swing-row-${stock.symbol}`}
                      >
                        <td className="p-4 font-bold">{stock.symbol?.replace('.NS', '')}</td>
                        <td className="p-4 text-right">{stock.price}</td>
                        <td className="p-4 text-right" style={{ color: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)' }}>
                          {stock.change}
                        </td>
                        <td className="p-4 text-center">
                          {stock.ema_status && (
                            <span className="flex items-center justify-center gap-1">
                              <Check className="w-4 h-4" style={{ color: 'var(--theme-positive, #22c55e)' }} />
                              <span className="text-sm text-gray-400">{stock.ema_status}</span>
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right" style={{ color: 'var(--theme-primary, #8b5cf6)' }}>
                          {stock.target}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            stock.signal === 'BUY' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {stock.signal}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          {!loading && data.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              No swing trade opportunities found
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
