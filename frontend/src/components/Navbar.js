import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, List, Bitcoin, Newspaper, Calendar,
  BookOpen, Star, Settings, Menu, X, ChevronDown,
  Layers, Activity, Eye, Waves, LayoutGrid, Brain,
  Users, DollarSign, Bell, Briefcase, CandlestickChart, Compass,
  Timer, ArrowUpRight, Shield, Percent, Filter, BarChart,
  Search, Gauge, Building2, Scale
} from 'lucide-react';
import MoneySaarthiLogo from './MoneySaarthiLogo';

// ═══════════════════════════════════════════════════════════════════════════════
// ALL TOOLS - FLAT LIST FOR NAVBAR
// ═══════════════════════════════════════════════════════════════════════════════
const allTools = [
  // Scanners
  { path: '/scanners/gainers', label: 'Day Gainers', icon: TrendingUp, category: 'Scanners' },
  { path: '/scanners/losers', label: 'Day Losers', icon: TrendingDown, category: 'Scanners' },
  { path: '/scanners/high-volume', label: 'High Volume', icon: BarChart3, category: 'Scanners' },
  { path: '/scanners/swing', label: 'Swing Scanner', icon: Waves, category: 'Scanners' },
  { path: '/scanners/swing-spectrum', label: 'Swing Spectrum', icon: Waves, category: 'Scanners' },
  { path: '/scanners/market-pulse', label: 'Market Pulse', icon: Activity, category: 'Scanners' },
  { path: '/scanners/sector-rotation', label: 'Sector Rotation', icon: PieChart, category: 'Scanners' },
  { path: '/scanners/index-mover', label: 'Index Movers', icon: Building2, category: 'Scanners' },
  { path: '/scanners/price-screener', label: 'Price Screener', icon: Filter, category: 'Scanners' },
  { path: '/tools/pattern-scanner', label: 'Pattern Scanner', icon: Eye, category: 'Scanners' },
  { path: '/tools/ohlc-scanner', label: 'OHLC Scanner', icon: CandlestickChart, category: 'Scanners' },
  // Options
  { path: '/option-chain', label: 'Option Chain', icon: Layers, category: 'Options' },
  { path: '/oi-analytics', label: 'OI Analytics', icon: BarChart, category: 'Options' },
  { path: '/payoff', label: 'Payoff Analyzer', icon: Target, category: 'Options' },
  { path: '/tools/options-flow', label: 'Options Flow', icon: Zap, category: 'Options' },
  { path: '/tools/gex', label: 'Gamma Exposure', icon: Activity, category: 'Options' },
  { path: '/tools/iv-skew', label: 'IV Skew', icon: Waves, category: 'Options' },
  { path: '/tools/oi-compass', label: 'OI Compass', icon: Compass, category: 'Options' },
  { path: '/tools/option-oi-chart', label: 'Option OI Chart', icon: BarChart, category: 'Options' },
  { path: '/tools/premium-pulse', label: 'Premium Pulse', icon: Activity, category: 'Options' },
  { path: '/tools/expiry-dashboard', label: 'Expiry Dashboard', icon: Timer, category: 'Options' },
  { path: '/tools/strategy-builder', label: 'Strategy Builder', icon: Layers, category: 'Options' },
  // Signals
  { path: '/tools/trade-signals', label: 'Trade Signals', icon: Target, category: 'Signals' },
  { path: '/tools/signal-forge', label: 'Signal Forge', icon: Zap, category: 'Signals' },
  { path: '/tools/ai-screener', label: 'AI Screener', icon: Brain, category: 'Signals' },
  { path: '/tools/momentum-matrix', label: 'Momentum Matrix', icon: Gauge, category: 'Signals' },
  { path: '/tools/relative-strength', label: 'Relative Strength', icon: TrendingUp, category: 'Signals' },
  { path: '/tools/correlation-matrix', label: 'Correlation Matrix', icon: LayoutGrid, category: 'Signals' },
  { path: '/tools/backtesting', label: 'Backtest Engine', icon: Timer, category: 'Signals' },
  { path: '/strategies', label: 'Strategy Library', icon: BookOpen, category: 'Signals' },
  // Market Data
  { path: '/fii-dii', label: 'FII-DII Data', icon: Users, category: 'Market' },
  { path: '/tools/money-flow', label: 'Money Flow', icon: DollarSign, category: 'Market' },
  { path: '/tools/sector-insights', label: 'Sector Insights', icon: PieChart, category: 'Market' },
  { path: '/tools/index-contribution', label: 'Index Contribution', icon: Building2, category: 'Market' },
  { path: '/tools/bulk-block-deals', label: 'Bulk/Block Deals', icon: Layers, category: 'Market' },
  { path: '/tools/delivery-data', label: 'Delivery Data', icon: BarChart, category: 'Market' },
  { path: '/tools/volatility-dashboard', label: 'Volatility Dashboard', icon: Activity, category: 'Market' },
  { path: '/tools/fno-heatmap', label: 'F&O Heatmap', icon: LayoutGrid, category: 'Market' },
  { path: '/news-dashboard', label: 'News Dashboard', icon: Newspaper, category: 'Market' },
  // Calculators
  { path: '/tools/option-calculator', label: 'Options Calculator', icon: Calculator, category: 'Calculators' },
  { path: '/tools/position-calculator', label: 'Position Sizer', icon: Scale, category: 'Calculators' },
  { path: '/tools/pnl-calculator', label: 'P&L Calculator', icon: Percent, category: 'Calculators' },
  { path: '/tools/margin-calculator', label: 'Margin Calculator', icon: Shield, category: 'Calculators' },
  { path: '/tools/risk-reward', label: 'Risk-Reward', icon: Target, category: 'Calculators' },
  { path: '/tools/tax-calculator', label: 'Tax Calculator', icon: Calculator, category: 'Calculators' },
  { path: '/tools/ltp-calculator', label: 'LTP Calculator', icon: Calculator, category: 'Calculators' },
  // Utilities
  { path: '/watchlist', label: 'Watchlist', icon: Star, category: 'Utilities' },
  { path: '/fno-stocks', label: 'F&O Stocks', icon: List, category: 'Utilities' },
  { path: '/trading-journal', label: 'Trading Journal', icon: BookOpen, category: 'Utilities' },
  { path: '/alerts', label: 'Price Alerts', icon: Bell, category: 'Utilities' },
  { path: '/market-calendar', label: 'Market Calendar', icon: Calendar, category: 'Utilities' },
  { path: '/tools/earnings-calendar', label: 'Earnings Calendar', icon: Calendar, category: 'Utilities' },
  { path: '/tools/paper-trading', label: 'Paper Trading', icon: Activity, category: 'Utilities' },
  { path: '/tools/portfolio-analyzer', label: 'Portfolio Analyzer', icon: Briefcase, category: 'Utilities' },
  { path: '/chart', label: 'Advanced Charts', icon: CandlestickChart, category: 'Utilities' },
  // More
  { path: '/ipo', label: 'IPO Dashboard', icon: ArrowUpRight, category: 'More' },
  { path: '/crypto', label: 'Crypto Dashboard', icon: Bitcoin, category: 'More' },
  { path: '/courses', label: 'Trading Courses', icon: BookOpen, category: 'More' },
];

