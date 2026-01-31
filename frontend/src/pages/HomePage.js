import { useState, useEffect, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  PieChart, Lock, ChevronRight, Layers, ScanLine, Brain,
  Sparkles, Rocket, Crown, ExternalLink, Users, BookOpen,
  Activity, Calculator, Star, Bell, Newspaper
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import StockChartModal from '../components/StockChartModal';

const API = (process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app') + '/api';

// ═══════════════════════════════════════════════════════════════════════════════
// EMERGENT ANIMATION VARIANTS
// ═══════════════════════════════════════════════════════════════════════════════
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};

// Check subscription status
const hasAccess = (user) => {
  if (!user) return false;
  if (user.is_admin || user.has_free_access) return true;
  return user.is_paid && new Date(user.subscription_end) > new Date();
};

// Quick action buttons for mobile
const quickActions = [
  { icon: ScanLine, label: 'Scanners', path: '/scanners/gainers', color: 'emerald' },
  { icon: Layers, label: 'Options', path: '/option-chain', color: 'violet' },
  { icon: BarChart3, label: 'OI Data', path: '/oi-analytics', color: 'cyan' },
  { icon: Calculator, label: 'Calculate', path: '/tools/margin', color: 'amber' },
];

// Main feature cards
const features = [
  { 
    title: 'Option Chain', 
    desc: 'Real-time Greeks, OI analysis',
    icon: Layers, 
    path: '/option-chain', 
    color: 'violet',
    premium: true 
  },
  { 
    title: 'AI Signals', 
    desc: 'Smart buy/sell signals',
    icon: Brain, 
    path: '/tools/trade-signals', 
    color: 'fuchsia',
    premium: true 
  },
  { 
    title: 'FII / DII', 
    desc: 'Institutional activity',
    icon: Users, 
    path: '/fii-dii', 
    color: 'cyan',
    premium: true 
  },
  { 
    title: 'Scanners', 
    desc: 'Find opportunities',
    icon: ScanLine, 
    path: '/scanners/gainers', 
    color: 'emerald',
    premium: true 
  },
  { 
    title: 'Journal', 
    desc: 'Track your trades',
    icon: BookOpen, 
    path: '/journal', 
    color: 'amber',
    premium: true 
  },
  { 
    title: 'OI Analytics', 
    desc: 'OI buildup analysis',
    icon: BarChart3, 
    path: '/oi-analytics', 
    color: 'rose',
    premium: true 
  },
  { 
    title: 'Payoff Analyzer', 
    desc: 'Options strategy builder',
    icon: Calculator, 
    path: '/payoff', 
    color: 'blue',
    premium: true 
  },
  { 
    title: 'Market Calendar', 
    desc: 'Events & holidays',
    icon: Target, 
    path: '/calendar', 
    color: 'emerald',
    premium: false 
  },
  { 
    title: 'Price Alerts', 
    desc: 'Get notified on price',
    icon: Bell, 
    path: '/alerts', 
    color: 'amber',
    premium: true 
  },
  { 
    title: 'Watchlist', 
    desc: 'Track your stocks',
    icon: Star, 
    path: '/watchlist', 
    color: 'violet',
    premium: false 
  },
  { 
    title: 'Market News', 
    desc: 'Latest financial news',
    icon: Newspaper, 
    path: '/news', 
    color: 'cyan',
    premium: false 
  },
  { 
    title: 'All Tools', 
    desc: 'Explore all features',
    icon: Rocket, 
    path: '/tools', 
    color: 'fuchsia',
    premium: false 
  },
];

// Color mappings
const colors = {
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/30', text: 'text-violet-400', gradient: 'from-violet-600 to-purple-700' },
  fuchsia: { bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/30', text: 'text-fuchsia-400', gradient: 'from-fuchsia-600 to-pink-700' },
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-400', gradient: 'from-cyan-600 to-blue-700' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', gradient: 'from-emerald-600 to-green-700' },
  amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', gradient: 'from-amber-600 to-orange-700' },
  rose: { bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400', gradient: 'from-rose-600 to-red-700' },
  red: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400', gradient: 'from-red-600 to-rose-700' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400', gradient: 'from-blue-600 to-indigo-700' },
};

// Feature Card Component - Emergent Glass with Motion
const FeatureCard = memo(({ feature, isPremium, onClick, index }) => {
  const c = colors[feature.color];
  const Icon = feature.icon;
  const locked = feature.premium && !isPremium;

  return (
    <motion.div 
      variants={itemVariants}
      whileTap={{ scale: 0.97 }}
      onClick={() => onClick(locked ? '/pricing' : feature.path)}
      className={`group relative p-3 sm:p-5 rounded-xl sm:rounded-2xl border ${c.border} cursor-pointer transition-all duration-300 overflow-hidden`}
    >
      {/* Glass background */}
      <div className={`absolute inset-0 ${c.bg} backdrop-blur-sm`} />
      
      {/* Hover glow */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br ${c.gradient} transition-opacity duration-500`} style={{ opacity: 0.05 }} />

      {/* Lock Badge */}
      {locked && (
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 backdrop-blur-sm">
          <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400" />
        </div>
      )}

      {/* Icon - Enhanced with glow */}
      <div className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-xl bg-gradient-to-br ${c.gradient} flex items-center justify-center mb-2 sm:mb-4 shadow-lg group-hover:scale-105 transition-transform duration-300`}>
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
      </div>

      {/* Content */}
      <h3 className="relative text-xs sm:text-lg font-semibold text-white mb-0.5 truncate group-hover:text-white/90">
        {feature.title}
      </h3>
      <p className="relative text-[10px] sm:text-sm text-zinc-400 leading-tight line-clamp-2">
        {feature.desc}
      </p>
      
      {/* Arrow indicator */}
      <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-zinc-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all sm:block hidden" />
    </motion.div>
  );
});

// Compact Market Stats for mobile header - Clickable to open TradingView
const MobileMarketBar = memo(({ marketData }) => {
  // Open TradingView app with symbol
  const openTradingView = (symbol) => {
    const tvSymbols = {
      NIFTY: 'NSE:NIFTY',
      BANKNIFTY: 'NSE:BANKNIFTY',
      MIDCAP: 'NSE:NIFTY_MID_SELECT',
      FINNIFTY: 'NSE:FINNIFTY',
      VIX: 'NSE:INDIAVIX',
      SENSEX: 'BSE:SENSEX'
    };
    const tvSymbol = tvSymbols[symbol] || `NSE:${symbol}`;
    window.open(`https://www.tradingview.com/chart/?symbol=${tvSymbol}`, '_blank');
  };
  
  // Compact index card for mobile
  const IndexCard = ({ name, data, tvKey, isVix = false }) => (
    <div 
      onClick={() => openTradingView(tvKey)} 
      className={`flex-shrink-0 px-2 py-1.5 rounded-lg border active:scale-95 transition-transform cursor-pointer min-w-[70px] ${isVix ? 'bg-amber-500/10 border-amber-500/30' : 'bg-white/5 border-white/10'}`}
    >
      <p className={`text-[7px] ${isVix ? 'text-amber-400' : 'text-gray-500'}`}>{name}</p>
      <p className="text-[9px] font-semibold text-white truncate">{data.value}</p>
      <div className="flex items-center gap-0.5">
        <span className={`text-[8px] font-bold ${isVix ? (data.positive ? 'text-red-400' : 'text-emerald-400') : (data.positive ? 'text-emerald-400' : 'text-red-400')}`}>
          {data.positive ? '+' : ''}{data.change}
        </span>
        <span className={`text-[7px] ${isVix ? (data.positive ? 'text-red-400' : 'text-emerald-400') : (data.positive ? 'text-emerald-400' : 'text-red-400')}`}>
          ({data.percent})
        </span>
      </div>
    </div>
  );
  
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide -mx-2 px-2">
      <IndexCard name="NIFTY" data={marketData.nifty} tvKey="NIFTY" />
      <IndexCard name="BANKNIFTY" data={marketData.bankNifty} tvKey="BANKNIFTY" />
      <IndexCard name="FINNIFTY" data={marketData.finNifty} tvKey="FINNIFTY" />
      <IndexCard name="MIDCAP" data={marketData.midcapNifty} tvKey="MIDCAP" />
      <IndexCard name="VIX" data={marketData.vix} tvKey="VIX" isVix={true} />
    </div>
  );
});

