import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PageLayout from '../../components/PageLayout';
import { Loader2, RefreshCcw, Calendar, Target, TrendingUp, TrendingDown, AlertTriangle, Zap, BarChart2 } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function ExpiryDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState('nifty');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/options/expiry-dashboard`);
      if (!response.ok) throw new Error('Failed to fetch expiry data');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Get selected index data
  const indexData = data?.[selectedIndex];
  const otherIndex = selectedIndex === 'nifty' ? 'banknifty' : 'nifty';
  const otherIndexData = data?.[otherIndex];

  return (
    <PageLayout>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Expiry Dashboard</h1>
              <p className="text-zinc-400 text-sm">Weekly expiry analysis & max pain levels</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              Refresh
            </button>
          </div>
        </div>

        {/* Index Toggle */}
        <div className="flex items-center gap-2 p-1 rounded-xl bg-white/5 w-fit">
          <button
            onClick={() => setSelectedIndex('nifty')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedIndex === 'nifty' 
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            NIFTY
          </button>
          <button
            onClick={() => setSelectedIndex('banknifty')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedIndex === 'banknifty' 
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            BANKNIFTY
          </button>
        </div>

        {/* Expiry Status Bar */}
        {data && (
          <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-zinc-500" />
              <span className="text-zinc-400 text-sm">Date:</span>
              <span className="text-white font-medium">{data.date} ({data.day_of_week})</span>
            </div>
            {data.is_expiry_day && (
              <span className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-semibold animate-pulse">
                🔥 EXPIRY DAY
              </span>
            )}
            <span className="text-xs text-zinc-500">Source: {data.source?.toUpperCase()}</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
            <button onClick={fetchData} className="ml-auto text-sm underline">Retry</button>
          </div>
        )}

        {/* Loading State */}
        {loading && !data && (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
          </div>
        )}

        {/* Main Dashboard */}
        {indexData && (
          <motion.div
            key={selectedIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {/* Spot Price */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20">
                <div className="text-xs text-zinc-500 mb-1">Spot Price</div>
                <div className="text-2xl font-bold text-white">₹{indexData.spot?.toLocaleString()}</div>
              </div>

              {/* ATM Strike */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-xs text-zinc-500 mb-1">ATM Strike</div>
                <div className="text-2xl font-bold text-violet-400">{indexData.atm_strike}</div>
              </div>

              {/* Max Pain */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border-2 border-yellow-500/30">
                <div className="flex items-center gap-1 text-xs text-yellow-500 mb-1">
                  <Target className="w-3 h-3" /> Max Pain
                </div>
                <div className="text-2xl font-bold text-yellow-400">{indexData.max_pain}</div>
                <div className="text-xs mt-1">
                  {indexData.max_pain > indexData.spot ? (
                    <span className="text-green-400">+{((indexData.max_pain - indexData.spot) / indexData.spot * 100).toFixed(2)}%</span>
                  ) : (
                    <span className="text-red-400">{((indexData.max_pain - indexData.spot) / indexData.spot * 100).toFixed(2)}%</span>
                  )}
                </div>
              </div>

              {/* Support */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30">
                <div className="flex items-center gap-1 text-xs text-green-500 mb-1">
                  <TrendingUp className="w-3 h-3" /> Support
                </div>
                <div className="text-2xl font-bold text-green-400">{indexData.key_levels?.support}</div>
              </div>

              {/* Resistance */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-rose-500/10 border border-red-500/30">
                <div className="flex items-center gap-1 text-xs text-red-500 mb-1">
                  <TrendingDown className="w-3 h-3" /> Resistance
                </div>
                <div className="text-2xl font-bold text-red-400">{indexData.key_levels?.resistance}</div>
              </div>
            </div>

            {/* Expected Range */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Expected Range Today
              </h3>
              <div className="flex items-center justify-center gap-6">
                <div className="text-center">
                  <div className="text-xs text-zinc-500">Low</div>
                  <div className="text-xl font-bold text-red-400">{indexData.expected_range?.low?.toLocaleString()}</div>
                </div>
                <div className="flex-1 h-3 rounded-full bg-gradient-to-r from-red-500/30 via-yellow-500/30 to-green-500/30 relative max-w-md">
                  {indexData.expected_range?.low && indexData.expected_range?.high && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-lg border-2 border-violet-500"
                      style={{ 
                        left: `${Math.min(100, Math.max(0, ((indexData.spot - indexData.expected_range?.low) / (indexData.expected_range?.high - indexData.expected_range?.low) * 100)))}%` 
                      }}
                    />
                  )}
                </div>
                <div className="text-center">
                  <div className="text-xs text-zinc-500">High</div>
                  <div className="text-xl font-bold text-green-400">{indexData.expected_range?.high?.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* PCR Data Table */}
            {indexData.pcr_data && indexData.pcr_data.length > 0 && (
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-hidden">
                <div className="p-4 border-b border-white/[0.06]">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-violet-400" /> OI Analysis by Strike
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-zinc-500">
                        <th className="p-3 text-center">Strike</th>
                        <th className="p-3 text-right">Call OI (L)</th>
                        <th className="p-3 text-right">Put OI (L)</th>
                        <th className="p-3 text-center">PCR</th>
                        <th className="p-3 text-center">Sentiment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {indexData.pcr_data.map((row, i) => (
                        <tr 
                          key={i} 
                          className={`border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${
                            row.is_atm ? 'bg-yellow-500/10' : ''
                          }`}
                        >
                          <td className="p-3 text-center font-semibold text-white">
                            {row.strike}
                            {row.is_atm && (
                              <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded bg-yellow-500/30 text-yellow-400">ATM</span>
                            )}
                          </td>
                          <td className="p-3 text-right text-red-400">{row.ce_oi_lakh?.toFixed(1) || '-'}</td>
                          <td className="p-3 text-right text-green-400">{row.pe_oi_lakh?.toFixed(1) || '-'}</td>
                          <td className={`p-3 text-center font-semibold ${row.pcr > 1 ? 'text-green-400' : 'text-red-400'}`}>
                            {row.pcr?.toFixed(2)}
                          </td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              row.pcr > 1.2 ? 'bg-green-500/20 text-green-400' :
                              row.pcr < 0.8 ? 'bg-red-500/20 text-red-400' :
                              'bg-zinc-500/20 text-zinc-400'
                            }`}>
                              {row.pcr > 1.2 ? 'Bullish' : row.pcr < 0.8 ? 'Bearish' : 'Neutral'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Trading Tips */}
            {data.trading_tips && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> Trading Tips
                </h3>
                <ul className="space-y-2">
                  {data.trading_tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                      <span className="text-violet-400">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quick Comparison */}
            {otherIndexData && (
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <h3 className="text-xs text-zinc-500 mb-2">Quick Compare: {otherIndex.toUpperCase()}</h3>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <span className="text-zinc-400">Spot: <span className="text-white font-medium">₹{otherIndexData.spot?.toLocaleString()}</span></span>
                  <span className="text-zinc-400">Max Pain: <span className="text-yellow-400 font-medium">{otherIndexData.max_pain}</span></span>
                  <span className="text-zinc-400">Support: <span className="text-green-400 font-medium">{otherIndexData.key_levels?.support}</span></span>
                  <span className="text-zinc-400">Resistance: <span className="text-red-400 font-medium">{otherIndexData.key_levels?.resistance}</span></span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </PageLayout>
  );
}

export default ExpiryDashboard;
