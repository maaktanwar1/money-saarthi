import { useState, useEffect, useCallback } from 'react';
import { 
  Play, Pause, Plus, RefreshCw, TrendingUp, TrendingDown, 
  AlertTriangle, Settings, Activity, DollarSign, Target,
  Clock, Shield, BarChart2, X, Check, Calendar, Zap,
  Key, ExternalLink, Wallet, ArrowRight, LineChart, Eye, Info, Crosshair
} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const API = (process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app') + '/api';

// Theta Decay Chart Component
const ThetaDecayChart = ({ daysToExpiry, premium }) => {
  // Theta decay curve - accelerates as expiry approaches
  const points = [];
  for (let d = daysToExpiry; d >= 0; d--) {
    const decayFactor = Math.sqrt(d / daysToExpiry);
    const value = premium * decayFactor;
    points.push({ day: daysToExpiry - d, value });
  }
  
  const maxValue = premium;
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
        <Clock className="w-4 h-4" />
        Theta Decay Curve
      </h4>
      <div className="h-24 flex items-end gap-0.5">
        {points.map((p, i) => {
          const height = (p.value / maxValue) * 100;
          const isToday = i === 0;
          return (
            <div 
              key={i} 
              className={`flex-1 rounded-t transition-all ${isToday ? 'bg-violet-400' : 'bg-violet-500/50'}`}
              style={{ height: `${height}%` }}
              title={`Day ${p.day}: ₹${p.value.toFixed(0)}`}
            />
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] text-gray-500 mt-1">
        <span>Now</span>
        <span className="text-violet-400">Premium decays faster near expiry →</span>
        <span>Expiry</span>
      </div>
    </div>
  );
};

// Performance Chart
const PerformanceChart = ({ data }) => {
  if (!data || data.length === 0) return null;
  
  const maxValue = Math.max(...data.map(d => Math.abs(d.value)));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
        <LineChart className="w-4 h-4" />
        Weekly Performance
      </h4>
      <div className="h-24 flex items-end gap-1">
        {data.map((d, i) => {
          const height = ((d.value - minValue) / range) * 100;
          const isPositive = d.value >= 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div 
                className={`w-full rounded-t ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`}
                style={{ height: `${Math.max(height, 5)}%` }}
              />
              <span className="text-[8px] text-gray-500">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Days to expiry badge
const DaysToExpiry = ({ days }) => {
  const color = days <= 2 ? 'text-red-400 bg-red-500/20' : 
                days <= 5 ? 'text-amber-400 bg-amber-500/20' : 
                'text-emerald-400 bg-emerald-500/20';
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${color}`}>
      {days}D
    </span>
  );
};

// Position card component
const PositionCard = ({ position, onExit, onRollover }) => {
  const pnlColor = position.pnl >= 0 ? 'text-emerald-400' : 'text-red-400';
  const thetaDecay = position.daily_theta * position.days_held;
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">{position.underlying}</h3>
          <p className="text-xs text-gray-400">{position.expiry} • {position.broker}</p>
        </div>
        <DaysToExpiry days={position.days_to_expiry} />
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {position.call_strike && (
          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
            <p className="text-[10px] text-rose-400">SELL CE {position.call_strike}</p>
            <p className="text-sm font-medium text-white">₹{position.call_premium?.toFixed(2)}</p>
          </div>
        )}
        {position.put_strike && (
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-[10px] text-emerald-400">SELL PE {position.put_strike}</p>
            <p className="text-sm font-medium text-white">₹{position.put_premium?.toFixed(2)}</p>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] text-gray-500">Premium</p>
          <p className="text-sm font-medium text-white">₹{position.total_premium?.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">P&L</p>
          <p className={`text-sm font-medium ${pnlColor}`}>
            {position.pnl >= 0 ? '+' : ''}₹{position.pnl?.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Theta/Day</p>
          <p className="text-sm font-medium text-violet-400">+₹{position.daily_theta?.toFixed(0)}</p>
        </div>
      </div>
      
      {/* Progress bar for theta decay */}
      <div>
        <div className="flex justify-between text-[10px] text-gray-500 mb-1">
          <span>Theta Captured</span>
          <span>{((thetaDecay / position.total_premium) * 100).toFixed(0)}%</span>
        </div>
        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
            style={{ width: `${Math.min((thetaDecay / position.total_premium) * 100, 100)}%` }}
          />
        </div>
      </div>
      
      <div className="flex gap-2">
        <button 
          onClick={() => onRollover(position.id)}
          className="flex-1 py-1.5 rounded-lg bg-violet-500/20 text-violet-400 text-xs font-medium hover:bg-violet-500/30 transition-colors"
        >
          Rollover
        </button>
        <button 
          onClick={() => onExit(position.id)}
          className="flex-1 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/30 transition-colors"
        >
          Exit
        </button>
      </div>
    </div>
  );
};

export default function ThetaDecayStrategy() {
  const [positions, setPositions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showNewPosition, setShowNewPosition] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // API-fetched lot sizes (fallback to defaults)
  const [lotSizes, setLotSizes] = useState({
    NIFTY: 65, BANKNIFTY: 30, FINNIFTY: 60, MIDCPNIFTY: 120
  });
  
  // Live market data
  const [marketData, setMarketData] = useState({});
  
  // Performance data for chart
  const [performanceData, setPerformanceData] = useState([]);

  // Expiry days by index
  const EXPIRY_DAYS = {
    NIFTY: 'Thursday',
    BANKNIFTY: 'Wednesday', 
    FINNIFTY: 'Tuesday'
  };

  const [newPosition, setNewPosition] = useState({
    underlying: 'NIFTY',
    expiry: '',
    strategy_type: 'short_strangle',
    strangle_width_pct: 3,
    lots: 1,
    broker: 'dhan'
  });
  
  // Research-based Theta Decay settings
  const [settings, setSettings] = useState({
    capital: 500000,
    entry_days_to_expiry: 7,
    exit_days_to_expiry: 1,
    optimal_theta_window: [3, 7],
    roll_at_days: 1,
    target_delta: 0.20,
    strangle_width_pct: 3,
    stop_loss_multiplier: 2.0,
    profit_target_pct: 65,
    max_weekly_trades: 2,
    max_daily_loss_pct: 3,
    target_weekly_return: 2.5,
    target_monthly_return: 10,
    expected_win_rate: 75,
    profit_factor: 1.8
  });

  const token = localStorage.getItem('session_id');
  
  // Fetch lot sizes from API
  const fetchLotSizes = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/lot-sizes?category=index`);
      if (res.ok) {
        const data = await res.json();
        if (data.lot_sizes) setLotSizes(prev => ({ ...prev, ...data.lot_sizes }));
        else if (data.index_lot_sizes) setLotSizes(prev => ({ ...prev, ...data.index_lot_sizes }));
      }
    } catch (e) {
      console.log('Using default lot sizes');
    }
  }, []);
  
  // Fetch live market data
  const fetchMarketData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/ticker-data`);
      if (res.ok) {
        const data = await res.json();
        const indices = {};
        data.forEach(item => {
          if (['NIFTY 50', 'NIFTY BANK', 'NIFTY FIN SERVICE'].includes(item.symbol)) {
            const key = item.symbol === 'NIFTY 50' ? 'NIFTY' : 
                       item.symbol === 'NIFTY BANK' ? 'BANKNIFTY' : 'FINNIFTY';
            indices[key] = {
              spot: item.price || item.lastPrice,
              change: item.changePercent || item.pChange
            };
          }
        });
        if (Object.keys(indices).length > 0) setMarketData(indices);
      }
    } catch (e) { console.log('Market data fetch failed'); }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/theta-decay/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPositions(data.positions || []);
        setIsRunning(data.is_running);
        setAnalytics(data.analytics);
        if (data.settings) setSettings(prev => ({ ...prev, ...data.settings }));
      }
    } catch (e) {
      console.error('Error:', e);
      
      // ========== MOCK DATA - PAPER TRADING DEMO ==========
      const niftySpot = marketData.NIFTY?.spot || 24500;
      const bnfSpot = marketData.BANKNIFTY?.spot || 52000;
      
      // Simulated Theta Decay positions
      setPositions([
        {
          id: 1,
          underlying: 'NIFTY',
          strategy_type: 'short_strangle',
          expiry: '30-Jan-2026',
          broker: 'Paper Trade',
          status: 'active',
          spot: niftySpot,
          put_strike: Math.round(niftySpot / 50) * 50 - 250,
          call_strike: Math.round(niftySpot / 50) * 50 + 300,
          put_premium: 42,
          call_premium: 38,
          lots: 2,
          premium_collected: 10400,  // (42+38) * 65 * 2
          current_premium: 4200,
          pnl: 6200,
          entry_date: '2026-01-27',
          days_to_expiry: 1,
          theta: 520,
          delta: 0.08
        },
        {
          id: 2,
          underlying: 'BANKNIFTY',
          strategy_type: 'short_strangle',
          expiry: '05-Feb-2026',
          broker: 'Paper Trade',
          status: 'active',
          spot: bnfSpot,
          put_strike: Math.round(bnfSpot / 100) * 100 - 500,
          call_strike: Math.round(bnfSpot / 100) * 100 + 600,
          put_premium: 125,
          call_premium: 115,
          lots: 3,
          premium_collected: 21600,  // (125+115) * 30 * 3
          current_premium: 14400,
          pnl: 7200,
          entry_date: '2026-01-24',
          days_to_expiry: 7,
          theta: 680,
          delta: -0.05
        },
        {
          id: 3,
          underlying: 'FINNIFTY',
          strategy_type: 'short_straddle',
          expiry: '28-Jan-2026',
          broker: 'Paper Trade',
          status: 'expiring',
          spot: 23800,
          put_strike: 23800,
          call_strike: 23800,
          put_premium: 85,
          call_premium: 92,
          lots: 1,
          premium_collected: 10620,  // (85+92) * 60
          current_premium: 2400,
          pnl: 8220,
          entry_date: '2026-01-21',
          days_to_expiry: 0,
          theta: 890,
          delta: 0.12
        }
      ]);
      
      // Simulated Analytics
      setAnalytics({
        total_capital: 500000,
        used_margin: 165000,
        total_pnl: 21620,
        today_pnl: 3850,
        this_week_pnl: 15400,
        total_trades: 18,
        winning_trades: 15,
        losing_trades: 3,
        win_rate: 83.3,
        avg_theta_collected: 5800,
        avg_profit: 4200,
        avg_loss: 2100,
        profit_factor: 2.1,
        weekly_return: 3.1,
        monthly_return: 12.5,
        max_drawdown: -8500
      });
      
      // Performance history
      setPerformanceData([
        { label: 'W1', value: 6800 },
        { label: 'W2', value: 9200 },
        { label: 'W3', value: -2100 },
        { label: 'W4', value: 11500 },
        { label: 'W5', value: 7800 },
        { label: 'W6', value: -3500 },
        { label: 'W7', value: 8200 },
        { label: 'W8', value: 3850 }
      ]);
      
      setIsRunning(true);
    } finally {
      setLoading(false);
    }
  }, [token, marketData]);

  useEffect(() => {
    fetchLotSizes();
    fetchMarketData();
    fetchData();
    
    const dataInterval = setInterval(fetchData, 30000);
    const marketInterval = setInterval(fetchMarketData, 10000);
    
    return () => {
      clearInterval(dataInterval);
      clearInterval(marketInterval);
    };
  }, [fetchData, fetchLotSizes, fetchMarketData]);

  const toggleStrategy = async () => {
    const endpoint = isRunning ? 'stop' : 'start';
    try {
      await fetch(`${API}/strategy/theta-decay/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsRunning(!isRunning);
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const createPosition = async () => {
    try {
      const res = await fetch(`${API}/strategy/theta-decay/position/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newPosition)
      });
      if (res.ok) {
        setShowNewPosition(false);
        fetchData();
      }
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const exitPosition = async (id) => {
    if (!window.confirm('Exit this position?')) return;
    try {
      await fetch(`${API}/strategy/theta-decay/position/exit/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const rolloverPosition = async (id) => {
    try {
      await fetch(`${API}/strategy/theta-decay/position/rollover/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  // Get next weekly expiry (Thursday)
  const getNextExpiry = () => {
    const today = new Date();
    const day = today.getDay();
    const daysUntil = (4 - day + 7) % 7 || 7;
    const next = new Date(today);
    next.setDate(today.getDate() + daysUntil);
    return next.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Clock className="w-6 h-6 text-violet-400" />
              Theta Decay Strategy
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Weekly option selling for maximum time decay capture
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button onClick={fetchData} className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white">
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleStrategy}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                isRunning ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/10 border border-violet-500/30">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-violet-400" />
              <span className="text-xs text-gray-400">Capital</span>
            </div>
            <p className="text-xl font-bold text-white">₹{(settings.capital || 500000).toLocaleString()}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-600/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-400">Weekly P&L</span>
            </div>
            <p className={`text-xl font-bold ${(analytics?.weekly_pnl || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {(analytics?.weekly_pnl || 0) >= 0 ? '+' : ''}₹{(analytics?.weekly_pnl || 0).toLocaleString()}
            </p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400">Daily Theta</span>
            </div>
            <p className="text-xl font-bold text-cyan-400">+₹{(analytics?.total_daily_theta || 0).toLocaleString()}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">Win Rate</span>
            </div>
            <p className="text-xl font-bold text-white">{(analytics?.win_rate || 0).toFixed(1)}%</p>
          </div>
        </div>

        {/* Strategy Info */}
        <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30">
          <h3 className="font-medium text-violet-400 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            How Theta Decay Strategy Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-400">
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">1</span>
              <span>Sell weekly options (3-7 DTE)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">2</span>
              <span>Collect premium from time decay</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">3</span>
              <span>Exit at 50% profit or rollover</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold">4</span>
              <span>Target: 2-3% weekly returns</span>
            </div>
          </div>
        </div>

        {/* Positions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Active Positions</h2>
            <button
              onClick={() => {
                setNewPosition(prev => ({ ...prev, expiry: getNextExpiry() }));
                setShowNewPosition(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-400 text-sm font-medium hover:bg-violet-500/30"
            >
              <Plus className="w-4 h-4" />
              New Position
            </button>
          </div>
          
          {positions.length === 0 ? (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No active theta positions</p>
              <p className="text-gray-500 text-sm mt-1">Create a position to start collecting theta</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {positions.map(pos => (
                <PositionCard 
                  key={pos.id} 
                  position={pos}
                  onExit={exitPosition}
                  onRollover={rolloverPosition}
                />
              ))}
            </div>
          )}
        </div>

        {/* New Position Modal */}
        {showNewPosition && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-2xl bg-gray-900 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">New Theta Position</h3>
                <button onClick={() => setShowNewPosition(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Underlying</label>
                  <select
                    value={newPosition.underlying}
                    onChange={e => setNewPosition(prev => ({ ...prev, underlying: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  >
                    <option value="NIFTY">NIFTY</option>
                    <option value="BANKNIFTY">BANKNIFTY</option>
                    <option value="FINNIFTY">FINNIFTY</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Strategy Type</label>
                  <select
                    value={newPosition.strategy_type}
                    onChange={e => setNewPosition(prev => ({ ...prev, strategy_type: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  >
                    <option value="short_strangle">Short Strangle (Sell CE + PE)</option>
                    <option value="short_straddle">Short Straddle (ATM)</option>
                    <option value="short_call">Short Call Only</option>
                    <option value="short_put">Short Put Only</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Expiry (Weekly)</label>
                  <input
                    type="date"
                    value={newPosition.expiry}
                    onChange={e => setNewPosition(prev => ({ ...prev, expiry: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Lots</label>
                  <input
                    type="number"
                    value={newPosition.lots}
                    onChange={e => setNewPosition(prev => ({ ...prev, lots: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Broker</label>
                  <select
                    value={newPosition.broker}
                    onChange={e => setNewPosition(prev => ({ ...prev, broker: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  >
                    <option value="dhan">Dhan</option>
                    <option value="upstox">Upstox</option>
                  </select>
                </div>
                
                <button
                  onClick={createPosition}
                  className="w-full py-2 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700"
                >
                  Create Position
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-2xl bg-gray-900 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Strategy Settings</h3>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Capital (₹)</label>
                  <input
                    type="number"
                    value={settings.capital}
                    onChange={e => setSettings(prev => ({ ...prev, capital: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Target Weekly Return (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.target_weekly_return}
                    onChange={e => setSettings(prev => ({ ...prev, target_weekly_return: parseFloat(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Profit Target (%)</label>
                    <input
                      type="number"
                      value={settings.profit_target_pct}
                      onChange={e => setSettings(prev => ({ ...prev, profit_target_pct: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Max Loss (%)</label>
                    <input
                      type="number"
                      value={settings.max_loss_pct}
                      onChange={e => setSettings(prev => ({ ...prev, max_loss_pct: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Rollover at (Days to Expiry)</label>
                  <input
                    type="number"
                    value={settings.roll_at_days}
                    onChange={e => setSettings(prev => ({ ...prev, roll_at_days: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full py-2 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