// Quick Action Button for mobile
const QuickActionBtn = memo(({ icon: Icon, label, path, color, onClick }) => (
  <button 
    onClick={() => onClick(path)}
    className={`flex flex-col items-center gap-1 p-2 rounded-xl bg-${color}-500/10 border border-${color}-500/30 active:scale-95 transition-transform`}
  >
    <Icon className={`w-5 h-5 text-${color}-400`} />
    <span className="text-[9px] text-gray-300 font-medium">{label}</span>
  </button>
));

// Market Stats Card - Compact for mobile, clickable for TradingView
const StatCard = memo(({ label, value, change, percent, positive, tvSymbol, isVix = false }) => {
  const openTradingView = () => {
    if (tvSymbol) {
      window.open(`https://www.tradingview.com/chart/?symbol=${tvSymbol}`, '_blank');
    }
  };
  
  // For VIX, positive change is bad (red), negative is good (green)
  const changeColor = isVix 
    ? (positive ? 'text-red-400' : 'text-emerald-400')
    : (positive ? 'text-emerald-400' : 'text-red-400');
  
  return (
    <div 
      onClick={openTradingView}
      className={`p-2 sm:p-3 rounded-lg sm:rounded-xl bg-white/5 border border-white/10 ${tvSymbol ? 'cursor-pointer hover:bg-white/10 active:scale-[0.98] transition-all' : ''}`}
    >
      <p className="text-[9px] sm:text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="text-xs sm:text-lg font-bold text-white">{value}</p>
      <div className="flex items-center gap-1 flex-wrap">
        {change && (
          <span className={`text-[9px] sm:text-sm font-semibold ${changeColor}`}>
            {positive ? '+' : ''}{change}
          </span>
        )}
        {percent && (
          <span className={`text-[8px] sm:text-xs ${changeColor}`}>
            ({positive ? '+' : ''}{percent})
          </span>
        )}
      </div>
    </div>
  );
});

