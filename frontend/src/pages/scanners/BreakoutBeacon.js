import { useState, useEffect } from 'react';
import axios from 'axios';
import { Rocket, Lock, Play, RefreshCw, TrendingUp, Zap, Target, AlertTriangle, BarChart2, ArrowUpRight } from 'lucide-react';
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

// Confidence meter
const ConfidenceMeter = ({ confidence }) => {
  const getColor = () => {
    if (confidence >= 80) return '#22c55e';
    if (confidence >= 60) return '#84cc16';
    if (confidence >= 40) return '#eab308';
    return '#ef4444';
  };
  return (
    <div className="flex items-center gap-1">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="w-1.5 h-3 rounded-sm"
            style={{
              backgroundColor: i <= Math.ceil(confidence / 20) ? getColor() : 'rgba(255,255,255,0.1)'
            }}
          />
        ))}
      </div>
      <span className="text-xs" style={{ color: getColor() }}>{confidence}%</span>
    </div>
  );
};

export default function BreakoutBeacon() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API}/scanners/breakouts`);
      setData(response.data);
    } catch (err) {
      console.error('Error fetching breakout data:', err);
      setError('Failed to fetch breakout data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isPremium = user?.is_paid || user?.is_admin || user?.has_free_access;

  // Get display data based on active tab
  const getDisplayData = () => {
    if (!data) return [];
    if (activeTab === 'strong') return data.categories?.strong_breakouts || [];
    if (activeTab === 'regular') return data.categories?.breakouts || [];
    if (activeTab === 'potential') return data.categories?.potential_breakouts || [];
    return data.all_breakouts || [];
  };

  const displayData = getDisplayData();

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20">
              <Rocket className="w-8 h-8 text-orange-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                Breakout Beacon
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
            With BREAKOUT BEACON, unleash massive gains! Spot stocks surging with momentum as big players pile in. 
            Perfect for traders craving quick wins with minimal risk. Don't miss out—grab your edge now!
          </p>
        </div>

        {isPremium ? (
          <>
            {/* Summary Stats */}
            {data?.summary && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">Scanned</p>
                  <p className="text-2xl font-bold text-white">{data.summary.total_scanned}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">Breakouts Found</p>
                  <p className="text-2xl font-bold text-orange-400">{data.summary.breakouts_found}</p>
                </div>
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                  <p className="text-gray-400 text-sm flex items-center gap-1">
                    <Zap className="w-4 h-4 text-green-500" /> Strong
                  </p>
                  <p className="text-2xl font-bold text-green-400">{data.summary.strong_breakouts}</p>
                </div>
                <div className="p-4 rounded-xl bg-lime-500/10 border border-lime-500/20">
                  <p className="text-gray-400 text-sm flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-lime-500" /> Regular
                  </p>
                  <p className="text-2xl font-bold text-lime-400">{data.summary.regular_breakouts}</p>
                </div>
                <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-gray-400 text-sm flex items-center gap-1">
                    <BarChart2 className="w-4 h-4 text-yellow-500" /> Potential
                  </p>
                  <p className="text-2xl font-bold text-yellow-400">{data.summary.potential_breakouts}</p>
                </div>
              </div>
            )}

            {/* Tab Filters */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'all'
                    ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                All Breakouts
              </button>
              <button
                onClick={() => setActiveTab('strong')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                  activeTab === 'strong'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                <Zap className="w-4 h-4" /> Strong
              </button>
              <button
                onClick={() => setActiveTab('regular')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                  activeTab === 'regular'
                    ? 'bg-lime-500/20 text-lime-400 border border-lime-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                <TrendingUp className="w-4 h-4" /> Regular
              </button>
              <button
                onClick={() => setActiveTab('potential')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                  activeTab === 'potential'
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                    : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                }`}
              >
                <BarChart2 className="w-4 h-4" /> Potential
              </button>
            </div>

            {/* Data Table */}
            <div className="rounded-xl border border-white/10 overflow-hidden bg-white/5">
              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <RefreshCw className="w-8 h-8 animate-spin text-orange-400" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <AlertTriangle className="w-12 h-12 text-yellow-500 mb-4" />
                  <p className="text-gray-400">{error}</p>
                  <button onClick={fetchData} className="mt-4 px-4 py-2 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30">
                    Retry
                  </button>
                </div>
              ) : displayData.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <Rocket className="w-12 h-12 text-gray-600 mb-4" />
                  <p className="text-gray-400">No breakouts detected at this time.</p>
                  <p className="text-gray-500 text-sm mt-2">Market may be consolidating. Check back later.</p>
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
                        <th className="p-4">Confidence</th>
                        <th className="p-4">Volume</th>
                        <th className="p-4">Signals</th>
                        <th className="p-4">Target 1</th>
                        <th className="p-4">Stop Loss</th>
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
                              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                                style={{ 
                                  backgroundColor: '#f9731620',
                                  color: '#f97316'
                                }}>
                                <ArrowUpRight className="w-5 h-5" />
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
                            <SignalBadge signal={stock.breakout_type} color={stock.signal_color} />
                          </td>
                          <td className="p-4">
                            <ScoreBar score={stock.breakout_score} />
                          </td>
                          <td className="p-4">
                            <ConfidenceMeter confidence={stock.confidence} />
                          </td>
                          <td className="p-4">
                            <span className={`font-mono text-sm ${stock.volume_ratio >= 2 ? 'text-green-400' : stock.volume_ratio >= 1.5 ? 'text-lime-400' : 'text-gray-400'}`}>
                              {stock.volume_ratio?.toFixed(1)}×
                            </span>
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
                              <span className="font-mono">₹{stock.target_1?.toFixed(2)}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-mono text-red-400">₹{stock.stop_loss?.toFixed(2)}</span>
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
              <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                <h3 className="font-semibold text-orange-400 mb-2">🚀 {data.methodology.description}</h3>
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