// Quick access items for mobile
const quickLinks = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/tools', label: 'All Tools', icon: LayoutGrid },
];

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setToolsDropdownOpen(false);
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

  // Filter tools for search
  const filteredTools = searchQuery 
    ? allTools.filter(tool => 
        tool.label.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  // Group tools by category for dropdown
  const toolsByCategory = allTools.reduce((acc, tool) => {
    if (!acc[tool.category]) acc[tool.category] = [];
    acc[tool.category].push(tool);
    return acc;
  }, {});

  const categoryColors = {
    'Scanners': 'from-emerald-500 to-green-600',
    'Options': 'from-purple-500 to-indigo-600',
    'Signals': 'from-violet-500 to-purple-600',
    'Market': 'from-orange-500 to-red-600',
    'Calculators': 'from-teal-500 to-cyan-600',
    'Utilities': 'from-amber-500 to-orange-600',
    'More': 'from-pink-500 to-rose-600',
  };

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
          
          {/* Single Tools Dropdown */}
          <div className="relative">
            <button
              onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                toolsDropdownOpen
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Tools
              <ChevronDown className={`w-3 h-3 transition-transform ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {/* Mega Dropdown Menu */}
            {toolsDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-[800px] bg-slate-800 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-[10000]">
                <div className="px-4 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-sm font-medium flex items-center justify-between">
                  <span>All Tools ({allTools.length})</span>
                  <Link 
                    to="/tools" 
                    onClick={() => setToolsDropdownOpen(false)}
                    className="text-xs bg-white/20 px-2 py-1 rounded hover:bg-white/30 transition-colors"
                  >
                    View All →
                  </Link>
                </div>
                <div className="grid grid-cols-4 gap-0 max-h-[70vh] overflow-y-auto">
                  {Object.entries(toolsByCategory).map(([category, tools]) => (
                    <div key={category} className="border-r border-b border-white/5 last:border-r-0">
                      <div className={`px-3 py-2 bg-gradient-to-r ${categoryColors[category]} text-white text-xs font-medium`}>
                        {category} ({tools.length})
                      </div>
                      <div className="py-1">
                        {tools.map(tool => (
                          <Link
                            key={tool.path}
                            to={tool.path}
                            onClick={() => setToolsDropdownOpen(false)}
                            className={`flex items-center gap-2 px-3 py-2 text-xs transition-all ${
                              location.pathname === tool.path
                                ? 'bg-purple-500/20 text-purple-300'
                                : 'text-gray-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <tool.icon className="w-3.5 h-3.5" />
                            <span className="truncate">{tool.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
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
            <div className="flex gap-2">
              {quickLinks.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs transition-all flex-1 ${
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
          
          {/* All Tools by Category */}
          <div className="p-4 space-y-3">
            {Object.entries(toolsByCategory).map(([category, tools]) => (
              <div key={category} className="rounded-xl border border-white/10 overflow-hidden">
                <div className={`px-4 py-3 bg-gradient-to-r ${categoryColors[category]} flex items-center gap-3`}>
                  <LayoutGrid className="w-5 h-5 text-white" />
                  <span className="font-medium text-white">{category}</span>
                  <span className="ml-auto text-white/70 text-xs">{tools.length} tools</span>
                </div>
                <div className="grid grid-cols-2 gap-1 p-2 bg-white/2">
                  {tools.map(tool => (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all ${
                        location.pathname === tool.path
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <tool.icon className="w-4 h-4" />
                      <span className="truncate">{tool.label}</span>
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