// FNO Stock Card Component - Super compact for mobile
const FNOStockCard = memo(({ stock, isGainer, onClick }) => (
  <div 
    onClick={() => onClick(stock.symbol)}
    className={`p-1.5 sm:p-3 rounded-lg sm:rounded-xl border ${isGainer ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'} active:scale-[0.98] transition-all cursor-pointer`}
  >
    <div className="flex items-center justify-between">
      <p className="font-semibold text-white text-[10px] sm:text-sm truncate flex-1">{stock.symbol}</p>
      <p className={`font-bold text-[10px] sm:text-sm ${isGainer ? 'text-emerald-400' : 'text-red-400'}`}>
        {stock.change}
      </p>
    </div>
  </div>
));

export default function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [marketData, setMarketData] = useState({
    nifty: { value: '--', change: '--', percent: '--', positive: true },
    bankNifty: { value: '--', change: '--', percent: '--', positive: true },
    sensex: { value: '--', change: '--', percent: '--', positive: true },
    midcapNifty: { value: '--', change: '--', percent: '--', positive: true },
    finNifty: { value: '--', change: '--', percent: '--', positive: true },
    vix: { value: '--', change: '--', percent: '--', positive: true },
  });
  const [fnoGainers, setFnoGainers] = useState([]);
  const [fnoLosers, setFnoLosers] = useState([]);
  const [fnoLoading, setFnoLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [chartSymbol, setChartSymbol] = useState(null); // For chart modal

  // Fetch FNO stocks data
  useEffect(() => {
    const fetchFNOData = async () => {
      try {
        const res = await fetch(`${API}/scanners/fno-stocks`);
        if (res.ok) {
          const data = await res.json();
          // Separate gainers and losers
          const gainers = data.filter(s => s.type === 'GAINER').slice(0, 10);
          const losers = data.filter(s => s.type === 'LOSER').slice(0, 10);
          setFnoGainers(gainers);
          setFnoLosers(losers);
        }
      } catch (e) {
        console.error('Error fetching FNO data:', e);
      } finally {
        setFnoLoading(false);
      }
    };
    
    fetchFNOData();
    // Refresh every 60 seconds
    const interval = setInterval(fetchFNOData, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch real market data
  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const res = await fetch(`${API}/ticker-data`);
        if (res.ok) {
          const data = await res.json();
          
          // Find all indices from ticker data
          const nifty = data.find(i => i.symbol === 'NIFTY');
          const bankNifty = data.find(i => i.symbol === 'BANKNIFTY');
          const sensex = data.find(i => i.symbol === 'SENSEX');
          const midcapNifty = data.find(i => i.symbol === 'MIDCPNIFTY' || i.symbol === 'MIDCAP');
          const finNifty = data.find(i => i.symbol === 'FINNIFTY');
          const vix = data.find(i => i.symbol === 'INDIA_VIX' || i.symbol === 'INDIAVIX' || i.symbol === 'VIX');
          
          // Helper to calculate point change from price and percent
          const calcPointChange = (price, percentChange) => {
            const prevPrice = price / (1 + percentChange / 100);
            const pointChange = price - prevPrice;
            return pointChange.toFixed(2);
          };
          
          setMarketData(prevData => ({
            nifty: nifty ? {
              value: Number(nifty.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: calcPointChange(nifty.price, nifty.change),
              percent: Number(nifty.change).toFixed(2) + '%',
              positive: nifty.is_positive
            } : prevData.nifty,
            bankNifty: bankNifty ? {
              value: Number(bankNifty.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: calcPointChange(bankNifty.price, bankNifty.change),
              percent: Number(bankNifty.change).toFixed(2) + '%',
              positive: bankNifty.is_positive
            } : prevData.bankNifty,
            sensex: sensex ? {
              value: Number(sensex.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: calcPointChange(sensex.price, sensex.change),
              percent: Number(sensex.change).toFixed(2) + '%',
              positive: sensex.is_positive
            } : prevData.sensex,
            midcapNifty: midcapNifty ? {
              value: Number(midcapNifty.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: calcPointChange(midcapNifty.price, midcapNifty.change),
              percent: Number(midcapNifty.change).toFixed(2) + '%',
              positive: midcapNifty.is_positive
            } : prevData.midcapNifty,
            finNifty: finNifty ? {
              value: Number(finNifty.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: calcPointChange(finNifty.price, finNifty.change),
              percent: Number(finNifty.change).toFixed(2) + '%',
              positive: finNifty.is_positive
            } : prevData.finNifty,
            vix: vix ? {
              value: Number(vix.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: calcPointChange(vix.price, vix.change),
              percent: Number(vix.change).toFixed(2) + '%',
              positive: vix.is_positive
            } : prevData.vix
          }));
        }
      } catch (e) {
        console.error('Error fetching market data:', e);
      }
    };
    
    fetchMarketData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // First check localStorage for user data
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setLoading(false);
          return;
        }
        
        // Fallback to API call with session_id
        const token = localStorage.getItem('session_id');
        if (token) {
          const res = await fetch(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: 'include'
          });
          if (res.ok) {
            const userData = await res.json();
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          }
        }
      } catch (e) {
        console.error('Error fetching user:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const isPremium = hasAccess(user);
  const goTo = (path) => navigate(path);
  
  // Open stock chart modal
  const openChart = (symbol) => {
    // Clean symbol (remove .NS suffix if present)
    const cleanSymbol = symbol.replace('.NS', '').replace(/\s/g, '');
    setChartSymbol(cleanSymbol);
  };
  
  // Close chart modal
  const closeChart = () => setChartSymbol(null);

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
      {/* MOBILE VERSION - Clean layout */}
      <div className="sm:hidden">
        <div className="px-4 py-3">
          {/* Logo & Brand Card */}
          <div className="flex items-center gap-3 p-3 mb-4 rounded-2xl bg-gradient-to-r from-violet-600/20 via-fuchsia-600/15 to-purple-600/20 border border-violet-500/30">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 p-1.5 border border-white/10 flex-shrink-0">
              <img 
                src="/ms-logo-cropped.png" 
                alt="Money Saarthi"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                Money Saarthi
              </span>
              <span className="text-xs text-violet-400">F&O Trading Companion</span>
            </div>
          </div>

          {/* Welcome Card */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-500">Welcome</p>
              <p className="text-lg font-bold text-white">{user?.name?.split(' ')[0] || 'Trader'}</p>
            </div>
            {!isPremium && (
              <Link to="/pricing" className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-semibold">
                <Crown className="w-4 h-4" />
                PRO
              </Link>
            )}
          </div>

          {/* Index Cards - 2 per row */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {/* NIFTY */}
            <div 
              onClick={() => openChart('NIFTY')}
              className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 border border-emerald-500/30 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <p className="text-[10px] text-gray-400 mb-0.5">NIFTY 50</p>
              <p className="text-lg font-bold text-white">{marketData.nifty.value}</p>
              <p className={`text-sm font-bold ${marketData.nifty.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketData.nifty.positive ? '+' : ''}{marketData.nifty.change} ({marketData.nifty.percent})
              </p>
            </div>

            {/* BANKNIFTY */}
            <div 
              onClick={() => openChart('BANKNIFTY')}
              className="p-3 rounded-xl bg-gradient-to-br from-violet-500/15 to-violet-500/5 border border-violet-500/30 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <p className="text-[10px] text-gray-400 mb-0.5">BANK NIFTY</p>
              <p className="text-lg font-bold text-white">{marketData.bankNifty.value}</p>
              <p className={`text-sm font-bold ${marketData.bankNifty.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketData.bankNifty.positive ? '+' : ''}{marketData.bankNifty.change} ({marketData.bankNifty.percent})
              </p>
            </div>

            {/* SENSEX */}
            <div 
              onClick={() => openChart('SENSEX')}
              className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/15 to-cyan-500/5 border border-cyan-500/30 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <p className="text-[10px] text-gray-400 mb-0.5">SENSEX</p>
              <p className="text-lg font-bold text-white">{marketData.sensex.value}</p>
              <p className={`text-sm font-bold ${marketData.sensex.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketData.sensex.positive ? '+' : ''}{marketData.sensex.change} ({marketData.sensex.percent})
              </p>
            </div>

            {/* FINNIFTY */}
            <div 
              onClick={() => openChart('FINNIFTY')}
              className="p-3 rounded-xl bg-gradient-to-br from-amber-500/15 to-amber-500/5 border border-amber-500/30 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <p className="text-[10px] text-gray-400 mb-0.5">FIN NIFTY</p>
              <p className="text-lg font-bold text-white">{marketData.finNifty.value}</p>
              <p className={`text-sm font-bold ${marketData.finNifty.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketData.finNifty.positive ? '+' : ''}{marketData.finNifty.change} ({marketData.finNifty.percent})
              </p>
            </div>
          </div>

          {/* FNO Movers - Gainers & Losers Side by Side */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold text-white">🔥 FNO Movers</p>
              <Link to="/fno-stocks" className="text-xs text-violet-400 font-medium">View All →</Link>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {/* LEFT - Gainers */}
              <div className="space-y-1.5">
                <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Gainers
                </p>
                {fnoGainers.slice(0, 4).map(stock => (
                  <div 
                    key={stock.symbol}
                    onClick={() => openChart(stock.symbol)}
                    className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white truncate">{stock.symbol}</p>
                      <p className="text-xs font-bold text-emerald-400">{stock.change}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* RIGHT - Losers */}
              <div className="space-y-1.5">
                <p className="text-xs text-red-400 font-semibold flex items-center gap-1">
                  <TrendingDown className="w-3 h-3" /> Losers
                </p>
                {fnoLosers.slice(0, 4).map(stock => (
                  <div 
                    key={stock.symbol}
                    onClick={() => openChart(stock.symbol)}
                    className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white truncate">{stock.symbol}</p>
                      <p className="text-xs font-bold text-red-400">{stock.change}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Tools - 2 per row with 3D icons */}
          <div className="mb-4">
            <p className="text-base font-bold text-white mb-3">Quick Tools</p>
            <div className="grid grid-cols-2 gap-3">
              {features.map(feature => {
                const c = colors[feature.color];
                const Icon = feature.icon;
                const locked = feature.premium && !isPremium;
                return (
                  <div 
                    key={feature.title}
                    onClick={() => goTo(locked ? '/pricing' : feature.path)}
                    className={`p-4 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 cursor-pointer active:scale-[0.97] transition-all relative backdrop-blur-sm`}
                    style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)' }}
                  >
                    {locked && (
                      <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-amber-500/30 border border-amber-500/50">
                        <Lock className="w-3 h-3 text-amber-400" />
                      </div>
                    )}
                    {/* 3D Icon Container */}
                    <div 
                      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 relative`}
                      style={{ 
                        background: `linear-gradient(145deg, var(--tw-gradient-from) 0%, var(--tw-gradient-to) 100%)`,
                        boxShadow: `0 6px 20px ${c.text.replace('text-', 'rgb(').replace('-400', ', 0.4)')}, inset 0 2px 4px rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.2)`,
                        transform: 'perspective(100px) rotateX(5deg)'
                      }}
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.gradient} flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white drop-shadow-lg" />
                      </div>
                    </div>
                    <p className="text-sm font-bold text-white">{feature.title}</p>
                    <p className="text-[11px] text-gray-400 line-clamp-1">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP VERSION - Original layout */}
      <div className="hidden sm:block min-h-screen px-4 md:p-6 lg:p-8">
        {/* Logo & Brand Card - Desktop */}
        <div className="flex items-center gap-4 p-4 mb-6 rounded-2xl bg-gradient-to-r from-violet-600/20 via-fuchsia-600/15 to-purple-600/20 border border-violet-500/30 max-w-md">
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 p-2 border border-white/10 flex-shrink-0">
            <img 
              src="/ms-logo-cropped.png" 
              alt="Money Saarthi"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
              Money Saarthi
            </span>
            <span className="text-sm text-violet-400">F&O Trading Companion</span>
          </div>
        </div>

        {/* Hero Section */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 lg:p-10 border border-white/[0.08]" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.1) 50%, rgba(15, 15, 30, 0.95) 100%)' }}>
            <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-2 mb-2"
              >
                <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
                <span className="text-violet-300 text-sm font-medium">
                  {user ? `Welcome, ${user.name?.split(' ')[0]}!` : 'Welcome'}
                </span>
              </motion.div>

              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 tracking-tight"
              >
                Trading 
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent"> Command Center</span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-zinc-400 text-lg max-w-2xl mb-6"
              >
                Powerful tools for options trading, market analysis, and smart investment decisions.
              </motion.p>

              {/* Market Indices - 6 cards */}
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-3 md:grid-cols-6 gap-2 max-w-5xl"
              >
                <motion.div variants={itemVariants}>
                  <StatCard label="NIFTY 50" value={marketData.nifty.value} change={marketData.nifty.change} percent={marketData.nifty.percent} positive={marketData.nifty.positive} tvSymbol="NSE:NIFTY" />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <StatCard label="BANK NIFTY" value={marketData.bankNifty.value} change={marketData.bankNifty.change} percent={marketData.bankNifty.percent} positive={marketData.bankNifty.positive} tvSymbol="NSE:BANKNIFTY" />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <StatCard label="FIN NIFTY" value={marketData.finNifty.value} change={marketData.finNifty.change} percent={marketData.finNifty.percent} positive={marketData.finNifty.positive} tvSymbol="NSE:FINNIFTY" />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <StatCard label="MIDCAP" value={marketData.midcapNifty.value} change={marketData.midcapNifty.change} percent={marketData.midcapNifty.percent} positive={marketData.midcapNifty.positive} tvSymbol="NSE:NIFTY_MID_SELECT" />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <StatCard label="SENSEX" value={marketData.sensex.value} change={marketData.sensex.change} percent={marketData.sensex.percent} positive={marketData.sensex.positive} tvSymbol="BSE:SENSEX" />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <StatCard label="INDIA VIX" value={marketData.vix.value} change={marketData.vix.change} percent={marketData.vix.percent} positive={marketData.vix.positive} tvSymbol="NSE:INDIAVIX" isVix={true} />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* FNO Top Gainers & Losers */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Gainers */}
            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-lg font-semibold text-white">Top Gainers</h3>
                </div>
                <Link to="/fno-stocks?tab=gainers" className="text-xs text-emerald-400 hover:text-emerald-300">
                  View All →
                </Link>
              </div>
              {fnoLoading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {fnoGainers.slice(0, 10).map(stock => (
                    <FNOStockCard key={stock.symbol} stock={stock} isGainer={true} onClick={openChart} />
                  ))}
                </div>
              )}
            </div>

            {/* Top Losers */}
            <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-red-400" />
                  <h3 className="text-lg font-semibold text-white">Top Losers</h3>
                </div>
                <Link to="/fno-stocks?tab=losers" className="text-xs text-red-400 hover:text-red-300">
                  View All →
                </Link>
              </div>
              {fnoLoading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-6 h-6 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {fnoLosers.slice(0, 10).map(stock => (
                    <FNOStockCard key={stock.symbol} stock={stock} isGainer={false} onClick={openChart} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Features */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Quick Tools</h2>
            {!isPremium && (
              <Link to="/pricing" className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-semibold">
                <Crown className="w-3.5 h-3.5" />
                Upgrade to Pro
              </Link>
            )}
          </div>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 md:grid-cols-3 gap-4"
          >
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} isPremium={isPremium} onClick={goTo} index={index} />
            ))}
          </motion.div>
        </section>

        {/* Bottom CTA */}
        {!isPremium && (
          <section className="mt-8">
            <div className="relative overflow-hidden rounded-2xl p-6 md:p-8 border border-violet-500/30" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(168, 85, 247, 0.1) 100%)' }}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 rounded-full blur-3xl" />
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Unlock Full Potential</h3>
                  <p className="text-gray-400">Get access to all premium tools, scanners, and real-time data.</p>
                </div>
                <button 
                  onClick={() => navigate('/pricing')}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:shadow-xl hover:shadow-violet-500/30 hover:scale-105 transition-all"
                >
                  <Rocket className="w-5 h-5" />
                  Start Pro Trial
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
      
      {/* Stock Chart Modal */}
      {chartSymbol && (
        <StockChartModal 
          symbol={chartSymbol} 
          onClose={closeChart} 
          darkMode={true} 
        />
      )}
    </PageLayout>
  );
}
