import { useState, useEffect, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  PieChart, Lock, ChevronRight, Layers, ScanLine, Brain,
  Sparkles, Rocket, Crown, ExternalLink, Users, BookOpen
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import StockChartModal from '../components/StockChartModal';

const API = (process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001') + '/api';

// Check subscription status
const hasAccess = (user) => {
  if (!user) return false;
  if (user.is_admin || user.has_free_access) return true;
  return user.is_paid && new Date(user.subscription_end) > new Date();
};

// Main feature cards
const features = [
  { 
    title: 'Option Chain', 
    desc: 'Real-time Greeks, OI analysis, strike-wise data',
    icon: Layers, 
    path: '/option-chain', 
    color: 'violet',
    premium: true 
  },
  { 
    title: 'AI Trade Signals', 
    desc: 'Smart buy/sell signals with ML predictions',
    icon: Brain, 
    path: '/tools/trade-signals', 
    color: 'fuchsia',
    premium: true 
  },
  { 
    title: 'FII / DII Data', 
    desc: 'Track institutional investor activity',
    icon: Users, 
    path: '/fii-dii', 
    color: 'cyan',
    premium: true 
  },
  { 
    title: 'Market Scanners', 
    desc: 'Find trading opportunities in real-time',
    icon: ScanLine, 
    path: '/scanners/gainers', 
    color: 'emerald',
    premium: true 
  },
  { 
    title: 'Trading Journal', 
    desc: 'Track trades, learn from mistakes',
    icon: BookOpen, 
    path: '/journal', 
    color: 'amber',
    premium: true 
  },
  { 
    title: 'OI Analytics', 
    desc: 'Open Interest buildup & unwinding',
    icon: BarChart3, 
    path: '/oi-analytics', 
    color: 'rose',
    premium: true 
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

// Feature Card Component
const FeatureCard = memo(({ feature, isPremium, onClick }) => {
  const c = colors[feature.color];
  const Icon = feature.icon;
  const locked = feature.premium && !isPremium;

  return (
    <div 
      onClick={() => onClick(locked ? '/pricing' : feature.path)}
      className={`group relative p-5 rounded-2xl border ${c.border} ${c.bg} cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-${feature.color}-500/10`}
    >
      {/* Gradient Background */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${c.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
      
      {/* Lock Badge */}
      {locked && (
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40">
          <Lock className="w-3 h-3 text-amber-400" />
          <span className="text-[10px] text-amber-400 font-bold">PRO</span>
        </div>
      )}

      {/* Icon */}
      <div className={`w-12 h-12 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${c.text}`} />
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-violet-300 transition-colors">
        {feature.title}
      </h3>
      <p className="text-sm text-gray-400 leading-relaxed">
        {feature.desc}
      </p>

      {/* Arrow */}
      <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight className={`w-5 h-5 ${c.text}`} />
      </div>
    </div>
  );
});

// Market Stats Card
const StatCard = memo(({ label, value, change, positive }) => (
  <div className="p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 flex sm:block items-center justify-between sm:justify-start">
    <p className="text-xs text-gray-500 sm:mb-1">{label}</p>
    <div className="flex sm:block items-center gap-2 sm:gap-0">
      <p className="text-base sm:text-xl font-bold text-white">{value}</p>
      {change && (
        <p className={`text-xs sm:text-sm font-medium ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
          {positive ? '+' : ''}{change}
        </p>
      )}
    </div>
  </div>
));

// FNO Stock Card Component - Clickable to open chart
const FNOStockCard = memo(({ stock, isGainer, onClick }) => (
  <div 
    onClick={() => onClick(stock.symbol)}
    className={`p-3 rounded-xl border ${isGainer ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-400' : 'border-red-500/30 bg-red-500/5 hover:border-red-400'} hover:scale-[1.02] transition-all cursor-pointer group`}
  >
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className="flex items-center gap-1">
          <p className="font-semibold text-white text-sm group-hover:text-violet-300 transition-colors">{stock.symbol}</p>
          <ExternalLink className="w-3 h-3 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <p className="text-gray-400 text-xs">{stock.price}</p>
      </div>
      <div className={`text-right`}>
        <p className={`font-bold text-sm ${isGainer ? 'text-emerald-400' : 'text-red-400'}`}>
          {stock.change}
        </p>
        <p className="text-gray-500 text-xs">{stock.volume}</p>
      </div>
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
          
          // Find NIFTY, BANKNIFTY, and SENSEX from ticker data
          const nifty = data.find(i => i.symbol === 'NIFTY');
          const bankNifty = data.find(i => i.symbol === 'BANKNIFTY');
          const sensex = data.find(i => i.symbol === 'SENSEX');
          
          setMarketData(prevData => ({
            nifty: nifty ? {
              value: Number(nifty.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: '',
              percent: Number(nifty.change).toFixed(2) + '%',
              positive: nifty.is_positive
            } : prevData.nifty,
            bankNifty: bankNifty ? {
              value: Number(bankNifty.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: '',
              percent: Number(bankNifty.change).toFixed(2) + '%',
              positive: bankNifty.is_positive
            } : prevData.bankNifty,
            sensex: sensex ? {
              value: Number(sensex.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              change: '',
              percent: Number(sensex.change).toFixed(2) + '%',
              positive: sensex.is_positive
            } : prevData.sensex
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
      <div className="min-h-screen px-3 py-4 sm:p-4 md:p-6 lg:p-8">
        {/* Hero Section */}
        <section className="mb-8">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 lg:p-10" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.1) 50%, rgba(15, 15, 30, 0.95) 100%)' }}>
            {/* Background Effects */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              {/* Greeting */}
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-violet-400" />
                <span className="text-violet-300 text-sm font-medium">
                  {user ? `Welcome back, ${user.name?.split(' ')[0]}!` : 'Welcome to Money Saarthi'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-3">
                Your Trading 
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent"> Command Center</span>
              </h1>

              <p className="text-gray-400 text-sm sm:text-lg max-w-2xl mb-4 sm:mb-6">
                Powerful tools for options trading, market analysis, and smart investment decisions.
              </p>

              {/* Market Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 max-w-lg">
                <StatCard label="NIFTY 50" value={marketData.nifty.value} change={marketData.nifty.percent} positive={marketData.nifty.positive} />
                <StatCard label="BANK NIFTY" value={marketData.bankNifty.value} change={marketData.bankNifty.percent} positive={marketData.bankNifty.positive} />
                <StatCard label="SENSEX" value={marketData.sensex.value} change={marketData.sensex.percent} positive={marketData.sensex.positive} />
              </div>
            </div>
          </div>
        </section>

        {/* FNO Top Gainers & Losers */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Gainers */}
            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-lg font-semibold text-white">FNO Top Gainers</h3>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {fnoGainers.map(stock => (
                    <FNOStockCard key={stock.symbol} stock={stock} isGainer={true} onClick={openChart} />
                  ))}
                  {fnoGainers.length === 0 && (
                    <p className="text-gray-500 text-sm col-span-2 text-center py-4">No gainers data available</p>
                  )}
                </div>
              )}
            </div>

            {/* Top Losers */}
            <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-red-400" />
                  <h3 className="text-lg font-semibold text-white">FNO Top Losers</h3>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {fnoLosers.map(stock => (
                    <FNOStockCard key={stock.symbol} stock={stock} isGainer={false} onClick={openChart} />
                  ))}
                  {fnoLosers.length === 0 && (
                    <p className="text-gray-500 text-sm col-span-2 text-center py-4">No losers data available</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Features */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Powerful Tools</h2>
            {!isPremium && (
              <Link to="/pricing" className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-semibold hover:shadow-lg hover:shadow-violet-500/25 transition-all">
                <Crown className="w-3.5 h-3.5" />
                Upgrade to Pro
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map(feature => (
              <FeatureCard key={feature.title} feature={feature} isPremium={isPremium} onClick={goTo} />
            ))}
          </div>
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
