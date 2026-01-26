import { useState, useEffect, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, Newspaper, Calendar, Star, BookOpen, 
  Lock, ChevronRight, Layers, ScanLine, Brain, Activity, Waves,
  Users, DollarSign, Bell, CandlestickChart, ArrowUpRight, 
  Sparkles, Rocket, Eye, Shield, Crown
} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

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

// Quick access tools
const quickTools = [
  { title: 'Top Gainers', icon: TrendingUp, path: '/scanners/gainers', color: 'emerald' },
  { title: 'Top Losers', icon: TrendingDown, path: '/scanners/losers', color: 'red' },
  { title: 'Watchlist', icon: Star, path: '/watchlist', color: 'amber' },
  { title: 'Price Alerts', icon: Bell, path: '/alerts', color: 'violet' },
  { title: 'Charts', icon: CandlestickChart, path: '/chart', color: 'cyan' },
  { title: 'News', icon: Newspaper, path: '/news', color: 'fuchsia' },
  { title: 'Calendar', icon: Calendar, path: '/calendar', color: 'blue' },
  { title: 'Calculators', icon: Calculator, path: '/tools/option-calculator', color: 'emerald' },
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

// Quick Tool Button
const QuickTool = memo(({ tool, onClick }) => {
  const c = colors[tool.color];
  const Icon = tool.icon;

  return (
    <button
      onClick={() => onClick(tool.path)}
      className={`flex flex-col items-center gap-2 p-3 rounded-xl border border-white/5 hover:border-white/20 hover:bg-white/5 transition-all group`}
    >
      <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
        <Icon className={`w-5 h-5 ${c.text}`} />
      </div>
      <span className="text-xs text-gray-400 group-hover:text-white transition-colors">{tool.title}</span>
    </button>
  );
});

// Market Stats Card
const StatCard = memo(({ label, value, change, positive }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-xl font-bold text-white">{value}</p>
    {change && (
      <p className={`text-sm font-medium ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
        {positive ? '+' : ''}{change}
      </p>
    )}
  </div>
));

export default function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [marketData, setMarketData] = useState({
    nifty: { value: '23,250.10', change: '+125.45', percent: '+0.54%', positive: true },
    bankNifty: { value: '48,890.50', change: '-85.20', percent: '-0.17%', positive: false },
    sensex: { value: '76,540.30', change: '+320.15', percent: '+0.42%', positive: true },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (token) {
          const res = await fetch(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) setUser(await res.json());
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
      <div className="min-h-screen p-4 md:p-6 lg:p-8">
        {/* Hero Section */}
        <section className="mb-8">
          <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 lg:p-10" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.1) 50%, rgba(15, 15, 30, 0.95) 100%)' }}>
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

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3">
                Your Trading 
                <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent"> Command Center</span>
              </h1>

              <p className="text-gray-400 text-lg max-w-2xl mb-6">
                Powerful tools for options trading, market analysis, and smart investment decisions.
              </p>

              {/* Market Stats */}
              <div className="grid grid-cols-3 gap-3 max-w-lg">
                <StatCard label="NIFTY 50" value={marketData.nifty.value} change={marketData.nifty.percent} positive={marketData.nifty.positive} />
                <StatCard label="BANK NIFTY" value={marketData.bankNifty.value} change={marketData.bankNifty.percent} positive={marketData.bankNifty.positive} />
                <StatCard label="SENSEX" value={marketData.sensex.value} change={marketData.sensex.percent} positive={marketData.sensex.positive} />
              </div>
            </div>
          </div>
        </section>

        {/* Quick Access */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Quick Access</h2>
            <Link to="/tools" className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1">
              All Tools <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
            {quickTools.map(tool => (
              <QuickTool key={tool.title} tool={tool} onClick={goTo} />
            ))}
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
    </PageLayout>
  );
}
