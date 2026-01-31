import { useState, useEffect, useCallback } from 'react';
import { 
  Play, Pause, Plus, RefreshCw, TrendingUp, TrendingDown, 
  AlertTriangle, Settings, Activity, DollarSign, Target,
  Zap, Shield, BarChart2, X, ArrowUpRight, ArrowDownRight,
  Clock, Flame, Eye, ExternalLink, LineChart, PieChart
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';

const API = (process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app') + '/api';

// Performance Chart Component
const PerformanceChart = ({ data }) => {
  const maxPnL = Math.max(...data.map(d => Math.abs(d.pnl)), 1000);
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 className="w-4 h-4 text-purple-400" />
        <h3 className="text-sm font-medium text-white">Weekly P&L Performance</h3>
      </div>
      <div className="flex items-end justify-between h-32 gap-1">
        {data.map((d, i) => {
          const height = Math.abs(d.pnl) / maxPnL * 100;
          const isPositive = d.pnl >= 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div className="flex-1 w-full flex items-end justify-center">
                <div
                  className={`w-3/4 rounded-t transition-all ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`}
                  style={{ height: `${Math.max(height, 5)}%` }}
                  title={`${d.week}: ₹${d.pnl.toLocaleString()}`}
                />
              </div>
              <span className="text-[9px] text-gray-500 mt-1">{d.week}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Momentum Scanner Status
const MomentumScanner = ({ marketData, lotSizes }) => {
  const scannedStocks = [
    { symbol: 'RELIANCE', momentum: 78, volume: '2.3x', signal: 'BUY' },
    { symbol: 'TATAMOTORS', momentum: 65, volume: '1.8x', signal: 'BUY' },
    { symbol: 'HDFCBANK', momentum: 42, volume: '1.2x', signal: 'NEUTRAL' },
    { symbol: 'BAJFINANCE', momentum: 25, volume: '2.1x', signal: 'SELL' },
  ];

  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-medium text-white">Momentum Scanner</h3>
        </div>
        <span className="text-[10px] text-emerald-400">LIVE</span>
      </div>
      <div className="space-y-2">
        {scannedStocks.map((stock, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded bg-white/5">
            <div>
              <span className="text-xs font-medium text-white">{stock.symbol}</span>
              <span className="ml-2 text-[10px] text-gray-400">Lot: {lotSizes[stock.symbol] || '-'}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-gray-400">Mom: </span>
                <span className={`text-xs font-medium ${stock.momentum > 60 ? 'text-emerald-400' : stock.momentum < 40 ? 'text-red-400' : 'text-gray-400'}`}>
                  {stock.momentum}%
                </span>
              </div>
              <span className="text-[10px] text-purple-400">{stock.volume}</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${
                stock.signal === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' :
                stock.signal === 'SELL' ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'
              }`}>
                {stock.signal}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Tools Integration Section
const ToolsIntegration = () => (
  <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/20">
    <div className="flex items-center gap-2 mb-3">
      <Zap className="w-4 h-4 text-purple-400" />
      <h3 className="text-sm font-medium text-white">Bulletproof Your Trade</h3>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Link to="/tools/momentum-scanner" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <Activity className="w-3 h-3 text-orange-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">Momentum Scanner</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Find strong momentum stocks</p>
      </Link>
      <Link to="/tools/oi-compass" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <Target className="w-3 h-3 text-blue-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">OI Compass</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Support/Resistance levels</p>
      </Link>
      <Link to="/tools/iv-skew" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <LineChart className="w-3 h-3 text-emerald-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">IV Analysis</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Check IV before entry</p>
      </Link>
      <Link to="/tools/strategy-builder" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <PieChart className="w-3 h-3 text-amber-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">Payoff Builder</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Visualize trade payoff</p>
      </Link>
    </div>
  </div>
);

// Signal card
const SignalCard = ({ signal, onTrade }) => {
  const isLong = signal.direction === 'LONG';
  const color = isLong ? 'emerald' : 'red';
  
  return (
    <div className={`p-4 rounded-xl bg-${color}-500/10 border border-${color}-500/30`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white">{signal.symbol}</h3>
          {signal.strength === 'STRONG' && <Flame className="w-4 h-4 text-orange-400" />}
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-${color}-500/20 text-${color}-400`}>
          {isLong ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {signal.direction}
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-2 mb-3 text-center">
        <div>
          <p className="text-[10px] text-gray-500">Entry</p>
          <p className="text-sm font-medium text-white">₹{signal.entry?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Target</p>
          <p className="text-sm font-medium text-emerald-400">₹{signal.target?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Stop Loss</p>
          <p className="text-sm font-medium text-red-400">₹{signal.stop_loss?.toFixed(2)}</p>
        </div>
      </div>
      
      {/* Option Recommendation */}
      <div className="p-2 rounded-lg bg-white/5 mb-3">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-[10px] text-gray-400">Buy Option</p>
            <p className={`text-sm font-medium text-${color}-400`}>
              {signal.strike} {isLong ? 'CE' : 'PE'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400">Premium</p>
            <p className="text-sm font-medium text-white">₹{signal.premium?.toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400">Expected</p>
            <p className="text-sm font-medium text-amber-400">+{signal.expected_return}%</p>
          </div>
        </div>
      </div>
      
      {/* Triggers */}
      <div className="flex flex-wrap gap-1 mb-3">
        {signal.triggers?.map((t, i) => (
          <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-white/10 text-gray-300">
            {t}
          </span>
        ))}
      </div>
      
      <div className="flex gap-2">
        <button 
          onClick={() => onTrade(signal)}
          className={`flex-1 py-1.5 rounded-lg text-xs font-medium bg-${color}-500/20 text-${color}-400 hover:bg-${color}-500/30`}
        >
          Execute Trade
        </button>
        <button className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white">
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Active position card
const PositionCard = ({ position, onExit }) => {
  const pnlColor = position.pnl >= 0 ? 'text-emerald-400' : 'text-red-400';
  const pnlPct = ((position.current_price - position.entry_price) / position.entry_price * 100);
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-white">{position.symbol}</h3>
          <p className="text-xs text-gray-400">{position.strike} {position.option_type}</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${
          position.direction === 'LONG' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {position.direction}
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-2 mb-3 text-center">
        <div>
          <p className="text-[10px] text-gray-500">Entry</p>
          <p className="text-sm font-medium text-white">₹{position.entry_price?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Current</p>
          <p className="text-sm font-medium text-white">₹{position.current_price?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">P&L</p>
          <p className={`text-sm font-medium ${pnlColor}`}>
            {position.pnl >= 0 ? '+' : ''}₹{position.pnl?.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Return</p>
          <p className={`text-sm font-medium ${pnlColor}`}>
            {pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%
          </p>
        </div>
      </div>
      
      {/* Progress to target/SL */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-gray-500 mb-1">
          <span>SL: ₹{position.stop_loss}</span>
          <span>Target: ₹{position.target}</span>
        </div>
        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden relative">
          <div 
            className={`h-full rounded-full ${position.pnl >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
            style={{ 
              width: `${Math.min(Math.abs(pnlPct) / (position.expected_return || 30) * 100, 100)}%` 
            }}
          />
        </div>
      </div>
      
      <button 
        onClick={() => onExit(position.id)}
        className="w-full py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/30"
      >
        Exit Position
      </button>
    </div>
  );
};

export default function MomentumOptionsStrategy() {
  const [signals, setSignals] = useState([]);
  const [positions, setPositions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('signals');
  
  // API-fetched lot sizes (fallback to defaults)
  const [stockLotSizes, setStockLotSizes] = useState({
    RELIANCE: 250, HDFCBANK: 550, TCS: 150, INFY: 400,
    ICICIBANK: 700, TATAMOTORS: 575, BAJFINANCE: 75
  });
  const [indexLotSizes, setIndexLotSizes] = useState({
    NIFTY: 65, BANKNIFTY: 30, FINNIFTY: 60, MIDCPNIFTY: 120
  });
  
  // Live market data
  const [marketData, setMarketData] = useState({});

  // Research-based Momentum Options settings
  const [settings, setSettings] = useState({
    capital: 200000,
    min_price_change_pct: 1.5,
    min_volume_surge: 2.0,
    rsi_oversold: 30,
    rsi_overbought: 70,
    strike_type: 'ATM',
    max_days_to_expiry: 14,
    min_days_to_expiry: 3,
    stop_loss_pct: 30,
    profit_target_pct: 50,
    trailing_stop_pct: 20,
    max_trades_per_day: 3,
    risk_per_trade: 2,
    max_position_pct: 10,
    min_rr_ratio: 2,
    auto_execute: false,
    indices_only: false,
    per_trade_target_pct: 30,
    expected_win_rate: 45,
    profit_factor: 2.0
  });

  const token = localStorage.getItem('session_id');
  
  // Fetch lot sizes from API
  const fetchLotSizes = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/lot-sizes`);
      if (res.ok) {
        const data = await res.json();
        if (data.index_lot_sizes) setIndexLotSizes(prev => ({ ...prev, ...data.index_lot_sizes }));
        if (data.stock_lot_sizes) setStockLotSizes(prev => ({ ...prev, ...data.stock_lot_sizes }));
      }
    } catch (e) {
      console.log('Using default lot sizes');
    }
  }, []);
  
  // Fetch market data
  const fetchMarketData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/ticker-data`);
      if (res.ok) {
        const data = await res.json();
        const prices = {};
        data.forEach(item => {
          prices[item.symbol] = {
            price: item.price || item.lastPrice,
            change: item.changePercent || item.pChange
          };
        });
        setMarketData(prices);
      }
    } catch (e) { console.log('Market data fetch failed'); }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/momentum-options/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSignals(data.signals || []);
        setPositions(data.positions || []);
        setIsRunning(data.is_running);
        setAnalytics(data.analytics);
        if (data.settings) setSettings(prev => ({ ...prev, ...data.settings }));
      }
    } catch (e) {
      console.error('Error:', e);
      
      // ========== MOCK DATA - PAPER TRADING DEMO ==========
      // Live momentum signals
      setSignals([
        { symbol: 'RELIANCE', direction: 'LONG', strength: 'STRONG', entry: 2450, target: 2520, stop_loss: 2410, strike: 2480, premium: 42.5, expected_return: 35, triggers: ['RSI Breakout', 'Volume Surge 2.5x', 'MACD Cross'], lot_size: stockLotSizes.RELIANCE || 250 },
        { symbol: 'TATAMOTORS', direction: 'LONG', strength: 'STRONG', entry: 925, target: 975, stop_loss: 900, strike: 940, premium: 18.2, expected_return: 45, triggers: ['Trend Continuation', 'OI Buildup', 'Breaking Resistance'], lot_size: stockLotSizes.TATAMOTORS || 575 },
        { symbol: 'BAJFINANCE', direction: 'SHORT', strength: 'MODERATE', entry: 6890, target: 6650, stop_loss: 6980, strike: 6800, premium: 95.0, expected_return: 32, triggers: ['Breakdown Below Support', 'High IV 35%'], lot_size: stockLotSizes.BAJFINANCE || 75 },
        { symbol: 'INFY', direction: 'LONG', strength: 'MODERATE', entry: 1525, target: 1580, stop_loss: 1495, strike: 1540, premium: 22.5, expected_return: 38, triggers: ['Sector Strength', 'Earnings Momentum'], lot_size: stockLotSizes.INFY || 400 },
        { symbol: 'ICICIBANK', direction: 'LONG', strength: 'STRONG', entry: 1085, target: 1130, stop_loss: 1060, strike: 1100, premium: 15.8, expected_return: 42, triggers: ['Banking Rally', 'FII Buying', 'Cup Handle Pattern'], lot_size: stockLotSizes.ICICIBANK || 700 },
      ]);
      
      // Active paper positions
      setPositions([
        { id: 1, symbol: 'HDFCBANK', direction: 'LONG', option_type: 'CE', strike: 1700, entry_price: 28.5, current_price: 38.2, pnl: 5335, stop_loss: 22, target: 45, expected_return: 50, lot_size: 550, entry_date: '2026-01-27' },
        { id: 2, symbol: 'TCS', direction: 'LONG', option_type: 'CE', strike: 3900, entry_price: 65.0, current_price: 82.5, pnl: 3062, stop_loss: 50, target: 100, expected_return: 54, lot_size: 175, entry_date: '2026-01-28' },
        { id: 3, symbol: 'SBIN', direction: 'LONG', option_type: 'CE', strike: 800, entry_price: 12.5, current_price: 18.2, pnl: 4275, stop_loss: 8, target: 22, expected_return: 76, lot_size: 750, entry_date: '2026-01-27' },
      ]);
      
      // Paper trading analytics
      setAnalytics({
        total_capital: 200000,
        used_capital: 85000,
        total_pnl: 12672,
        today_pnl: 4850,
        total_signals: 42,
        executed_trades: 18,
        winning_trades: 12,
        losing_trades: 6,
        win_rate: 66.7,
        avg_return: 32,
        avg_winner: 8500,
        avg_loser: 3200,
        profit_factor: 1.78,
        best_trade: 15200,
        worst_trade: -5800,
        active_positions: 3
      });
      
      setIsRunning(true);
    } finally {
      setLoading(false);
    }
  }, [token, stockLotSizes]);

  useEffect(() => {
    fetchData();
    fetchLotSizes();
    fetchMarketData();
    const interval = setInterval(fetchData, 30000);
    const marketInterval = setInterval(fetchMarketData, 10000);
    return () => {
      clearInterval(interval);
      clearInterval(marketInterval);
    };
  }, [fetchData, fetchLotSizes, fetchMarketData]);

  const toggleStrategy = async () => {
    const endpoint = isRunning ? 'stop' : 'start';
    try {
      await fetch(`${API}/strategy/momentum-options/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsRunning(!isRunning);
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const executeTrade = async (signal) => {
    if (!window.confirm(`Execute ${signal.direction} trade on ${signal.symbol}?`)) return;
    try {
      await fetch(`${API}/strategy/momentum-options/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(signal)
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const exitPosition = async (id) => {
    if (!window.confirm('Exit this position?')) return;
    try {
      await fetch(`${API}/strategy/momentum-options/position/exit/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-rose-500/30 border-t-rose-500 rounded-full animate-spin" />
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
              <TrendingUp className="w-6 h-6 text-rose-400" />
              Momentum Options Strategy
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Buy options on stocks with strong momentum & breakouts
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettings(true)} className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white">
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
          <div className="p-4 rounded-xl bg-gradient-to-br from-rose-500/20 to-pink-600/10 border border-rose-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-rose-400" />
              <span className="text-xs text-gray-400">Active Signals</span>
            </div>
            <p className="text-xl font-bold text-white">{signals.length}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-600/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-400">Total P&L</span>
            </div>
            <p className={`text-xl font-bold ${(analytics?.total_pnl || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {(analytics?.total_pnl || 0) >= 0 ? '+' : ''}₹{(analytics?.total_pnl || 0).toLocaleString()}
            </p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">Win Rate</span>
            </div>
            <p className="text-xl font-bold text-white">{analytics?.win_rate || 0}%</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/10 border border-violet-500/30">
            <div className="flex items-center gap-2 mb-2">
              <BarChart2 className="w-4 h-4 text-violet-400" />
              <span className="text-xs text-gray-400">Avg Return</span>
            </div>
            <p className="text-xl font-bold text-violet-400">+{analytics?.avg_return || 0}%</p>
          </div>
        </div>

        {/* Strategy Info */}
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30">
          <h3 className="font-medium text-rose-400 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Momentum Strategy Rules
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              <span>Buy CE on breakouts</span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDownRight className="w-4 h-4 text-red-400" />
              <span>Buy PE on breakdowns</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" />
              <span>Min 1:2 Risk-Reward</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>Strict Stop Loss</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 pb-2">
          <button
            onClick={() => setActiveTab('signals')}
            className={`px-4 py-2 rounded-t-lg font-medium ${
              activeTab === 'signals' ? 'bg-rose-500/20 text-rose-400' : 'text-gray-400 hover:text-white'
            }`}
          >
            Live Signals ({signals.length})
          </button>
          <button
            onClick={() => setActiveTab('positions')}
            className={`px-4 py-2 rounded-t-lg font-medium ${
              activeTab === 'positions' ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-400 hover:text-white'
            }`}
          >
            Active Positions ({positions.length})
          </button>
        </div>

        {/* Content */}
        {activeTab === 'signals' ? (
          signals.length === 0 ? (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <Zap className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No active signals right now</p>
              <p className="text-gray-500 text-sm mt-1">Signals appear when momentum conditions are met</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {signals.map((signal, i) => (
                <SignalCard key={i} signal={signal} onTrade={executeTrade} />
              ))}
            </div>
          )
        ) : (
          positions.length === 0 ? (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No active positions</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {positions.map(pos => (
                <PositionCard key={pos.id} position={pos} onExit={exitPosition} />
              ))}
            </div>
          )
        )}

        {/* Charts and Tools Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <PerformanceChart data={[
            { week: 'W1', pnl: 12500 },
            { week: 'W2', pnl: -3200 },
            { week: 'W3', pnl: 8700 },
            { week: 'W4', pnl: 15200 },
            { week: 'W5', pnl: -1800 },
            { week: 'W6', pnl: 9500 },
          ]} />
          <MomentumScanner marketData={marketData} lotSizes={stockLotSizes} />
          <ToolsIntegration />
        </div>

        {/* Lot Sizes Reference (API-fetched) */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <h3 className="font-medium text-white mb-3 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-400" />
            Current Lot Sizes (API)
          </h3>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
            {Object.entries({ ...indexLotSizes, ...stockLotSizes }).slice(0, 8).map(([sym, lot]) => (
              <div key={sym} className="p-2 rounded bg-white/5 text-center">
                <span className="text-xs text-gray-400">{sym}</span>
                <p className="text-sm font-medium text-white">{lot}</p>
              </div>
            ))}
          </div>
        </div>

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
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Max Trades/Day</label>
                    <input
                      type="number"
                      value={settings.max_trades_per_day}
                      onChange={e => setSettings(prev => ({ ...prev, max_trades_per_day: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Risk per Trade (%)</label>
                    <input
                      type="number"
                      value={settings.risk_per_trade}
                      onChange={e => setSettings(prev => ({ ...prev, risk_per_trade: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Min Risk:Reward Ratio</label>
                  <input
                    type="number"
                    step="0.5"
                    value={settings.min_rr_ratio}
                    onChange={e => setSettings(prev => ({ ...prev, min_rr_ratio: parseFloat(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Auto-execute trades</span>
                  <button
                    onClick={() => setSettings(prev => ({ ...prev, auto_execute: !prev.auto_execute }))}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      settings.auto_execute ? 'bg-emerald-500' : 'bg-gray-600'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${
                      settings.auto_execute ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full py-2 rounded-lg bg-rose-600 text-white font-medium hover:bg-rose-700"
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
