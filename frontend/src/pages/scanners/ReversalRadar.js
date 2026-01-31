import { useState, useEffect } from 'react';
import axios from 'axios';
import { Radar, Lock, Play, RefreshCw, TrendingUp, TrendingDown, AlertTriangle, Target, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Signal badge component
const SignalBadge = ({ signal, color }) => (
  <span 
    className="px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap"
    style={{ backgroundColor: `${color}20`, color: color }}
  >
    {signal}
  </span>
);

// Score bar component
const ScoreBar = ({ score }) => {
  const getColor = () => {
    if (score >= 70) return '#22c55e';
    if (score >= 50) return '#84cc16';
    if (score >= 30) return '#eab308';
    return '#ef4444';
  };
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full transition-all" 
          style={{ width: `${score}%`, backgroundColor: getColor() }} />
      </div>
      <span className="text-xs font-bold" style={{ color: getColor() }}>{score}</span>
    </div>
  );
};

export default function ReversalRadar() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'bullish', 'bearish'

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API}/scanners/reversals`);
      setData(response.data);
    } catch (err) {
      console.error('Error fetching reversal data:', err);
      setError('Failed to fetch reversal data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isPremium = user?.is_paid || user?.is_admin || user?.has_free_access;

  // Get display data based on active tab
  const getDisplayData = () => {
    if (!data) return [];
    if (activeTab === 'bullish') return data.categories?.bullish_reversals || [];
    if (activeTab === 'bearish') return data.categories?.bearish_reversals || [];
    return data.all_reversals || [];
  };

  const displayData = getDisplayData();

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-fuchsia-500/20 to-pink-500/20">
              <Radar className="w-8 h-8 text-fuchsia-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                Reversal Radar
                <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded">LIVE</span>
              </h1>
              <p className="text-gray-400 text-sm">
                <Link to="#" className="text-blue-400 hover:underline flex items-center gap-1">
                  <Play className="w-3 h-3" /> How to use
                </Link>
              </p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all hover:bg-white/10"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Description */}
        <div className="p-4 rounded-xl border border-white/10 bg-white/5">
          <p className="text-gray-300">
            Find stocks showing reversal patterns on the daily timeframe. It pinpoints stocks that are shifting gears, 
            potentially flipping their trend direction – a goldmine for swing traders.
          </p>
        </div>

        {isPremium ? (
          <>
            {/* Summary Stats */}
            {data?.summary && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">Scanned</p>
                  <p className="text-2xl font-bold text-white">{data.summary.total_scanned}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">Reversals Found</p>
                  <p className="text-2xl font-bold text-fuchsia-400">{data.summary.reversals_found}</p>
                </div>
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                  <p className="text-gray-400 text-sm flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-green-500" /> Bullish
                  </p>
                  <p className="text-2xl font-bold text-green-400">{data.summary.bullish_count}</p>
                </div>
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <p className="text-gray-400 text-sm flex items-center gap-1">
                    <TrendingDown className="w-4 h-4 text-red-500" /> Bearish
                  </p>
                  <p className="text-2xl font-bold text-red-400">{data.summary.bearish_count}</p>
                </div>
              </div>
            )}

            {/* Tab Filters */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'all'
                    ? 'bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                All Reversals
              </button>
              <button
                onClick={() => setActiveTab('bullish')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                  activeTab === 'bullish'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" /> Bullish
              </button>
              <button
                onClick={() => setActiveTab('bearish')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                  activeTab === 'bearish'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                <ArrowDownRight className="w-4 h-4" /> Bearish
              </button>
            </div>

            {/* Data Table */}
            <div className="rounded-xl border border-white/10 overflow-hidden bg-white/5">
              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <RefreshCw className="w-8 h-8 animate-spin text-fuchsia-400" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <AlertTriangle className="w-12 h-12 text-yellow-500 mb-4" />
                  <p className="text-gray-400">{error}</p>
                  <button onClick={fetchData} className="mt-4 px-4 py-2 bg-fuchsia-500/20 text-fuchsia-400 rounded-lg hover:bg-fuchsia-500/30">
                    Retry
                  </button>
                </div>
              ) : displayData.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <Radar className="w-12 h-12 text-gray-600 mb-4" />
                  <p className="text-gray-400">No reversal patterns detected at this time.</p>
                  <p className="text-gray-500 text-sm mt-2">Check back later or refresh.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                        <th className="p-4">Stock</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Change</th>
                        <th className="p-4">Signal</th>
                        <th className="p-4">Score</th>
                        <th className="p-4">Patterns</th>
                        <th className="p-4">Target</th>
                        <th className="p-4">Stop Loss</th>
                        <th className="p-4">R:R</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayData.map((stock, idx) => (
                        <tr 
                          key={stock.symbol || idx} 
                          className="border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
                                style={{ 
                                  backgroundColor: stock.reversal_type?.includes('BULLISH') ? '#22c55e20' : '#ef444420',
                                  color: stock.reversal_type?.includes('BULLISH') ? '#22c55e' : '#ef4444'
                                }}>
                                {stock.reversal_type?.includes('BULLISH') ? '↑' : '↓'}
                              </div>
                              <div>
                                <p className="font-semibold text-white">{stock.symbol}</p>
                                <p className="text-gray-500 text-xs truncate max-w-[120px]">{stock.name}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-mono text-white">₹{stock.price?.toFixed(2)}</span>
                          </td>
                          <td className="p-4">
                            <span className={`font-semibold ${stock.change_pct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {stock.change}
                            </span>
                          </td>
                          <td className="p-4">
                            <SignalBadge signal={stock.reversal_type} color={stock.signal_color} />
                          </td>
                          <td className="p-4">
                            <ScoreBar score={stock.reversal_score} />
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {stock.signals?.slice(0, 2).map((sig, i) => (
                                <span key={i} className="text-xs px-2 py-0.5 bg-white/10 rounded text-gray-300">
                                  {sig}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1 text-green-400">
                              <Target className="w-3 h-3" />
                              <span className="font-mono">₹{stock.target?.toFixed(2)}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-mono text-red-400">₹{stock.stop_loss?.toFixed(2)}</span>
                          </td>
                          <td className="p-4">
                            <span className={`font-semibold ${stock.risk_reward >= 2 ? 'text-green-400' : stock.risk_reward >= 1.5 ? 'text-yellow-400' : 'text-gray-400'}`}>
                              {stock.risk_reward?.toFixed(1)}:1
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Methodology Info */}
            {data?.methodology && (
              <div className="p-4 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20">
                <h3 className="font-semibold text-fuchsia-400 mb-2">📊 {data.methodology.description}</h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  {data.methodology.factors?.map((factor, i) => (
                    <span key={i} className="text-xs px-2 py-1 bg-white/10 rounded text-gray-300">{factor}</span>
                  ))}
                </div>
                <p className="text-gray-400 text-sm">Best for: {data.methodology.best_for}</p>
              </div>
            )}
          </>
        ) : (
          /* Locked State for Non-Premium */
          <div className="relative rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 blur-sm pointer-events-none">
              <div className="space-y-3">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-600 rounded"></div>
                      <div className="h-4 w-24 bg-gray-600 rounded"></div>
                    </div>
                    <div className="flex gap-4">
                      <div className="h-4 w-16 bg-green-600/50 rounded"></div>
                      <div className="h-4 w-16 bg-red-600/50 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Link to="/pricing" className="flex items-center gap-2 px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-all">
                <Lock className="w-5 h-5" />
                Unlock Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
