import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, List, Bitcoin, Newspaper, Calendar,
  BookOpen, FileText, Star, Settings, Menu, X, ChevronDown,
  Layers, ScanLine, Brain, Activity, Eye, Waves, LayoutGrid,
  Users, DollarSign, Bell, Briefcase, CandlestickChart, Compass,
  Timer, Globe, ArrowUpRight, Shield, Percent, Filter, BarChart,
  Search, Gauge, Building2, Scale
} from 'lucide-react';
import MoneySaarthiLogo from './MoneySaarthiLogo';

// ═══════════════════════════════════════════════════════════════════════════════
// COMPREHENSIVE NAVIGATION CATEGORIES - ALL 7 CATEGORIES WITH 58+ TOOLS
// ═══════════════════════════════════════════════════════════════════════════════
const navCategories = [
  {
    id: 'scanners',
    label: 'Scanners',
    icon: ScanLine,
    color: 'from-emerald-500 to-green-600',
    items: [
      { path: '/scanners/gainers', label: 'Day Gainers', icon: TrendingUp, badge: 'Hot' },
      { path: '/scanners/losers', label: 'Day Losers', icon: TrendingDown },
      { path: '/scanners/high-volume', label: 'High Volume', icon: BarChart3 },
      { path: '/scanners/swing', label: 'Swing Scanner', icon: Waves },
      { path: '/scanners/swing-spectrum', label: 'Swing Spectrum', icon: Waves },
      { path: '/scanners/market-pulse', label: 'Market Pulse', icon: Activity },
      { path: '/scanners/sector-rotation', label: 'Sector Rotation', icon: PieChart },
      { path: '/scanners/index-mover', label: 'Index Movers', icon: Building2 },
      { path: '/scanners/price-screener', label: 'Price Screener', icon: Filter },
      { path: '/tools/pattern-scanner', label: 'Pattern Scanner', icon: Eye },
      { path: '/tools/ohlc-scanner', label: 'OHLC Scanner', icon: CandlestickChart },
    ]
  },
  {
    id: 'options',
    label: 'Options',
    icon: Layers,
    color: 'from-purple-500 to-indigo-600',
    items: [
      { path: '/options/chain', label: 'Option Chain', icon: Layers, badge: 'Core' },
      { path: '/options/oi-analytics', label: 'OI Analytics', icon: BarChart },
      { path: '/options/payoff', label: 'Payoff Analyzer', icon: Target },
      { path: '/tools/options-flow', label: 'Options Flow', icon: Zap },
      { path: '/tools/gex', label: 'Gamma Exposure', icon: Activity },
      { path: '/tools/iv-skew', label: 'IV Skew', icon: Waves },
      { path: '/tools/oi-compass', label: 'OI Compass', icon: Compass },
      { path: '/tools/option-oi-chart', label: 'Option OI Chart', icon: BarChart },
      { path: '/tools/premium-pulse', label: 'Premium Pulse', icon: Activity },
      { path: '/tools/expiry-dashboard', label: 'Expiry Dashboard', icon: Timer },
      { path: '/tools/strategy-builder', label: 'Strategy Builder', icon: Layers },
    ]
  },
  {
    id: 'signals',
    label: 'Signals',
    icon: Brain,
    color: 'from-violet-500 to-purple-600',
    items: [
      { path: '/tools/trade-signals', label: 'Trade Signals', icon: Target, badge: 'AI' },
      { path: '/tools/signal-forge', label: 'Signal Forge', icon: Zap },
      { path: '/tools/ai-screener', label: 'AI Screener', icon: Brain },
      { path: '/tools/momentum-matrix', label: 'Momentum Matrix', icon: Gauge },
      { path: '/tools/relative-strength', label: 'Relative Strength', icon: TrendingUp },
      { path: '/tools/correlation-matrix', label: 'Correlation Matrix', icon: LayoutGrid },
      { path: '/tools/backtesting', label: 'Backtest Engine', icon: Timer },
      { path: '/strategies', label: 'Strategy Library', icon: BookOpen },
    ]
  },
  {
    id: 'market',
    label: 'Market Data',
    icon: PieChart,
    color: 'from-orange-500 to-red-600',
    items: [
      { path: '/fii-dii', label: 'FII-DII Data', icon: Users, badge: 'Live' },
      { path: '/tools/money-flow', label: 'Money Flow', icon: DollarSign },
      { path: '/tools/sector-insights', label: 'Sector Insights', icon: PieChart },
      { path: '/tools/index-contribution', label: 'Index Contribution', icon: Building2 },
      { path: '/tools/bulk-block-deals', label: 'Bulk/Block Deals', icon: Layers },
      { path: '/tools/delivery-data', label: 'Delivery Data', icon: BarChart },
      { path: '/tools/volatility-dashboard', label: 'Volatility Dashboard', icon: Activity },
      { path: '/tools/fno-heatmap', label: 'F&O Heatmap', icon: LayoutGrid },
      { path: '/news-dashboard', label: 'News Dashboard', icon: Newspaper },
    ]
  },
  {
    id: 'calculators',
    label: 'Calculators',
    icon: Calculator,
    color: 'from-teal-500 to-cyan-600',
    items: [
      { path: '/tools/option-calculator', label: 'Options Calculator', icon: Calculator },
      { path: '/tools/position-calculator', label: 'Position Sizer', icon: Scale },
      { path: '/tools/pnl-calculator', label: 'P&L Calculator', icon: Percent },
      { path: '/tools/margin-calculator', label: 'Margin Calculator', icon: Shield },
      { path: '/tools/risk-reward', label: 'Risk-Reward', icon: Target },
      { path: '/tools/tax-calculator', label: 'Tax Calculator', icon: Calculator },
      { path: '/tools/ltp-calculator', label: 'LTP Calculator', icon: Calculator },
    ]
  },
  {
    id: 'utilities',
    label: 'Utilities',
    icon: Star,
    color: 'from-amber-500 to-orange-600',
    items: [
      { path: '/watchlist', label: 'Watchlist', icon: Star },
      { path: '/fno-stocks', label: 'F&O Stocks', icon: List },
      { path: '/trading-journal', label: 'Trading Journal', icon: BookOpen },
      { path: '/alerts', label: 'Price Alerts', icon: Bell },
      { path: '/market-calendar', label: 'Market Calendar', icon: Calendar },
      { path: '/tools/earnings-calendar', label: 'Earnings Calendar', icon: Calendar },
      { path: '/tools/paper-trading', label: 'Paper Trading', icon: Activity },
      { path: '/tools/portfolio-analyzer', label: 'Portfolio Analyzer', icon: Briefcase },
      { path: '/chart', label: 'Advanced Charts', icon: CandlestickChart },
    ]
  },
  {
    id: 'special',
    label: 'More',
    icon: Globe,
    color: 'from-pink-500 to-rose-600',
    items: [
      { path: '/ipo', label: 'IPO Dashboard', icon: ArrowUpRight },
      { path: '/crypto', label: 'Crypto Dashboard', icon: Bitcoin },
      { path: '/courses', label: 'Trading Courses', icon: BookOpen },
    ]
  }
];

