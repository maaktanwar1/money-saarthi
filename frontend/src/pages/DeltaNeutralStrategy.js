import { useState, useEffect, useCallback } from 'react';
import { 
  Play, Pause, Plus, RefreshCw, TrendingUp, TrendingDown, 
  AlertTriangle, Settings, Activity, DollarSign, Target,
  Zap, Shield, Clock, BarChart2, X, Check, Edit2,
  Key, ExternalLink, Wallet, Link2
} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const API = (process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app') + '/api';

// Delta gauge component
const DeltaGauge = ({ delta, minDelta = 15, maxDelta = 20, triggerDelta = 30 }) => {
  const absD = Math.abs(delta);
  const isInRange = absD >= minDelta && absD <= maxDelta;
  const needsAdjust = absD > triggerDelta || absD < 10;
  
  return (
    <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
      {/* Safe zone indicator */}
      <div 
        className="absolute h-full bg-emerald-500/30"
        style={{ left: `${minDelta}%`, width: `${maxDelta - minDelta}%` }}
      />
      {/* Current delta marker */}
      <div 
        className={`absolute h-full w-1 ${needsAdjust ? 'bg-red-500' : isInRange ? 'bg-emerald-500' : 'bg-amber-500'}`}
        style={{ left: `${Math.min(absD, 50)}%` }}
      />
      <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-gray-400">
        Δ {absD.toFixed(1)}
      </span>
    </div>
  );
};

// Position card component
const PositionCard = ({ position, onAdjust, onExit }) => {
  const pnlColor = position.total_pnl >= 0 ? 'text-emerald-400' : 'text-red-400';
  const pnlPct = position.pnl_pct?.toFixed(1) || '0.0';
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">{position.underlying}</h3>
          <p className="text-xs text-gray-400">{position.position_type.toUpperCase()} • {position.broker}</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${
          position.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
        }`}>
          {position.status}
        </div>
      </div>
      
      {/* Legs */}
      <div className="grid grid-cols-2 gap-2">
        {position.call_leg && (
          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
            <p className="text-[10px] text-rose-400 mb-1">CALL {position.call_leg.strike}</p>
            <p className="text-sm font-medium text-white">₹{position.call_leg.entry_price?.toFixed(2) || '--'}</p>
            <DeltaGauge delta={position.call_leg.delta} />
          </div>
        )}
        {position.put_leg && (
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-[10px] text-emerald-400 mb-1">PUT {position.put_leg.strike}</p>
            <p className="text-sm font-medium text-white">₹{position.put_leg.entry_price?.toFixed(2) || '--'}</p>
            <DeltaGauge delta={position.put_leg.delta} />
          </div>
        )}
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] text-gray-500">Premium</p>
          <p className="text-sm font-medium text-white">₹{position.total_premium?.toFixed(0) || '--'}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">P&L</p>
          <p className={`text-sm font-medium ${pnlColor}`}>
            {position.total_pnl >= 0 ? '+' : ''}₹{position.total_pnl?.toFixed(0) || '0'}
            <span className="text-[10px] ml-1">({pnlPct}%)</span>
          </p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Net Delta</p>
          <p className="text-sm font-medium text-white">{position.net_delta?.toFixed(1) || '0'}</p>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex gap-2">
        <button 
          onClick={() => onAdjust(position.id)}
          className="flex-1 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-medium hover:bg-amber-500/30 transition-colors"
        >
          Adjust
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

export default function DeltaNeutralStrategy() {
  const [status, setStatus] = useState(null);
  const [positions, setPositions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  
  // API-fetched lot sizes (fallback to defaults)
  const [lotSizes, setLotSizes] = useState({
    NIFTY: 65, BANKNIFTY: 30, FINNIFTY: 60, MIDCPNIFTY: 120
  });
  
  // Live market data
  const [marketData, setMarketData] = useState({});
  
  // Performance chart data
  const [performanceData, setPerformanceData] = useState([]);

  // New position form
  const [showNewPosition, setShowNewPosition] = useState(false);
  const [newPosition, setNewPosition] = useState({
    underlying: 'NIFTY',
    expiry: '',
    lots: 1,
    broker: 'dhan'
  });
  
  // Research-based Delta Neutral settings
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    default_delta: 0.20,
    delta_range: [0.15, 0.25],
    max_position_lots: 3,
    min_delta: 15,
    max_delta: 20,
    adjustment_trigger: 30,
    stop_loss_pct: 50,
    profit_target_pct: 50,
    max_loss_per_trade_pct: 2,
    max_daily_loss_pct: 5,
    roll_when_days_left: 3,
    roll_strike_distance: 1,
    max_adjustments: 2,
    target_monthly_return: 3.5,
    target_weekly_return: 0.8,
    expected_win_rate: 70,
    profit_factor: 1.5,
    margin_buffer_pct: 30
  });
  
  // Strike calculator
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcParams, setCalcParams] = useState({
    underlying: 'NIFTY',
    spot_price: 25000,
    expiry: '',
    iv: 15
  });
  const [calcResult, setCalcResult] = useState(null);

  // Broker settings
  const [showBrokerSettings, setShowBrokerSettings] = useState(false);
  const [brokerStatus, setBrokerStatus] = useState(null);
  const [brokerInstructions, setBrokerInstructions] = useState(null);
  const [selectedBroker, setSelectedBroker] = useState('dhan');
  const [dhanCredentials, setDhanCredentials] = useState({
    client_id: '',
    access_token: ''
  });
  const [upstoxCredentials, setUpstoxCredentials] = useState({
    api_key: '',
    api_secret: '',
    redirect_uri: 'http://localhost:3000/upstox-callback',
    access_token: ''
  });
  const [capitalAmount, setCapitalAmount] = useState(500000);
  const [brokerLoading, setBrokerLoading] = useState(false);
  const [brokerMessage, setBrokerMessage] = useState(null);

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
  
  // Fetch strategy config from API
  const fetchStrategyConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/strategy-config?strategy_type=delta_neutral`);
      if (res.ok) {
        const data = await res.json();
        if (data.settings) {
          setSettings(prev => ({
            ...prev,
            default_delta: data.settings.default_delta || prev.default_delta,
            stop_loss_pct: data.settings.stop_loss_pct || prev.stop_loss_pct,
            profit_target_pct: data.settings.profit_target_pct || prev.profit_target_pct,
            target_monthly_return: data.settings.monthly_target_pct || prev.target_monthly_return
          }));
        }
      }
    } catch (e) {
      console.log('Using default strategy config');
    }
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
        setIsRunning(data.is_running);
        setPositions(data.positions || []);
        if (data.parameters) {
          setSettings(prev => ({ ...prev, ...data.parameters }));
        }
        if (data.analytics?.daily_pnl) {
          setPerformanceData(data.analytics.daily_pnl.map((pnl, i) => ({
            label: `D${i+1}`, value: pnl
          })));
        }
      }
    } catch (e) {
      console.error('Error fetching status:', e);
      
      // ========== MOCK DATA - PAPER TRADING DEMO ==========
      const niftySpot = marketData.NIFTY?.spot || 24500;
      const bnfSpot = marketData.BANKNIFTY?.spot || 52000;
      
      // Mock positions with paper trading
      setPositions([
        {
          id: 1,
          underlying: 'NIFTY',
          expiry: '06-Feb-2026',
          strategy_type: 'straddle',
          broker: 'Paper Trade',
          status: 'active',
          spot: niftySpot,
          strike: Math.round(niftySpot / 50) * 50,
          put_premium: 185,
          call_premium: 195,
          lots: 2,
          initial_premium: 49400, // (185+195) * 65 * 2
          current_value: 42500,
          pnl: 6900,
          delta: 0.02,
          gamma: 0.0015,
          theta: -850,
          vega: 12.5,
          entry_date: '2026-01-22',
          adjustments: 1
        },
        {
          id: 2,
          underlying: 'BANKNIFTY',
          expiry: '05-Feb-2026',
          strategy_type: 'strangle',
          broker: 'Paper Trade',
          status: 'active',
          spot: bnfSpot,
          put_strike: Math.round(bnfSpot / 100) * 100 - 400,
          call_strike: Math.round(bnfSpot / 100) * 100 + 500,
          put_premium: 145,
          call_premium: 132,
          lots: 3,
          initial_premium: 24930, // (145+132) * 30 * 3
          current_value: 18200,
          pnl: 6730,
          delta: -0.06,
          gamma: 0.0012,
          theta: -720,
          vega: 18.2,
          entry_date: '2026-01-20',
          adjustments: 2
        }
      ]);
      
      // Mock status
      setStatus({
        is_running: true,
        total_pnl: 13630,
        today_pnl: 2450,
        active_positions: 2,
        portfolio_delta: -0.04,
        portfolio_gamma: 0.0027,
        portfolio_theta: -1570,
        margin_used: 210000,
        capital: 500000
      });
      
      // Mock analytics
      setAnalytics({
        total_trades: 24,
        winning_trades: 19,
        losing_trades: 5,
        win_rate: 79.2,
        avg_profit: 5200,
        avg_loss: 2800,
        profit_factor: 1.86,
        monthly_return: 8.5,
        max_drawdown: -18500,
        sharpe_ratio: 1.72,
        total_adjustments: 12,
        avg_hold_days: 6.5
      });
      
      // Mock broker status
      setBrokerStatus({
        connected: true,
        broker: 'Paper Trading',
        capital_allocated: 500000,
        margin_available: 290000,
        last_sync: new Date().toISOString()
      });
      
      // Performance data
      setPerformanceData([
        { label: 'W1', value: 8500 },
        { label: 'W2', value: 12200 },
        { label: 'W3', value: -4800 },
        { label: 'W4', value: 9500 },
        { label: 'W5', value: 6200 },
        { label: 'W6', value: -2100 },
        { label: 'W7', value: 11800 },
        { label: 'W8', value: 2450 }
      ]);
      
      setIsRunning(true);
    }
  }, [token, marketData]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error('Error fetching analytics:', e);
    }
  }, [token]);

  const fetchBrokerStatus = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/broker/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBrokerStatus(data);
        setCapitalAmount(data.capital_allocated || 500000);
      }
    } catch (e) {
      console.error('Error fetching broker status:', e);
    }
  }, [token]);

  const fetchBrokerInstructions = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/broker/setup-instructions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBrokerInstructions(data);
      }
    } catch (e) {
      console.error('Error fetching broker instructions:', e);
    }
  }, [token]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      // Fetch API configurations first
      await Promise.all([fetchLotSizes(), fetchStrategyConfig(), fetchMarketData()]);
      // Then fetch status
      await Promise.all([fetchStatus(), fetchAnalytics(), fetchBrokerStatus(), fetchBrokerInstructions()]);
      setLoading(false);
    };
    loadData();
    
    // Refresh data periodically
    const dataInterval = setInterval(() => {
      fetchStatus();
      fetchAnalytics();
      fetchBrokerStatus();
    }, 30000);
    
    const marketInterval = setInterval(fetchMarketData, 10000);
    
    return () => {
      clearInterval(dataInterval);
      clearInterval(marketInterval);
    };
  }, [fetchStatus, fetchAnalytics, fetchBrokerStatus, fetchBrokerInstructions, fetchLotSizes, fetchStrategyConfig, fetchMarketData]);

  const toggleStrategy = async () => {
    const endpoint = isRunning ? 'stop' : 'start';
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setIsRunning(!isRunning);
        fetchStatus();
      }
    } catch (e) {
      console.error('Error toggling strategy:', e);
    }
  };

  const createPosition = async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/position/create`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(newPosition)
      });
      
      if (res.ok) {
        const data = await res.json();
        setShowNewPosition(false);
        fetchStatus();
        
        // Execute the position
        await fetch(`${API}/strategy/delta-neutral/position/execute/${data.position.id}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchStatus();
      }
    } catch (e) {
      console.error('Error creating position:', e);
    }
  };

  const adjustPosition = async (positionId) => {
    try {
      await fetch(`${API}/strategy/delta-neutral/position/adjust/${positionId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStatus();
    } catch (e) {
      console.error('Error adjusting position:', e);
    }
  };

  const exitPosition = async (positionId) => {
    if (!window.confirm('Are you sure you want to exit this position?')) return;
    
    try {
      await fetch(`${API}/strategy/delta-neutral/position/exit/${positionId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStatus();
    } catch (e) {
      console.error('Error exiting position:', e);
    }
  };

  const updateSettings = async () => {
    try {
      await fetch(`${API}/strategy/delta-neutral/settings`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(settings)
      });
      setShowSettings(false);
      fetchStatus();
    } catch (e) {
      console.error('Error updating settings:', e);
    }
  };

  const calculateStrikes = async () => {
    try {
      const params = new URLSearchParams({
        underlying: calcParams.underlying,
        spot_price: calcParams.spot_price,
        expiry: calcParams.expiry,
        iv: calcParams.iv
      });
      
      const res = await fetch(`${API}/strategy/delta-neutral/calculate-strikes?${params}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setCalcResult(data);
      }
    } catch (e) {
      console.error('Error calculating strikes:', e);
    }
  };

  const configureDhanBroker = async () => {
    setBrokerLoading(true);
    setBrokerMessage(null);
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/broker/configure/dhan`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(dhanCredentials)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setBrokerMessage({ type: 'success', text: data.message || 'Dhan configured successfully!' });
        fetchBrokerStatus();
      } else {
        setBrokerMessage({ type: 'error', text: data.detail || 'Configuration failed' });
      }
    } catch (e) {
      console.error('Error configuring Dhan:', e);
      setBrokerMessage({ type: 'error', text: 'Failed to configure Dhan broker' });
    } finally {
      setBrokerLoading(false);
    }
  };

  const configureUpstoxBroker = async () => {
    setBrokerLoading(true);
    setBrokerMessage(null);
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/broker/configure/upstox`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(upstoxCredentials)
      });
      
      const data = await res.json();
      
      if (res.ok && data.status === 'needs_oauth') {
        // Open OAuth URL in new window
        window.open(data.login_url, '_blank');
        setBrokerMessage({ 
          type: 'info', 
          text: 'Please complete login in the opened window. After authorization, enter the auth code below.' 
        });
      } else if (res.ok) {
        setBrokerMessage({ type: 'success', text: data.message || 'Upstox configured successfully!' });
        fetchBrokerStatus();
      } else {
        setBrokerMessage({ type: 'error', text: data.detail || 'Configuration failed' });
      }
    } catch (e) {
      console.error('Error configuring Upstox:', e);
      setBrokerMessage({ type: 'error', text: 'Failed to configure Upstox broker' });
    } finally {
      setBrokerLoading(false);
    }
  };

  const setCapital = async () => {
    setBrokerLoading(true);
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/broker/set-capital?capital=${capitalAmount}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setBrokerMessage({ type: 'success', text: `Capital set to ₹${capitalAmount.toLocaleString()}` });
        fetchBrokerStatus();
        fetchStatus();
      }
    } catch (e) {
      console.error('Error setting capital:', e);
      setBrokerMessage({ type: 'error', text: 'Failed to set capital' });
    } finally {
      setBrokerLoading(false);
    }
  };

  // Get next Thursday (weekly expiry)
  const getNextExpiry = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilThursday = (4 - dayOfWeek + 7) % 7 || 7;
    const nextThursday = new Date(today);
    nextThursday.setDate(today.getDate() + daysUntilThursday);
    return nextThursday.toISOString().split('T')[0];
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
              <Shield className="w-6 h-6 text-violet-400" />
              Delta Neutral Strategy
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Auto-adjusting straddle/strangle selling at 15-20 delta
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowBrokerSettings(true)}
              className={`p-2 rounded-lg border transition-colors ${
                brokerStatus?.broker_configured 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}
              title={brokerStatus?.broker_configured ? 'Broker Connected' : 'Configure Broker'}
            >
              <Key className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowCalculator(true)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
              title="Strike Calculator"
            >
              <Target className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={() => { fetchStatus(); fetchAnalytics(); }}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleStrategy}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isRunning 
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
                  : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/10 border border-violet-500/30">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-violet-400" />
              <span className="text-xs text-gray-400">Capital</span>
            </div>
            <p className="text-xl font-bold text-white">₹{(status?.capital || 500000).toLocaleString()}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-600/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-400">Total P&L</span>
            </div>
            <p className={`text-xl font-bold ${(analytics?.total_realized_pnl || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {(analytics?.total_realized_pnl || 0) >= 0 ? '+' : ''}₹{(analytics?.total_realized_pnl || 0).toLocaleString()}
            </p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400">Active Positions</span>
            </div>
            <p className="text-xl font-bold text-white">{analytics?.active_positions || 0}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <BarChart2 className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">Win Rate</span>
            </div>
            <p className="text-xl font-bold text-white">{(analytics?.win_rate || 0).toFixed(1)}%</p>
          </div>
        </div>

        {/* Strategy Parameters */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Active Parameters</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Delta Range:</span>
              <span className="text-sm font-medium text-white">{settings.min_delta}-{settings.max_delta}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Adjust @:</span>
              <span className="text-sm font-medium text-amber-400">Δ {settings.adjustment_trigger}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Target:</span>
              <span className="text-sm font-medium text-emerald-400">{settings.target_monthly_return}%/month</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Profit Target:</span>
              <span className="text-sm font-medium text-emerald-400">{settings.profit_target_pct}%</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Stop Loss:</span>
              <span className="text-sm font-medium text-red-400">{settings.stop_loss_pct}%</span>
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
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-400 text-sm font-medium hover:bg-violet-500/30 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Position
            </button>
          </div>
          
          {positions.length === 0 ? (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <Shield className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No active positions</p>
              <p className="text-gray-500 text-sm mt-1">Create a new position to start trading</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {positions.map(position => (
                <PositionCard 
                  key={position.id} 
                  position={position}
                  onAdjust={adjustPosition}
                  onExit={exitPosition}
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
                <h3 className="text-lg font-semibold text-white">Create New Position</h3>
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
                  <label className="block text-sm text-gray-400 mb-1">Expiry</label>
                  <input
                    type="date"
                    value={newPosition.expiry}
                    onChange={e => setNewPosition(prev => ({ ...prev, expiry: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Quantity (Lots)</label>
                  <input
                    type="number"
                    value={newPosition.quantity}
                    onChange={e => setNewPosition(prev => ({ ...prev, quantity: parseInt(e.target.value) }))}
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
                
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                  <p className="text-xs text-amber-400">
                    <AlertTriangle className="w-3 h-3 inline mr-1" />
                    Strikes will be auto-selected at 15-20 delta based on current market data
                  </p>
                </div>
                
                <button
                  onClick={createPosition}
                  className="w-full py-2 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
                >
                  Create & Execute Position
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Min Delta</label>
                    <input
                      type="number"
                      value={settings.min_delta}
                      onChange={e => setSettings(prev => ({ ...prev, min_delta: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Max Delta</label>
                    <input
                      type="number"
                      value={settings.max_delta}
                      onChange={e => setSettings(prev => ({ ...prev, max_delta: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Adjustment Trigger Delta</label>
                  <input
                    type="number"
                    value={settings.adjustment_trigger}
                    onChange={e => setSettings(prev => ({ ...prev, adjustment_trigger: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Target Monthly Return (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.target_monthly_return}
                    onChange={e => setSettings(prev => ({ ...prev, target_monthly_return: parseFloat(e.target.value) }))}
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
                    <label className="block text-sm text-gray-400 mb-1">Stop Loss (%)</label>
                    <input
                      type="number"
                      value={settings.stop_loss_pct}
                      onChange={e => setSettings(prev => ({ ...prev, stop_loss_pct: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Max Adjustments Per Day</label>
                  <input
                    type="number"
                    value={settings.max_adjustments}
                    onChange={e => setSettings(prev => ({ ...prev, max_adjustments: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <button
                  onClick={updateSettings}
                  className="w-full py-2 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Strike Calculator Modal */}
        {showCalculator && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-lg p-6 rounded-2xl bg-gray-900 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Strike Calculator</h3>
                <button onClick={() => setShowCalculator(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Underlying</label>
                    <select
                      value={calcParams.underlying}
                      onChange={e => setCalcParams(prev => ({ ...prev, underlying: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    >
                      <option value="NIFTY">NIFTY</option>
                      <option value="BANKNIFTY">BANKNIFTY</option>
                      <option value="FINNIFTY">FINNIFTY</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Spot Price</label>
                    <input
                      type="number"
                      value={calcParams.spot_price}
                      onChange={e => setCalcParams(prev => ({ ...prev, spot_price: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Expiry</label>
                    <input
                      type="date"
                      value={calcParams.expiry}
                      onChange={e => setCalcParams(prev => ({ ...prev, expiry: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">IV (%)</label>
                    <input
                      type="number"
                      value={calcParams.iv}
                      onChange={e => setCalcParams(prev => ({ ...prev, iv: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <button
                  onClick={calculateStrikes}
                  className="w-full py-2 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700 transition-colors"
                >
                  Calculate Strikes
                </button>
                
                {calcResult && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                    <h4 className="font-medium text-white">Recommended Strikes</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                        <p className="text-xs text-rose-400 mb-1">CALL Strike</p>
                        <p className="text-lg font-bold text-white">{calcResult.call_strike}</p>
                        <p className="text-xs text-gray-400">Δ {calcResult.call_delta}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <p className="text-xs text-emerald-400 mb-1">PUT Strike</p>
                        <p className="text-lg font-bold text-white">{calcResult.put_strike}</p>
                        <p className="text-xs text-gray-400">Δ {calcResult.put_delta}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div>
                        <p className="text-gray-500">Days to Expiry</p>
                        <p className="text-white font-medium">{calcResult.days_to_expiry}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Strangle Width</p>
                        <p className="text-white font-medium">{calcResult.strangle_width}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Required Premium</p>
                        <p className="text-emerald-400 font-medium">{calcResult.required_premium_pct}%</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Broker Settings Modal */}
        {showBrokerSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <div className="w-full max-w-2xl p-6 rounded-2xl bg-gray-900 border border-white/10 my-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Key className="w-5 h-5 text-violet-400" />
                  Broker & Capital Settings
                </h3>
                <button onClick={() => setShowBrokerSettings(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Status Banner */}
              <div className={`mb-4 p-3 rounded-lg border ${
                brokerStatus?.broker_configured 
                  ? 'bg-emerald-500/10 border-emerald-500/30' 
                  : 'bg-amber-500/10 border-amber-500/30'
              }`}>
                <div className="flex items-center gap-2">
                  {brokerStatus?.broker_configured ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 text-sm">
                        {brokerStatus.active_broker?.toUpperCase()} connected • Capital: ₹{brokerStatus.capital_allocated?.toLocaleString()}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span className="text-amber-400 text-sm">No broker configured - Please setup below</span>
                    </>
                  )}
                </div>
              </div>

              {/* Message Banner */}
              {brokerMessage && (
                <div className={`mb-4 p-3 rounded-lg border ${
                  brokerMessage.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                  brokerMessage.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                  'bg-blue-500/10 border-blue-500/30 text-blue-400'
                }`}>
                  {brokerMessage.text}
                </div>
              )}

              {/* Capital Setting */}
              <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-violet-400" />
                  Strategy Capital
                </h4>
                <p className="text-xs text-gray-400 mb-3">
                  Set the amount from your broker account to use for this strategy
                </p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={capitalAmount}
                    onChange={e => setCapitalAmount(parseInt(e.target.value) || 0)}
                    className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    placeholder="Enter capital amount"
                  />
                  <button
                    onClick={setCapital}
                    disabled={brokerLoading}
                    className="px-4 py-2 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-50"
                  >
                    Set Capital
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[100000, 300000, 500000].map(amt => (
                    <button
                      key={amt}
                      onClick={() => setCapitalAmount(amt)}
                      className="py-1 text-xs rounded bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                    >
                      ₹{(amt/100000).toFixed(0)}L
                    </button>
                  ))}
                </div>
              </div>

              {/* Broker Selection Tabs */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setSelectedBroker('dhan')}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                    selectedBroker === 'dhan' 
                      ? 'bg-violet-600 text-white' 
                      : 'bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  Dhan
                </button>
                <button
                  onClick={() => setSelectedBroker('upstox')}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                    selectedBroker === 'upstox' 
                      ? 'bg-violet-600 text-white' 
                      : 'bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  Upstox
                </button>
              </div>

              {/* Dhan Configuration */}
              {selectedBroker === 'dhan' && (
                <div className="space-y-4">
                  {/* Instructions */}
                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <h5 className="text-sm font-medium text-blue-400 mb-2">How to get Dhan API credentials:</h5>
                    <ol className="text-xs text-gray-400 space-y-1">
                      <li>1. Login to <a href="https://web.dhan.co" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">web.dhan.co <ExternalLink className="w-3 h-3" /></a></li>
                      <li>2. Go to Profile → API Access</li>
                      <li>3. Generate API Key (verify with OTP)</li>
                      <li>4. Copy Client ID and Access Token below</li>
                    </ol>
                    <p className="text-xs text-emerald-400 mt-2">✓ Dhan token does not expire daily</p>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Client ID</label>
                    <input
                      type="text"
                      value={dhanCredentials.client_id}
                      onChange={e => setDhanCredentials(prev => ({ ...prev, client_id: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                      placeholder="Your Dhan Client ID"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Access Token</label>
                    <input
                      type="password"
                      value={dhanCredentials.access_token}
                      onChange={e => setDhanCredentials(prev => ({ ...prev, access_token: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                      placeholder="Your Dhan API Access Token"
                    />
                  </div>

                  <button
                    onClick={configureDhanBroker}
                    disabled={brokerLoading || !dhanCredentials.client_id || !dhanCredentials.access_token}
                    className="w-full py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {brokerLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Link2 className="w-4 h-4" />
                    )}
                    Connect Dhan
                  </button>
                </div>
              )}

              {/* Upstox Configuration */}
              {selectedBroker === 'upstox' && (
                <div className="space-y-4">
                  {/* Instructions */}
                  <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                    <h5 className="text-sm font-medium text-orange-400 mb-2">How to get Upstox API credentials:</h5>
                    <ol className="text-xs text-gray-400 space-y-1">
                      <li>1. Login to <a href="https://developer.upstox.com" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline inline-flex items-center gap-1">developer.upstox.com <ExternalLink className="w-3 h-3" /></a></li>
                      <li>2. Create a new app (or use existing)</li>
                      <li>3. Copy API Key and API Secret</li>
                      <li>4. Set Redirect URI in your app settings</li>
                      <li>5. Click "Login with Upstox" to authorize</li>
                    </ol>
                    <p className="text-xs text-amber-400 mt-2">⚠️ Upstox token expires at 3:30 AM IST daily - re-login required</p>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">API Key</label>
                    <input
                      type="text"
                      value={upstoxCredentials.api_key}
                      onChange={e => setUpstoxCredentials(prev => ({ ...prev, api_key: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                      placeholder="Your Upstox API Key"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">API Secret</label>
                    <input
                      type="password"
                      value={upstoxCredentials.api_secret}
                      onChange={e => setUpstoxCredentials(prev => ({ ...prev, api_secret: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                      placeholder="Your Upstox API Secret"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Redirect URI</label>
                    <input
                      type="text"
                      value={upstoxCredentials.redirect_uri}
                      onChange={e => setUpstoxCredentials(prev => ({ ...prev, redirect_uri: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                      placeholder="http://localhost:3000/upstox-callback"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Access Token (optional - will get via OAuth)</label>
                    <input
                      type="password"
                      value={upstoxCredentials.access_token}
                      onChange={e => setUpstoxCredentials(prev => ({ ...prev, access_token: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                      placeholder="Leave empty to login via OAuth"
                    />
                  </div>

                  <button
                    onClick={configureUpstoxBroker}
                    disabled={brokerLoading || !upstoxCredentials.api_key || !upstoxCredentials.api_secret}
                    className="w-full py-2 rounded-lg bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {brokerLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <ExternalLink className="w-4 h-4" />
                    )}
                    {upstoxCredentials.access_token ? 'Connect Upstox' : 'Login with Upstox'}
                  </button>
                </div>
              )}

              {/* Funds Display */}
              {brokerStatus?.funds && (
                <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-white mb-2">Account Funds</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Available Balance</p>
                      <p className="text-lg font-bold text-emerald-400">
                        ₹{(brokerStatus.funds.available_balance || brokerStatus.funds.equity?.available || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Used Margin</p>
                      <p className="text-lg font-bold text-amber-400">
                        ₹{(brokerStatus.funds.utilized || brokerStatus.funds.equity?.used || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
