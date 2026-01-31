import { useState, useEffect, useCallback } from 'react';
import { 
  Search, RefreshCw, TrendingUp, TrendingDown, 
  AlertTriangle, Activity, DollarSign, Target,
  Flame, BarChart2, Filter, ArrowUpRight, ArrowDownRight,
  Zap, Eye, Star, Clock, Volume2, Settings, X, Info, ExternalLink, LineChart, PieChart
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';

const API = (process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app') + '/api';

// Default lot sizes (will be overridden by API)
const DEFAULT_STOCK_LOT_SIZES = {
  'HDFCBANK': 550, 'ICICIBANK': 1400, 'SBIN': 1500, 'AXISBANK': 1200, 'KOTAKBANK': 400,
  'BAJFINANCE': 125, 'TCS': 175, 'INFY': 600, 'RELIANCE': 250, 'TATAMOTORS': 1400,
  'TITAN': 300, 'WIPRO': 2000, 'LT': 300, 'SUNPHARMA': 700, 'BHARTIARTL': 950
};

// Scanner Strategy Settings based on research
const SCANNER_SETTINGS = {
  // IV Rank thresholds
  iv_rank_high: 50,        // Above 50% = High IV (good for selling)
  iv_rank_low: 30,         // Below 30% = Low IV (good for buying)
  
  // Momentum criteria
  min_price_change: 1.5,   // Minimum % change for momentum signal
  volume_surge_threshold: 2.0, // 2x average volume for surge
  
  // OI analysis
  oi_change_significant: 10, // % OI change considered significant
  
  // Technical levels
  near_resistance_pct: 2,   // Within 2% of resistance = near breakout
  near_support_pct: 2,      // Within 2% of support
  
  // Risk-reward for recommendations
  default_target_pct: 30,   // Default target 30%
  default_sl_pct: 20,       // Default SL 20%
  risk_reward_min: 1.5,     // Minimum R:R ratio
  
  // Scoring weights
  weights: {
    momentum: 25,
    iv_percentile: 20,
    oi_buildup: 20,
    volume: 15,
    technical: 20
  }
};

// Stock card for scanner results
const StockOptionCard = ({ stock, onTrade }) => {
  const isCall = stock.signal === 'BULLISH';
  const signalColor = isCall ? 'text-emerald-400' : 'text-red-400';
  const signalBg = isCall ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-red-500/20 border-red-500/30';
  const lotSize = STOCK_LOT_SIZES[stock.symbol] || 100;
  const estimatedPremium = (stock.rec_premium * lotSize).toFixed(0);
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white">{stock.symbol}</h3>
          {stock.is_hot && <Flame className="w-4 h-4 text-orange-400" />}
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${signalBg} ${signalColor}`}>
          {stock.signal}
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-2 mb-3 text-center">
        <div>
          <p className="text-[10px] text-gray-500">Price</p>
          <p className="text-sm font-medium text-white">₹{stock.price?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Change</p>
          <p className={`text-sm font-medium flex items-center justify-center gap-0.5 ${stock.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {stock.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {stock.change?.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">IV Rank</p>
          <p className={`text-sm font-medium ${stock.iv_rank > 50 ? 'text-amber-400' : 'text-white'}`}>
            {stock.iv_rank?.toFixed(0)}%
          </p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Lot Size</p>
          <p className="text-sm font-medium text-cyan-400">{lotSize}</p>
        </div>
      </div>
      
      {/* Indicators */}
      <div className="flex flex-wrap gap-1 mb-3">
        {stock.momentum_strong && (
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-violet-500/20 text-violet-400">Strong Momentum</span>
        )}
        {stock.oi_buildup && (
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-400">OI Buildup</span>
        )}
        {stock.high_volume && (
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-400">High Volume</span>
        )}
        {stock.near_breakout && (
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400">Near Breakout</span>
        )}
      </div>
      
      {/* Recommended Option */}
      <div className={`p-2 rounded-lg ${isCall ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-[10px] text-gray-400">Recommended Strike</p>
            <p className={`text-sm font-medium ${signalColor}`}>
              {stock.rec_strike} {isCall ? 'CE' : 'PE'} @ ₹{stock.rec_premium?.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400">Target</p>
            <p className="text-sm font-medium text-white">{stock.target_pct}%</p>
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/10">
          <span className="text-gray-500">1 Lot Premium:</span>
          <span className="text-cyan-400 font-medium">₹{estimatedPremium}</span>
        </div>
      </div>
      
      <div className="flex gap-2 mt-3">
        <button 
          onClick={() => onTrade(stock, 'buy')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${
            isCall ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
          }`}
        >
          Trade {isCall ? 'Call' : 'Put'} ({lotSize} qty)
        </button>
        <button 
          onClick={() => onTrade(stock, 'watchlist')}
          className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white"
        >
          <Star className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default function StockOptionsScanner() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('score');
  const [searchTerm, setSearchTerm] = useState('');
  const [scannerStats, setScannerStats] = useState(null);
  
  // API-fetched lot sizes
  const [stockLotSizes, setStockLotSizes] = useState(DEFAULT_STOCK_LOT_SIZES);
  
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/strategy/stock-options/scan`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStocks(data.stocks || []);
        setScannerStats(data.stats);
      }
    } catch (e) {
      console.error('Error:', e);
      // Mock data with lot sizes from NSE F&O specifications
      setStocks([
        { symbol: 'RELIANCE', price: 2450.50, change: 2.3, iv_rank: 65, signal: 'BULLISH', is_hot: true, momentum_strong: true, oi_buildup: true, high_volume: true, rec_strike: 2500, rec_premium: 45.20, target_pct: 30, lot_size: 250 },
        { symbol: 'HDFCBANK', price: 1680.25, change: -1.2, iv_rank: 45, signal: 'BEARISH', is_hot: false, momentum_strong: false, oi_buildup: true, high_volume: false, rec_strike: 1650, rec_premium: 28.50, target_pct: 25, lot_size: 550 },
        { symbol: 'TCS', price: 3890.00, change: 1.8, iv_rank: 72, signal: 'BULLISH', is_hot: true, momentum_strong: true, oi_buildup: false, near_breakout: true, rec_strike: 3900, rec_premium: 65.00, target_pct: 35, lot_size: 175 },
        { symbol: 'INFY', price: 1520.75, change: 0.5, iv_rank: 38, signal: 'BULLISH', is_hot: false, momentum_strong: false, oi_buildup: true, high_volume: true, rec_strike: 1540, rec_premium: 22.30, target_pct: 20, lot_size: 600 },
        { symbol: 'TATAMOTORS', price: 920.50, change: 3.2, iv_rank: 58, signal: 'BULLISH', is_hot: true, momentum_strong: true, high_volume: true, near_breakout: true, rec_strike: 940, rec_premium: 18.50, target_pct: 40, lot_size: 1400 },
        { symbol: 'BAJFINANCE', price: 6890.00, change: -2.1, iv_rank: 82, signal: 'BEARISH', is_hot: true, momentum_strong: true, oi_buildup: true, rec_strike: 6800, rec_premium: 120.00, target_pct: 30, lot_size: 125 },
        { symbol: 'ICICIBANK', price: 1120.50, change: 1.4, iv_rank: 48, signal: 'BULLISH', is_hot: false, momentum_strong: true, oi_buildup: true, high_volume: true, rec_strike: 1140, rec_premium: 18.00, target_pct: 25, lot_size: 1400 },
        { symbol: 'SBIN', price: 780.25, change: 2.1, iv_rank: 55, signal: 'BULLISH', is_hot: true, momentum_strong: true, high_volume: true, near_breakout: true, rec_strike: 800, rec_premium: 12.50, target_pct: 35, lot_size: 1500 },
        { symbol: 'LT', price: 3450.00, change: -0.8, iv_rank: 42, signal: 'BEARISH', is_hot: false, momentum_strong: false, oi_buildup: true, rec_strike: 3400, rec_premium: 55.00, target_pct: 25, lot_size: 300 },
      ]);
      setScannerStats({ bullish: 6, bearish: 3, high_iv: 4, hot_stocks: 5 });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
    fetchLotSizes();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData, fetchLotSizes]);

  const handleTrade = (stock, action) => {
    if (action === 'buy') {
      alert(`Opening trade for ${stock.symbol} ${stock.rec_strike} ${stock.signal === 'BULLISH' ? 'CE' : 'PE'}`);
    } else {
      alert(`Added ${stock.symbol} to watchlist`);
    }
  };

  const filteredStocks = stocks
    .filter(s => {
      if (filter === 'bullish') return s.signal === 'BULLISH';
      if (filter === 'bearish') return s.signal === 'BEARISH';
      if (filter === 'high_iv') return s.iv_rank > 50;
      if (filter === 'hot') return s.is_hot;
      return true;
    })
    .filter(s => s.symbol.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'score') return (b.is_hot ? 1 : 0) - (a.is_hot ? 1 : 0);
      if (sortBy === 'change') return Math.abs(b.change) - Math.abs(a.change);
      if (sortBy === 'iv') return b.iv_rank - a.iv_rank;
      return 0;
    });

  return (
    <PageLayout>
      <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Flame className="w-6 h-6 text-amber-400" />
              Stock Options Scanner
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Find best stock options with high IV, momentum & OI buildup
            </p>
          </div>
          
          <button 
            onClick={fetchData} 
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 font-medium hover:bg-amber-500/30"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Scan Now
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-600/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-400">Bullish</span>
            </div>
            <p className="text-xl font-bold text-emerald-400">{scannerStats?.bullish || 0}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-600/10 border border-red-500/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-red-400" />
              <span className="text-xs text-gray-400">Bearish</span>
            </div>
            <p className="text-xl font-bold text-red-400">{scannerStats?.bearish || 0}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <BarChart2 className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">High IV</span>
            </div>
            <p className="text-xl font-bold text-amber-400">{scannerStats?.high_iv || 0}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-600/10 border border-orange-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-xs text-gray-400">Hot Stocks</span>
            </div>
            <p className="text-xl font-bold text-orange-400">{scannerStats?.hot_stocks || 0}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400"
            />
          </div>
          
          <div className="flex gap-2">
            {['all', 'bullish', 'bearish', 'high_iv', 'hot'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === f 
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {f === 'all' ? 'All' : f === 'high_iv' ? 'High IV' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
          >
            <option value="score">Sort by Score</option>
            <option value="change">Sort by Change</option>
            <option value="iv">Sort by IV</option>
          </select>
        </div>

        {/* Scanner Info */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <h3 className="font-medium text-amber-400 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Scanner Criteria
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-violet-400" />
              <span>Momentum Analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              <span>IV Percentile</span>
            </div>
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>OI Buildup</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Technical Levels</span>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-10 h-10 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
          </div>
        ) : filteredStocks.length === 0 ? (
          <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
            <Search className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No stocks match your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStocks.map(stock => (
              <StockOptionCard 
                key={stock.symbol} 
                stock={stock}
                onTrade={handleTrade}
              />
            ))}
          </div>
        )}

        {/* Tools Integration */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-medium text-white">Bulletproof Your Trade</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <Link to="/tools/iv-skew" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
              <div className="flex items-center gap-2">
                <LineChart className="w-3 h-3 text-emerald-400" />
                <span className="text-xs text-gray-300 group-hover:text-white">IV Analysis</span>
                <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
              </div>
              <p className="text-[9px] text-gray-500 mt-1">Check IV before entry</p>
            </Link>
            <Link to="/tools/oi-compass" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-blue-400" />
                <span className="text-xs text-gray-300 group-hover:text-white">OI Compass</span>
                <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
              </div>
              <p className="text-[9px] text-gray-500 mt-1">Support/Resistance</p>
            </Link>
            <Link to="/tools/gex" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
              <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 text-purple-400" />
                <span className="text-xs text-gray-300 group-hover:text-white">GEX Analysis</span>
                <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
              </div>
              <p className="text-[9px] text-gray-500 mt-1">Gamma exposure</p>
            </Link>
            <Link to="/tools/strategy-builder" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all group">
              <div className="flex items-center gap-2">
                <PieChart className="w-3 h-3 text-amber-400" />
                <span className="text-xs text-gray-300 group-hover:text-white">Payoff Builder</span>
                <ExternalLink className="w-2.5 h-2.5 text-gray-500 ml-auto" />
              </div>
              <p className="text-[9px] text-gray-500 mt-1">Visualize payoff</p>
            </Link>
          </div>
        </div>

        {/* Lot Sizes Reference */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <h3 className="font-medium text-white mb-3 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-cyan-400" />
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
      </div>
    </PageLayout>
  );
}
