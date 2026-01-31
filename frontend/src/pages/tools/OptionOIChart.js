import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart2, RefreshCw, Info, Calendar } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, ReferenceLine, Cell } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Index options
const INDICES = [
  { value: 'NIFTY50', label: 'NIFTY 50' },
  { value: 'BANKNIFTY', label: 'BANK NIFTY' },
  { value: 'FINNIFTY', label: 'FIN NIFTY' },
];

export default function OptionOIChart() {
  const [data, setData] = useState({ strikes: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState('NIFTY50');
  const [selectedExpiry, setSelectedExpiry] = useState('');
  const [expiries, setExpiries] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedIndex, selectedExpiry]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = { index: selectedIndex };
      if (selectedExpiry) params.expiry = selectedExpiry;
      
      const response = await axios.get(`${API}/tools/option-oi-chart`, { params });
      setData(response.data);
      
      // Set expiries from response
      if (response.data.expiries && response.data.expiries.length > 0) {
        setExpiries(response.data.expiries);
        if (!selectedExpiry) setSelectedExpiry(response.data.expiries[0]);
      }
    } catch (error) {
      console.error('Error fetching OI data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter strikes to show only relevant ones (near ATM)
  const filteredStrikes = showAll ? data.strikes : (data.strikes || []).slice(0, 20);

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 rounded-lg border border-white/20" style={{ backgroundColor: 'rgba(17, 24, 39, 0.95)' }}>
          <p className="font-bold text-white mb-2">Strike: {label}</p>
          {payload.map((entry, idx) => (
            <p key={idx} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {(entry.value / 1000000).toFixed(2)}M
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const summary = data.summary || {};

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
              <BarChart2 className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{INDICES.find(i => i.value === selectedIndex)?.label} Option OI Chart</h1>
              <p className="text-gray-400 text-sm">Open Interest visualization by strike price</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Index Selector */}
            <select
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:border-emerald-500"
            >
              {INDICES.map(idx => (
                <option key={idx.value} value={idx.value} className="bg-gray-800">{idx.label}</option>
              ))}
            </select>
            
            {/* Expiry Selector */}
            {expiries.length > 0 && (
              <select
                value={selectedExpiry}
                onChange={(e) => setSelectedExpiry(e.target.value)}
                className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:border-emerald-500"
              >
                {expiries.map(exp => (
                  <option key={exp} value={exp} className="bg-gray-800">{exp}</option>
                ))}
              </select>
            )}
            
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
            <div className="text-2xl font-bold text-red-400">{summary.pcr?.toFixed(2) || '-'}</div>
            <div className="text-xs text-gray-400 mt-1">Put Call Ratio</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="text-2xl font-bold">{summary.max_pain || '-'}</div>
            <div className="text-xs text-gray-400 mt-1">Max Pain</div>
          </div>
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center">
            <div className="text-2xl font-bold text-blue-400">{summary.spot_price?.toFixed(2) || '-'}</div>
            <div className="text-xs text-gray-400 mt-1">Spot Price</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="text-2xl font-bold">{summary.future_price?.toFixed(0) || '-'}</div>
            <div className="text-xs text-gray-400 mt-1">Future Price</div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
            <div className="text-2xl font-bold text-emerald-400">{summary.lot_size || '-'}</div>
            <div className="text-xs text-gray-400 mt-1">Lot Size</div>
          </div>
        </div>

        {/* OI Chart */}
        <div className="p-6 rounded-2xl border border-white/10 mb-6" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              {selectedIndex} OI Chart ({selectedExpiry})
            </h3>
            <label className="flex items-center gap-2 text-sm text-gray-400">
              <input 
                type="checkbox" 
                checked={showAll} 
                onChange={(e) => setShowAll(e.target.checked)}
                className="rounded"
              />
              Show All
            </label>
          </div>
          
          {loading ? (
            <div className="flex items-center justify-center h-80">
              <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={filteredStrikes} layout="horizontal">
                <XAxis dataKey="strike" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis 
                  tick={{ fill: '#9ca3af', fontSize: 11 }} 
                  tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                {summary.spot_price && (
                  <ReferenceLine 
                    x={Math.round(summary.spot_price / 50) * 50} 
                    stroke="#60a5fa" 
                    strokeDasharray="3 3" 
                    label={{ value: `Spot ${summary.spot_price?.toFixed(0)}`, fill: '#60a5fa', fontSize: 10 }}
                  />
                )}
                <Bar dataKey="put_oi" name="Put OI" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="call_oi" name="Call OI" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* OI Change Chart */}
        <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <h3 className="font-bold mb-4">OI Change</h3>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={filteredStrikes}>
                <XAxis dataKey="strike" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={(val) => `${(val / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <ReferenceLine y={0} stroke="#4b5563" />
                <Bar dataKey="put_oi_change" name="Put OI Change" radius={[4, 4, 0, 0]}>
                  {filteredStrikes.map((entry, index) => (
                    <Cell key={index} fill={entry.put_oi_change >= 0 ? '#ef4444' : '#fca5a5'} />
                  ))}
                </Bar>
                <Bar dataKey="call_oi_change" name="Call OI Change" radius={[4, 4, 0, 0]}>
                  {filteredStrikes.map((entry, index) => (
                    <Cell key={index} fill={entry.call_oi_change >= 0 ? '#10b981' : '#6ee7b7'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p><strong>PCR &gt; 1:</strong> More puts = Bullish sentiment (support)</p>
              <p><strong>PCR &lt; 1:</strong> More calls = Bearish sentiment (resistance)</p>
              <p><strong>Max Pain:</strong> Strike where option writers have least losses</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