// Quick access items for mobile
const quickLinks = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/scanners/gainers', label: 'Gainers', icon: TrendingUp },
  { path: '/options/chain', label: 'Options', icon: Layers },
  { path: '/watchlist', label: 'Watchlist', icon: Star },
  { path: '/tools', label: 'All Tools', icon: LayoutGrid },
];

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tools?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  // Get all tools for search
  const allTools = navCategories.flatMap(cat => cat.items);
  const filteredTools = searchQuery 
    ? allTools.filter(tool => 
        tool.label.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  return (
    <nav className="sticky top-0 z-[9999] backdrop-blur-xl border-b border-white/10" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <MoneySaarthiLogo size="sm" showText={true} />
          </Link>
          
          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:block relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-9 pr-4 py-2 text-sm rounded-lg bg-white/5 border border-white/10 focus:border-purple-500/50 focus:outline-none text-white placeholder-gray-500"
            />
            {filteredTools.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-white/10 rounded-lg overflow-hidden shadow-xl z-[10000]">
                {filteredTools.map(tool => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    onClick={() => setSearchQuery('')}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-white/10 text-sm text-gray-300 hover:text-white"
                  >
                    <tool.icon className="w-4 h-4 text-purple-400" />
                    {tool.label}
                  </Link>
                ))}
              </div>
            )}
          </form>
        </div>
        
        <div className="flex items-center gap-3">
          {/* All Tools Button - Desktop */}
          <Link
            to="/tools"
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:opacity-90 transition-all"
          >
            <LayoutGrid className="w-4 h-4" />
            All Tools
          </Link>
          
          {user?.is_admin && (
            <Link 
              to="/admin"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-white/10 transition-all"
              style={{ color: 'var(--theme-primary, #8b5cf6)' }}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
          
          {user && (
            <div className="hidden sm:flex items-center gap-3">
              <span className="text-sm text-gray-400">{user.name?.split(' ')[0]}</span>
              {user.picture && (
                <img src={user.picture} alt="" className="w-8 h-8 rounded-full" />
              )}
              <button
                onClick={onLogout}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Logout
              </button>
            </div>
          )}
          
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Category Navigation - Desktop */}
      <div className="hidden md:block border-t border-white/5" ref={dropdownRef}>
        <div className="flex items-center gap-1 px-4 py-2 flex-wrap">
          {/* Home */}
          <Link
            to="/"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              location.pathname === '/' 
                ? 'bg-purple-500 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Home className="w-4 h-4" />
            Home
          </Link>
          
          {/* Category Dropdowns */}
          {navCategories.map((category) => {
            const isActive = category.items.some(item => location.pathname === item.path);
            const isOpen = openDropdown === category.id;
            
            return (
              <div key={category.id} className="relative">
                <button
                  onClick={() => setOpenDropdown(isOpen ? null : category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive || isOpen
                      ? 'bg-gradient-to-r ' + category.color + ' text-white'
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <category.icon className="w-4 h-4" />
                  {category.label}
                  <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {/* Dropdown Menu */}
                {isOpen && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-slate-800 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-[10000]">
                    <div className={`px-4 py-2 bg-gradient-to-r ${category.color} text-white text-xs font-medium`}>
                      {category.label} ({category.items.length} tools)
                    </div>
                    <div className="py-1 max-h-80 overflow-y-auto">
                      {category.items.map(item => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setOpenDropdown(null)}
                          className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${
                            location.pathname === item.path
                              ? 'bg-purple-500/20 text-purple-300'
                              : 'text-gray-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <item.icon className="w-4 h-4" />
                          <span className="flex-1">{item.label}</span>
                          {item.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-500 text-white">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[64px] bg-slate-900/95 backdrop-blur-xl z-40 overflow-y-auto">
          {/* Search - Mobile */}
          <div className="p-4 border-b border-white/10">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-3 text-sm rounded-lg bg-white/5 border border-white/10 focus:border-purple-500/50 focus:outline-none text-white placeholder-gray-500"
              />
            </form>
          </div>
          
          {/* Quick Links */}
          <div className="p-4 border-b border-white/10">
            <div className="grid grid-cols-5 gap-2">
              {quickLinks.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs transition-all ${
                    location.pathname === item.path
                      ? 'bg-purple-500 text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          
          {/* Categories */}
          <div className="p-4 space-y-3">
            {navCategories.map(category => (
              <div key={category.id} className="rounded-xl border border-white/10 overflow-hidden">
                <div className={`px-4 py-3 bg-gradient-to-r ${category.color} flex items-center gap-3`}>
                  <category.icon className="w-5 h-5 text-white" />
                  <span className="font-medium text-white">{category.label}</span>
                  <span className="ml-auto text-white/70 text-xs">{category.items.length} tools</span>
                </div>
                <div className="grid grid-cols-2 gap-1 p-2 bg-white/2">
                  {category.items.map(item => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all ${
                        location.pathname === item.path
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          {/* User Section - Mobile */}
          {user && (
            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-3 mb-4">
                {user.picture && (
                  <img src={user.picture} alt="" className="w-10 h-10 rounded-full" />
                )}
                <div>
                  <div className="font-medium">{user.name}</div>
                  <div className="text-sm text-gray-400">{user.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-3 rounded-lg bg-red-500/20 text-red-400 font-medium hover:bg-red-500/30 transition-all"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
