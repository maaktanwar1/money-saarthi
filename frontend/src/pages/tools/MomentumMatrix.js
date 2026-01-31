import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, TrendingUp, TrendingDown, Minus, RefreshCw, Zap, Activity, ArrowUpRight, ArrowDownRight, AlertTriangle } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

const scanTypes = [
  { id: 'open_equal_low', name: 'Open = Low', icon: TrendingUp, color: '#22c55e', desc: 'Bullish - Buyers control from open' },
  { id: 'open_equal_high', name: 'Open = High', icon: TrendingDown, color: '#ef4444', desc: 'Bearish - Sellers control from open' },
  { id: 'inside_bar', name: 'Inside Bar', icon: Minus, color: '#f59e0b', desc: 'Consolidation - Breakout expected' },
  { id: 'outside_bar', name: 'Outside Bar', icon: Zap, color: '#8b5cf6', desc: 'Momentum - Strong directional move' },
  { id: 'narrow_range', name: 'NR7', icon: Activity, color: '#06b6d4', desc: 'Narrow Range 7 - Volatility contraction' },
  { id: 'wide_range', name: 'WR7', icon: AlertTriangle, color: '#ec4899', desc: 'Wide Range 7 - Strong momentum' },
];

export default function MomentumMatrix() {
  const [scanType, setScanType] = useState('open_equal_low');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    fetchData();
  }, [scanType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/tools/momentum-matrix?scan_type=${scanType}`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching momentum matrix data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSignalColor = (signal) => {
    if (signal?.includes('BULLISH')) return 'text-green-400';
    if (signal?.includes('BEARISH')) return 'text-red-400';
    return 'text-yellow-400';
  };

  const getSignalBg = (signal) => {
    if (signal?.includes('BULLISH')) return 'bg-green-500/20 border-green-500/50';
    if (signal?.includes('BEARISH')) return 'bg-red-500/20 border-red-500/50';
    return 'bg-yellow-500/20 border-yellow-500/50';
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-rose-500/20 to-orange-500/20">
              <Target className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Momentum Matrix</h1>
              <p className="text-gray-400 text-sm">OHLC Pattern Scanner for F&O Stocks</p>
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

        {/* Scan Type Selection */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {scanTypes.map(scan => (
            <button
              key={scan.id}
              onClick={() => setScanType(scan.id)}
              className={`p-3 rounded-xl border transition-all ${
                scanType === scan.id 
                  ? 'border-rose-500/50 bg-rose-500/20' 
                  : 'border-white/10 bg-white/5 hover:border-white/30'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <scan.icon className="w-4 h-4" style={{ color: scan.color }} />
                <span className="font-bold text-sm">{scan.name}</span>
              </div>
              <p className="text-[10px] text-gray-400">{scan.desc}</p>
            </button>
          ))}
        </div>

        {/* Pattern Info Box */}
        {data?.pattern_info && (
          <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 mb-6">
            <h3 className="font-bold text-rose-400 mb-2">{data.pattern_info.name}</h3>
            <p className="text-sm text-gray-300 mb-2">{data.pattern_info.description}</p>
            <p className="text-xs text-gray-400"><span className="font-bold">Strategy:</span> {data.pattern_info.strategy}</p>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-rose-400" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm text-gray-400">
                Found <span className="font-bold text-white">{data?.count || 0}</span> stocks matching pattern
              </span>
            </div>

            {/* Results Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-4 text-sm font-medium text-gray-400">Symbol</th>
                      <th className="text-left p-4 text-sm font-medium text-gray-400">Pattern</th>
                      <th className="text-left p-4 text-sm font-medium text-gray-400">Signal</th>
                      <th className="text-right p-4 text-sm font-medium text-gray-400">LTP</th>
                      <th className="text-right p-4 text-sm font-medium text-gray-400">Change</th>
                      <th className="text-right p-4 text-sm font-medium text-gray-400">Open</th>
                      <th className="text-right p-4 text-sm font-medium text-gray-400">High</th>
                      <th className="text-right p-4 text-sm font-medium text-gray-400">Low</th>
                      <th className="text-right p-4 text-sm font-medium text-gray-400">Strength</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data?.stocks?.map((stock, idx) => (
                      <tr 
                        key={idx} 
                        className="hover:bg-white/5 transition-colors cursor-pointer"
                        onClick={() => setSelectedStock(stock.symbol)}
                      >
                        <td className="p-4">
                          <span className="font-bold">{stock.symbol}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-sm text-gray-300">{stock.pattern}</span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold border ${getSignalBg(stock.signal)} ${getSignalColor(stock.signal)}`}>
                            {stock.signal}
                          </span>
                        </td>
                        <td className="p-4 text-right font-medium">₹{stock.close?.toLocaleString('en-IN')}</td>
                        <td className="p-4 text-right">
                          <span className={`flex items-center justify-end gap-1 ${stock.change_pct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {stock.change_pct >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {stock.change_pct?.toFixed(2)}%
                          </span>
                        </td>
                        <td className="p-4 text-right text-gray-400">₹{stock.open?.toLocaleString('en-IN')}</td>
                        <td className="p-4 text-right text-gray-400">₹{stock.high?.toLocaleString('en-IN')}</td>
                        <td className="p-4 text-right text-gray-400">₹{stock.low?.toLocaleString('en-IN')}</td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-2 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all" 
                                style={{ 
                                  width: `${stock.strength}%`,
                                  backgroundColor: stock.strength > 70 ? '#22c55e' : stock.strength > 40 ? '#f59e0b' : '#ef4444'
                                }}
                              />
                            </div>
                            <span className="text-xs text-gray-400 w-8">{stock.strength}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Empty State */}
            {(!data?.stocks || data.stocks.length === 0) && (
              <div className="text-center p-12 text-gray-400">
                <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No stocks found matching this pattern</p>
                <p className="text-sm mt-2">Try a different scan type or check back during market hours</p>
              </div>
            )}
          </>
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
