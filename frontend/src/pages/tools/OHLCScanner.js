import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, TrendingDown, RefreshCw, Target, Layers, BarChart2, Info, ArrowUp, ArrowDown } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Scan types with descriptions
const SCAN_TYPES = [
  { id: 'open_equal_low', label: 'Open = Low', description: 'Bullish - Buyers in control', icon: TrendingUp, color: 'green' },
  { id: 'open_equal_high', label: 'Open = High', description: 'Bearish - Sellers in control', icon: TrendingDown, color: 'red' },
  { id: 'inside_bar', label: 'Inside Bar', description: 'Consolidation pattern', icon: Layers, color: 'yellow' },
  { id: 'outside_bar', label: 'Outside Bar', description: 'Engulfing/momentum', icon: BarChart2, color: 'purple' },
  { id: 'narrow_range', label: 'NR7', description: 'Narrow Range 7', icon: Target, color: 'blue' },
  { id: 'wide_range', label: 'WR7', description: 'Wide Range 7', icon: BarChart2, color: 'orange' },
];

// Signal badge component
const SignalBadge = ({ signal }) => {
  const colors = {
    'BULLISH': { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e' },
    'BEARISH': { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' },
    'NEUTRAL': { bg: 'rgba(156, 163, 175, 0.2)', text: '#9ca3af' },
    'CONSOLIDATION': { bg: 'rgba(234, 179, 8, 0.2)', text: '#eab308' },
    'BREAKOUT EXPECTED': { bg: 'rgba(59, 130, 246, 0.2)', text: '#3b82f6' },
  };
  const style = colors[signal] || colors['NEUTRAL'];
  return (
    <span className="px-2 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: style.bg, color: style.text }}>
      {signal}
    </span>
  );
};

// Strength bar component
const StrengthBar = ({ strength }) => {
  const getColor = () => {
    if (strength >= 80) return '#22c55e';
    if (strength >= 60) return '#84cc16';
    if (strength >= 40) return '#eab308';
    return '#ef4444';
  };
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${strength}%`, backgroundColor: getColor() }} />
      </div>
      <span className="text-xs font-bold" style={{ color: getColor() }}>{strength}</span>
    </div>
  );
};

export default function OHLCScanner() {
  const [scanType, setScanType] = useState('open_equal_low');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [patternInfo, setPatternInfo] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    fetchData();
  }, [scanType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/tools/ohlc-scanner?scan_type=${scanType}`);
      setData(response.data.stocks || []);
      setPatternInfo(response.data.pattern_info);
    } catch (error) {
      console.error('Error fetching OHLC scanner data:', error);
    } finally {
      setLoading(false);
    }
  };

  const activeScan = SCAN_TYPES.find(s => s.id === scanType);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-purple-500/20">
              <BarChart2 className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">OHLC Scanner</h1>
              <p className="text-gray-400 text-sm">Open High Open Low Pattern Scanner for Intraday Trading</p>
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

        {/* Scan Type Selector */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {SCAN_TYPES.map(scan => (
            <button
              key={scan.id}
              onClick={() => setScanType(scan.id)}
              className={`p-4 rounded-xl border transition-all ${
                scanType === scan.id
                  ? `border-${scan.color}-500/50 bg-${scan.color}-500/20`
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
              style={scanType === scan.id ? { 
                borderColor: scan.color === 'green' ? '#22c55e' : scan.color === 'red' ? '#ef4444' : scan.color === 'yellow' ? '#eab308' : scan.color === 'purple' ? '#a855f7' : scan.color === 'blue' ? '#3b82f6' : '#f97316',
                backgroundColor: scan.color === 'green' ? 'rgba(34, 197, 94, 0.2)' : scan.color === 'red' ? 'rgba(239, 68, 68, 0.2)' : scan.color === 'yellow' ? 'rgba(234, 179, 8, 0.2)' : scan.color === 'purple' ? 'rgba(168, 85, 247, 0.2)' : scan.color === 'blue' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(249, 115, 22, 0.2)'
              } : {}}
            >
              <scan.icon className={`w-5 h-5 mb-2 mx-auto`} style={{ 
                color: scan.color === 'green' ? '#22c55e' : scan.color === 'red' ? '#ef4444' : scan.color === 'yellow' ? '#eab308' : scan.color === 'purple' ? '#a855f7' : scan.color === 'blue' ? '#3b82f6' : '#f97316'
              }} />
              <p className="font-bold text-sm">{scan.label}</p>
              <p className="text-xs text-gray-400">{scan.description}</p>
            </button>
          ))}
        </div>

        {/* Pattern Info Box */}
        {patternInfo && (
          <div className="p-4 rounded-xl mb-6 border border-blue-500/30 bg-blue-500/10">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold text-blue-400 mb-1">{patternInfo.name}</p>
                <p className="text-gray-300 mb-2">{patternInfo.description}</p>
                <p className="text-gray-400"><strong>Strategy:</strong> {patternInfo.strategy}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Table */}
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">Symbol</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Pattern</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Signal</th>
                    <th className="text-center p-4 text-gray-400 font-medium">Strength</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Open</th>
                    <th className="text-right p-4 text-gray-400 font-medium">High</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Low</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Close</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Change %</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((stock, idx) => (
                    <tr 
                      key={stock.symbol || idx} 
                      className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                      onClick={() => setSelectedStock(stock.symbol)}
                    >
                      <td className="p-4 font-bold">{stock.symbol}</td>
                      <td className="p-4 text-center">
                        <span className="px-2 py-1 rounded bg-white/10 text-xs">{stock.pattern}</span>
                      </td>
                      <td className="p-4 text-center">
                        <SignalBadge signal={stock.signal} />
                      </td>
                      <td className="p-4 text-center">
                        <StrengthBar strength={stock.strength} />
                      </td>
                      <td className="p-4 text-right">₹{stock.open?.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-right text-green-400">₹{stock.high?.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-right text-red-400">₹{stock.low?.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-right">₹{stock.close?.toLocaleString('en-IN')}</td>
                      <td className={`p-4 text-right font-bold ${stock.change_pct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct?.toFixed(2)}%
                      </td>
                      <td className="p-4 text-right text-gray-400">
                        {stock.volume ? (stock.volume / 100000).toFixed(1) + 'L' : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && data.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              No stocks found matching this pattern today
            </div>
          )}
        </div>

        {/* Stats */}
        {!loading && data.length > 0 && (
          <div className="mt-4 text-sm text-gray-400 text-center">
            Found {data.length} stocks matching "{activeScan?.label}" pattern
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
