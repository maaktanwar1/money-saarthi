import { useState, useEffect, useCallback } from 'react';
import { 
  Play, Pause, Settings, RefreshCw, TrendingUp, TrendingDown,
  CircleDollarSign, Target, Shield, DollarSign, ArrowUp, ArrowDown,
  Clock, Activity, AlertTriangle, X, Percent, BarChart2, ExternalLink, Zap, LineChart, PieChart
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
        <BarChart2 className="w-4 h-4 text-amber-400" />
        <h3 className="text-sm font-medium text-white">Monthly Premium Collected</h3>
      </div>
      <div className="flex items-end justify-between h-32 gap-1">
        {data.map((d, i) => {
          const height = Math.abs(d.pnl) / maxPnL * 100;
          const isPositive = d.pnl >= 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div className="flex-1 w-full flex items-end justify-center">
                <div
                  className={`w-3/4 rounded-t transition-all ${isPositive ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ height: `${Math.max(height, 5)}%` }}
                  title={`${d.month}: ₹${d.pnl.toLocaleString()}`}
                />
              </div>
              <span className="text-[9px] text-gray-500 mt-1">{d.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Wheel Cycle Visualization
const WheelCycleViz = ({ positions }) => {
  const phaseCounts = { 'SELL PUT': 0, 'ASSIGNED': 0, 'SELL CALL': 0 };
  positions.forEach(p => { if (phaseCounts[p.phase] !== undefined) phaseCounts[p.phase]++; });
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-2 mb-3">
        <CircleDollarSign className="w-4 h-4 text-emerald-400" />
        <h3 className="text-sm font-medium text-white">Active Wheel Cycles</h3>
      </div>
      <div className="flex items-center justify-around">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-1">
            <span className="text-lg font-bold text-amber-400">{phaseCounts['SELL PUT']}</span>
          </div>
          <span className="text-[10px] text-gray-400">Selling Puts</span>
        </div>
        <ArrowDown className="w-4 h-4 text-gray-500" />
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-violet-500/20 flex items-center justify-center mx-auto mb-1">
            <span className="text-lg font-bold text-violet-400">{phaseCounts['ASSIGNED']}</span>
          </div>
          <span className="text-[10px] text-gray-400">Holding Stock</span>
        </div>
        <ArrowUp className="w-4 h-4 text-gray-500" />
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center mx-auto mb-1">
            <span className="text-lg font-bold text-cyan-400">{phaseCounts['SELL CALL']}</span>
          </div>
          <span className="text-[10px] text-gray-400">Selling Calls</span>
        </div>
      </div>
    </div>
  );
};

// Tools Integration for Wheel
const WheelToolsIntegration = () => (
  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
    <div className="flex items-center gap-2 mb-3">
      <Zap className="w-4 h-4 text-amber-400" />
      <h3 className="text-sm font-medium text-white">Optimize Your Wheel</h3>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Link to="/tools/iv-skew" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <LineChart className="w-3 h-3 text-emerald-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">IV Analysis</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Find high IV for puts</p>
      </Link>
      <Link to="/tools/oi-compass" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <Target className="w-3 h-3 text-blue-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">OI Compass</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Safe strike selection</p>
      </Link>
      <Link to="/tools/theta-scanner" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-purple-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">Theta Scanner</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Best theta decay</p>
      </Link>
      <Link to="/tools/strategy-builder" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
        <div className="flex items-center gap-2">
          <PieChart className="w-3 h-3 text-amber-400" />
          <span className="text-xs text-gray-300 group-hover:text-white">Payoff Builder</span>
          <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
        </div>
        <p className="text-[9px] text-gray-500 mt-1">Visualize wheel payoff</p>
      </Link>
    </div>
  </div>
);

// Phase indicator
const PhaseIndicator = ({ phase }) => {
  const phases = [
    { name: 'SELL PUT', icon: ArrowDown, color: 'amber' },
    { name: 'ASSIGNED', icon: DollarSign, color: 'violet' },
    { name: 'SELL CALL', icon: ArrowUp, color: 'cyan' },
    { name: 'CALLED AWAY', icon: CircleDollarSign, color: 'emerald' }
  ];
  
  const currentIndex = phases.findIndex(p => p.name === phase);
  
  return (
    <div className="flex items-center gap-2">
      {phases.map((p, i) => {
        const Icon = p.icon;
        const isActive = i === currentIndex;
        const isPast = i < currentIndex;
        
        return (
          <div key={p.name} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isActive ? `bg-${p.color}-500/30 border-2 border-${p.color}-500` : 
              isPast ? `bg-${p.color}-500/20` : 'bg-white/10'
            }`}>
              <Icon className={`w-4 h-4 ${
                isActive ? `text-${p.color}-400` : isPast ? `text-${p.color}-500/50` : 'text-gray-500'
              }`} />
            </div>
            {i < phases.length - 1 && (
              <div className={`w-6 h-0.5 ${isPast ? `bg-${p.color}-500/50` : 'bg-white/10'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// Wheel position card
const WheelCard = ({ position, onAction }) => {
  const pnl = position.total_pnl || 0;
  const premiumCollected = position.premium_collected || 0;
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{position.symbol}</h3>
          <p className="text-xs text-gray-400">{position.cycles} cycles completed</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${
          position.phase === 'SELL PUT' ? 'bg-amber-500/20 text-amber-400' :
          position.phase === 'ASSIGNED' ? 'bg-violet-500/20 text-violet-400' :
          position.phase === 'SELL CALL' ? 'bg-cyan-500/20 text-cyan-400' :
          'bg-emerald-500/20 text-emerald-400'
        }`}>
          {position.phase}
        </div>
      </div>
      
      {/* Phase Indicator */}
      <div className="mb-4">
        <PhaseIndicator phase={position.phase} />
      </div>
      
      {/* Current Position Details */}
      <div className="p-3 rounded-lg bg-white/5 mb-3">
        {position.phase === 'SELL PUT' && (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[10px] text-gray-500">Put Strike</p>
                <p className="text-sm font-medium text-amber-400">₹{position.put_strike}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">Premium</p>
                <p className="text-sm font-medium text-emerald-400">₹{position.current_premium}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">Expiry</p>
                <p className="text-sm font-medium text-white">{position.expiry}</p>
              </div>
            </div>
          </>
        )}
        
        {position.phase === 'ASSIGNED' && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] text-gray-500">Shares</p>
              <p className="text-sm font-medium text-white">{position.shares || position.lot_size}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500">Cost Basis</p>
              <p className="text-sm font-medium text-white">₹{position.cost_basis}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500">CMP</p>
              <p className="text-sm font-medium text-white">₹{position.cmp}</p>
            </div>
          </div>
        )}
        
        {position.phase === 'SELL CALL' && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] text-gray-500">Call Strike</p>
              <p className="text-sm font-medium text-cyan-400">₹{position.call_strike}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500">Premium</p>
              <p className="text-sm font-medium text-emerald-400">₹{position.current_premium}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500">Cost Basis</p>
              <p className="text-sm font-medium text-white">₹{position.cost_basis}</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="p-2 rounded-lg bg-emerald-500/10 text-center">
          <p className="text-[10px] text-gray-400">Premium Collected</p>
          <p className="text-sm font-semibold text-emerald-400">₹{premiumCollected.toLocaleString()}</p>
        </div>
        <div className={`p-2 rounded-lg ${pnl >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10'} text-center`}>
          <p className="text-[10px] text-gray-400">Total P&L</p>
          <p className={`text-sm font-semibold ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {pnl >= 0 ? '+' : ''}₹{pnl.toLocaleString()}
          </p>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex gap-2">
        {position.phase === 'SELL PUT' && (
          <>
            <button 
              onClick={() => onAction(position.id, 'roll')}
              className="flex-1 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-medium"
            >
              Roll Put
            </button>
            <button 
              onClick={() => onAction(position.id, 'close')}
              className="flex-1 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium"
            >
              Close
            </button>
          </>
        )}
        {position.phase === 'ASSIGNED' && (
          <button 
            onClick={() => onAction(position.id, 'sell_call')}
            className="flex-1 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-medium"
          >
            Sell Covered Call
          </button>
        )}
        {position.phase === 'SELL CALL' && (
          <>
            <button 
              onClick={() => onAction(position.id, 'roll_call')}
              className="flex-1 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-medium"
            >
              Roll Call
            </button>
            <button 
              onClick={() => onAction(position.id, 'close')}
              className="flex-1 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// Stock selection card
const StockSelectCard = ({ stock, onSelect }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => onSelect(stock)}>
    <div className="flex items-center justify-between mb-2">
      <h3 className="font-semibold text-white">{stock.symbol}</h3>
      <span className={`text-xs font-medium ${stock.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {stock.change >= 0 ? '+' : ''}{stock.change}%
      </span>
    </div>
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">LTP: ₹{stock.ltp}</span>
      <span className="text-gray-400">Lot: {stock.lot_size}</span>
    </div>
    <div className="flex justify-between text-sm mt-1">
      <span className="text-amber-400">Put IV: {stock.put_iv}%</span>
      <span className="text-gray-400">Margin: ₹{(stock.margin/1000).toFixed(0)}K</span>
    </div>
  </div>
);

export default function WheelStrategy() {
  const [positions, setPositions] = useState([]);
  const [availableStocks, setAvailableStocks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAddPosition, setShowAddPosition] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  
  // API-fetched lot sizes (with defaults)
  const [stockLotSizes, setStockLotSizes] = useState({
    RELIANCE: 250, HDFCBANK: 550, TCS: 150, INFY: 400,
    ICICIBANK: 700, TATAMOTORS: 575, BAJFINANCE: 75,
    SBIN: 750, KOTAKBANK: 400, AXISBANK: 625,
    LT: 150, WIPRO: 1500, MARUTI: 50, TITAN: 175,
    SUNPHARMA: 350, ADANIENT: 500, HINDUNILVR: 300,
    ITC: 1600, NTPC: 2850, BHARTIARTL: 475
  });
  
  // Live market data
  const [marketData, setMarketData] = useState({});

  // Research-based Wheel Strategy settings
  const [settings, setSettings] = useState({
    capital: 500000,
    put_delta: 0.30,
    put_dte_target: 30,
    put_premium_min_pct: 1.5,
    call_delta: 0.30,
    call_strike_above_cost_pct: 2,
    call_dte_target: 30,
    roll_at_days: 5,
    roll_for_credit_only: true,
    max_rolls: 3,
    max_positions: 5,
    diversify_sectors: true,
    max_sector_allocation_pct: 40,
    target_monthly_return: 3,
    target_annual_return: 30,
    expected_win_rate: 80,
    profit_factor: 2.5
  });

  const token = localStorage.getItem('session_id');
  
  // Fetch lot sizes from API
  const fetchLotSizes = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/lot-sizes`);
      if (res.ok) {
        const data = await res.json();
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
      const res = await fetch(`${API}/strategy/wheel/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPositions(data.positions || []);
        setAvailableStocks(data.stocks || []);
        setIsRunning(data.is_running);
        setAnalytics(data.analytics);
        if (data.settings) setSettings(prev => ({ ...prev, ...data.settings }));
      }
    } catch (e) {
      console.error('Error:', e);
      
      // ========== MOCK DATA - PAPER TRADING DEMO ==========
      // Active Wheel positions with paper trading
      setPositions([
        { 
          id: 1, 
          symbol: 'RELIANCE', 
          phase: 'SELL PUT', 
          put_strike: 2400, 
          current_premium: 52, 
          expiry: '06-Feb-2026', 
          cycles: 4, 
          premium_collected: 28500, 
          total_pnl: 22800, 
          lot_size: stockLotSizes.RELIANCE || 250,
          entry_date: '2026-01-15',
          avg_monthly_return: 3.2
        },
        { 
          id: 2, 
          symbol: 'HDFCBANK', 
          phase: 'SELL CALL', 
          call_strike: 1720, 
          cost_basis: 1665, 
          current_premium: 32, 
          expiry: '06-Feb-2026', 
          cycles: 3, 
          premium_collected: 18700, 
          total_pnl: 14200, 
          shares: stockLotSizes.HDFCBANK || 550, 
          cmp: 1695, 
          lot_size: stockLotSizes.HDFCBANK || 550,
          assigned_date: '2026-01-10'
        },
        { 
          id: 3, 
          symbol: 'TCS', 
          phase: 'ASSIGNED', 
          cost_basis: 3820, 
          cmp: 3895, 
          cycles: 2, 
          premium_collected: 8500, 
          total_pnl: 21625,  // (3895-3820)*175 + 8500
          shares: stockLotSizes.TCS || 175, 
          lot_size: stockLotSizes.TCS || 175,
          assigned_date: '2026-01-20',
          unrealized_stock_pnl: 13125
        },
        {
          id: 4,
          symbol: 'INFY',
          phase: 'SELL PUT',
          put_strike: 1480,
          current_premium: 28,
          expiry: '30-Jan-2026',
          cycles: 2,
          premium_collected: 9800,
          total_pnl: 7200,
          lot_size: stockLotSizes.INFY || 400,
          entry_date: '2026-01-22',
          days_to_expiry: 1
        }
      ]);
      
      // Available stocks for new wheel
      setAvailableStocks([
        { symbol: 'TATAMOTORS', ltp: 928, change: 2.1, lot_size: stockLotSizes.TATAMOTORS || 575, put_iv: 38, margin: 92000, sector: 'Auto' },
        { symbol: 'BAJFINANCE', ltp: 6920, change: 0.8, lot_size: stockLotSizes.BAJFINANCE || 75, put_iv: 32, margin: 125000, sector: 'Finance' },
        { symbol: 'ICICIBANK', ltp: 1095, change: 1.4, lot_size: stockLotSizes.ICICIBANK || 700, put_iv: 21, margin: 98000, sector: 'Banking' },
        { symbol: 'SBIN', ltp: 785, change: 1.8, lot_size: stockLotSizes.SBIN || 750, put_iv: 24, margin: 78000, sector: 'Banking' },
        { symbol: 'LT', ltp: 3480, change: -0.5, lot_size: stockLotSizes.LT || 150, put_iv: 19, margin: 85000, sector: 'Industrial' },
      ]);
      
      // Paper trading analytics
      setAnalytics({ 
        total_capital: 500000,
        used_margin: 285000,
        available_margin: 215000,
        total_premium: 65500, 
        total_pnl: 65825,
        unrealized_pnl: 13125,
        realized_pnl: 52700,
        monthly_yield: 4.2, 
        win_rate: 85,
        total_cycles: 11,
        avg_days_per_cycle: 18,
        assignment_rate: 27,
        active_wheels: 4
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
    const interval = setInterval(fetchData, 60000);
    const marketInterval = setInterval(fetchMarketData, 10000);
    return () => {
      clearInterval(interval);
      clearInterval(marketInterval);
    };
  }, [fetchData, fetchLotSizes, fetchMarketData]);

  const handleAction = async (positionId, action) => {
    try {
      await fetch(`${API}/strategy/wheel/position/${positionId}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const startWheel = async (stock) => {
    try {
      await fetch(`${API}/strategy/wheel/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ symbol: stock.symbol })
      });
      setShowAddPosition(false);
      setSelectedStock(null);
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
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
              <CircleDollarSign className="w-6 h-6 text-cyan-400" />
              Wheel Strategy
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Sell puts → Get assigned → Sell covered calls → Repeat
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
              onClick={() => setShowAddPosition(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700"
            >
              <CircleDollarSign className="w-4 h-4" />
              Start Wheel
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-500/30">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400">Premium Collected</span>
            </div>
            <p className="text-xl font-bold text-emerald-400">₹{(analytics?.total_premium || 0).toLocaleString()}</p>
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
              <Percent className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">Monthly Yield</span>
            </div>
            <p className="text-xl font-bold text-amber-400">{analytics?.monthly_yield || 0}%</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/10 border border-violet-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-violet-400" />
              <span className="text-xs text-gray-400">Active Wheels</span>
            </div>
            <p className="text-xl font-bold text-white">{positions.length}</p>
          </div>
        </div>

        {/* How Wheel Works */}
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
          <h3 className="font-medium text-cyan-400 mb-3 flex items-center gap-2">
            <CircleDollarSign className="w-4 h-4" />
            How The Wheel Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-5 h-5 rounded-full bg-amber-500/30 flex items-center justify-center text-xs text-amber-400">1</span>
                <span className="font-medium text-amber-400 text-sm">Sell Put</span>
              </div>
              <p className="text-xs text-gray-400">Sell cash-secured put at desired buy price</p>
            </div>
            <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/30">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-5 h-5 rounded-full bg-violet-500/30 flex items-center justify-center text-xs text-violet-400">2</span>
                <span className="font-medium text-violet-400 text-sm">Get Assigned</span>
              </div>
              <p className="text-xs text-gray-400">If put expires ITM, buy shares at strike price</p>
            </div>
            <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-5 h-5 rounded-full bg-cyan-500/30 flex items-center justify-center text-xs text-cyan-400">3</span>
                <span className="font-medium text-cyan-400 text-sm">Sell Call</span>
              </div>
              <p className="text-xs text-gray-400">Sell covered call above your cost basis</p>
            </div>
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-5 h-5 rounded-full bg-emerald-500/30 flex items-center justify-center text-xs text-emerald-400">4</span>
                <span className="font-medium text-emerald-400 text-sm">Repeat</span>
              </div>
              <p className="text-xs text-gray-400">When called away, start over with puts</p>
            </div>
          </div>
        </div>

        {/* Active Positions */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Active Wheel Positions</h2>
          {positions.length === 0 ? (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <CircleDollarSign className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No active wheel positions</p>
              <p className="text-gray-500 text-sm mt-1">Click "Start Wheel" to begin</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {positions.map(pos => (
                <WheelCard key={pos.id} position={pos} onAction={handleAction} />
              ))}
            </div>
          )}
        </div>

        {/* Charts and Tools Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <PerformanceChart data={[
            { month: 'Jan', pnl: 12500 },
            { month: 'Feb', pnl: 15200 },
            { month: 'Mar', pnl: 8700 },
            { month: 'Apr', pnl: 18200 },
            { month: 'May', pnl: 14500 },
            { month: 'Jun', pnl: 11200 },
          ]} />
          <WheelCycleViz positions={positions} />
          <WheelToolsIntegration />
        </div>

        {/* Lot Sizes Reference (API-fetched) */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <h3 className="font-medium text-white mb-3 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-400" />
            F&O Stock Lot Sizes (API)
          </h3>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
            {Object.entries(stockLotSizes).slice(0, 8).map(([sym, lot]) => (
              <div key={sym} className="p-2 rounded bg-white/5 text-center">
                <span className="text-xs text-gray-400">{sym}</span>
                <p className="text-sm font-medium text-white">{lot}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Add Position Modal */}
        {showAddPosition && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-2xl p-6 rounded-2xl bg-gray-900 border border-white/10 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Start New Wheel</h3>
                <button onClick={() => { setShowAddPosition(false); setSelectedStock(null); }} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <p className="text-sm text-gray-400 mb-4">Select a stock to start the wheel strategy:</p>
              
              <div className="grid grid-cols-2 gap-4">
                {availableStocks.map(stock => (
                  <StockSelectCard key={stock.symbol} stock={stock} onSelect={startWheel} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-2xl bg-gray-900 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Wheel Strategy Settings</h3>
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
                    <label className="block text-sm text-gray-400 mb-1">Max Positions</label>
                    <input
                      type="number"
                      value={settings.max_positions}
                      onChange={e => setSettings(prev => ({ ...prev, max_positions: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Target Monthly %</label>
                    <input
                      type="number"
                      step="0.5"
                      value={settings.target_monthly_return}
                      onChange={e => setSettings(prev => ({ ...prev, target_monthly_return: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Put Delta</label>
                    <input
                      type="number"
                      step="0.05"
                      value={settings.put_delta}
                      onChange={e => setSettings(prev => ({ ...prev, put_delta: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Call Delta</label>
                    <input
                      type="number"
                      step="0.05"
                      value={settings.call_delta}
                      onChange={e => setSettings(prev => ({ ...prev, call_delta: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Roll at Days to Expiry</label>
                  <input
                    type="number"
                    value={settings.roll_at_days}
                    onChange={e => setSettings(prev => ({ ...prev, roll_at_days: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full py-2 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700"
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
