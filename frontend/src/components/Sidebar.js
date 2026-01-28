import { useState, useEffect, memo, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, Newspaper, Calendar, BookOpen, Star, 
  Settings, X, ChevronRight, Layers, Activity, Waves,
  Users, DollarSign, Bell, CandlestickChart, Timer, 
  ArrowUpRight, Search, LogOut, Flame, Bitcoin, List, Crown,
  Eye, Filter, Building2, Compass, Shield, Percent, Gauge, LayoutGrid, Brain, Briefcase, Scale
} from 'lucide-react';
import MoneySaarthiLogo from './MoneySaarthiLogo';

// ═══════════════════════════════════════════════════════════════════════════════
// ALL TOOLS - FLAT LIST FOR SIDEBAR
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
  { path: '/oi-analytics', label: 'OI Analytics', icon: BarChart3, category: 'Options' },
  { path: '/payoff', label: 'Payoff Analyzer', icon: Target, category: 'Options' },
  { path: '/tools/options-flow', label: 'Options Flow', icon: Zap, category: 'Options' },
  { path: '/tools/gex', label: 'Gamma Exposure', icon: Activity, category: 'Options' },
  { path: '/tools/iv-skew', label: 'IV Skew', icon: Waves, category: 'Options' },
  { path: '/tools/oi-compass', label: 'OI Compass', icon: Compass, category: 'Options' },
  { path: '/tools/option-oi-chart', label: 'Option OI Chart', icon: BarChart3, category: 'Options' },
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
  { path: '/tools/delivery-data', label: 'Delivery Data', icon: BarChart3, category: 'Market' },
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

// Group tools by category
const toolsByCategory = allTools.reduce((acc, tool) => {
  if (!acc[tool.category]) acc[tool.category] = [];
  acc[tool.category].push(tool);
  return acc;
}, {});

const categoryOrder = ['Scanners', 'Options', 'Signals', 'Market', 'Calculators', 'Utilities', 'More'];

const colorMap = {
  Scanners: { icon: TrendingUp, color: 'emerald', gradient: 'from-emerald-500 to-green-600', glow: 'emerald', border: 'border-emerald-500/30' },
  Options: { icon: Layers, color: 'violet', gradient: 'from-violet-500 to-purple-600', glow: 'violet', border: 'border-violet-500/30' },
  Signals: { icon: Target, color: 'purple', gradient: 'from-purple-500 to-pink-600', glow: 'purple', border: 'border-purple-500/30' },
  Market: { icon: PieChart, color: 'orange', gradient: 'from-orange-500 to-red-600', glow: 'orange', border: 'border-orange-500/30' },
  Calculators: { icon: Calculator, color: 'cyan', gradient: 'from-cyan-500 to-blue-600', glow: 'cyan', border: 'border-cyan-500/30' },
  Utilities: { icon: Star, color: 'amber', gradient: 'from-amber-500 to-yellow-600', glow: 'amber', border: 'border-amber-500/30' },
  More: { icon: ArrowUpRight, color: 'pink', gradient: 'from-pink-500 to-rose-600', glow: 'pink', border: 'border-pink-500/30' },
};

// Card-style NavItem with cool hover effects - Compact for mobile
const NavItem = memo(({ item, isActive, onClick, index, categoryColor }) => {
  const catInfo = colorMap[categoryColor];
  return (
    <Link
      to={item.path}
      onClick={onClick}
      style={{ animationDelay: `${index * 30}ms` }}
      className={`group flex items-center gap-2 p-2 sm:p-3 rounded-lg sm:rounded-xl text-xs sm:text-sm transition-all duration-200 animate-slideIn border backdrop-blur-sm ${
        isActive
          ? `bg-gradient-to-r ${catInfo?.gradient || 'from-violet-500 to-purple-600'} text-white shadow-lg border-transparent`
          : `bg-white/5 ${catInfo?.border || 'border-white/10'} text-gray-400 hover:text-white hover:bg-white/10 active:scale-[0.98]`
      }`}
    >
      <div className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg transition-all duration-200 ${
        isActive 
          ? 'bg-white/20' 
          : 'bg-white/5 group-hover:bg-white/15'
      }`}>
        <item.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </div>
      <span className="flex-1 font-medium truncate">{item.label}</span>
      {isActive && (
        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white animate-pulse" />
      )}
    </Link>
  );
});

// Desktop Category with side flyout dropdown using Portal
const CategoryDesktop = memo(({ categoryName, tools, isExpanded, isActive, onToggle, pathname, onItemClick, navigate }) => {
  const catInfo = colorMap[categoryName];
  const CategoryIcon = catInfo?.icon || Star;
  const buttonRef = useRef(null);
  const [flyoutPosition, setFlyoutPosition] = useState({ top: 0, left: 0 });
  
  useEffect(() => {
    if (isExpanded && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setFlyoutPosition({
        top: rect.top,
        left: rect.right + 12
      });
    }
  }, [isExpanded]);
  
  const handleItemClick = (path) => {
    onItemClick();
    navigate(path);
  };
  
  const flyoutContent = isExpanded && (
    <div 
      className="hidden lg:block fixed w-72 animate-fadeIn"
      data-flyout="true"
      style={{ 
        top: flyoutPosition.top,
        left: flyoutPosition.left,
        maxHeight: 'calc(100vh - 100px)',
        zIndex: 999999
      }}
    >
      <div className="rounded-2xl overflow-hidden shadow-2xl" style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.9)' }}>
        {/* Header with gradient */}
        <div className="px-4 py-3 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/20">
            <CategoryIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white">{categoryName}</h3>
            <p className="text-xs text-white/70">{tools.length} tools available</p>
          </div>
        </div>
        {/* Tools grid - dark with scroll */}
        <div className="p-3 grid gap-2 max-h-80 overflow-y-auto scrollbar-thin bg-slate-900">
          {tools.map((item, index) => (
            <div
              key={item.path}
              onClick={() => handleItemClick(item.path)}
              style={{ animationDelay: `${index * 40}ms`, cursor: 'pointer' }}
              className={`group flex items-center gap-3 p-3 rounded-xl text-sm transition-all duration-300 animate-slideIn border ${
                pathname === item.path
                  ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-lg border-transparent'
                  : 'bg-slate-800 border-slate-700 text-gray-300 hover:text-white hover:bg-slate-700 hover:border-slate-600'
              }`}
            >
              <div className={`p-2 rounded-lg transition-all duration-300 ${
                pathname === item.path 
                  ? 'bg-white/20' 
                  : 'bg-slate-700 group-hover:bg-slate-600'
              }`}>
                <item.icon className="w-4 h-4" />
              </div>
              <span className="flex-1 font-medium">{item.label}</span>
              {pathname === item.path && (
                <div className="w-2 h-2 rounded-full bg-white animate-pulse shadow-lg shadow-white/50" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  
  return (
    <div className="relative px-3 mb-2">
      <button
        ref={buttonRef}
        onClick={() => onToggle(categoryName)}
        className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
          isExpanded
            ? 'bg-slate-700 text-white shadow-lg border border-slate-600'
            : isActive
            ? 'bg-slate-800 text-white border border-slate-700'
            : 'text-gray-400 hover:text-white hover:bg-slate-800/50'
        }`}
      >
        <div className={`p-2 rounded-lg transition-all duration-300 ${
          isExpanded 
            ? 'bg-slate-600' 
            : 'bg-slate-800 group-hover:bg-slate-700'
        }`}>
          <CategoryIcon className="w-4 h-4" />
        </div>
        <span className="flex-1 text-left font-medium">{categoryName}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full transition-all ${
          isExpanded 
            ? 'bg-slate-500 text-white' 
            : 'bg-slate-700 text-gray-400'
        }`}>
          {tools.length}
        </span>
        <ChevronRight className={`w-4 h-4 transition-all duration-300 ${isExpanded ? 'rotate-90 text-white' : 'group-hover:translate-x-0.5'}`} />
      </button>
      
      {/* Right side flyout dropdown - Desktop - Rendered via Portal */}
      {typeof document !== 'undefined' && createPortal(flyoutContent, document.body)}
      
      {/* Mobile: Below dropdown with cards - Compact grid */}
      <div className={`lg:hidden overflow-hidden transition-all duration-200 ease-out ${
        isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {tools.map((item, index) => (
            <NavItem
              key={item.path}
              item={item}
              isActive={pathname === item.path}
              onClick={onItemClick}
              index={index}
              categoryColor={categoryName}
            />
          ))}
        </div>
      </div>
    </div>
  );
});

function Sidebar({ user, onLogout, isOpen, setIsOpen, isCollapsed = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-expand active category
  useEffect(() => {
    const activeTool = allTools.find(tool => location.pathname === tool.path);
    if (activeTool) setExpandedCategory(activeTool.category);
  }, [location.pathname]);

  // Close flyout when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      // Check if click is outside sidebar and flyout
      if (expandedCategory && !e.target.closest('aside') && !e.target.closest('[data-flyout]')) {
        setExpandedCategory(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [expandedCategory]);

  const toggleCategory = useCallback((categoryName) => {
    setExpandedCategory(prev => prev === categoryName ? null : categoryName);
  }, []);

  const closeSidebar = useCallback(() => setIsOpen(false), [setIsOpen]);

  // Close flyout helper
  const closeFlyout = useCallback(() => setExpandedCategory(null), []);

  // Search
  const filtered = searchQuery 
    ? allTools.filter(t => t.label.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
    : [];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Desktop Collapsed Sidebar - Icons Only */}
      {!isOpen && (
        <aside className="hidden lg:flex fixed top-0 left-0 h-full w-16 flex-col border-r border-white/10 backdrop-blur-xl" style={{ backgroundColor: 'rgba(15, 15, 30, 0.98)', zIndex: 9999 }}>
          {/* Logo */}
          <div className="p-2 border-b border-white/10 flex items-center justify-center">
            <Link to="/" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
              <MoneySaarthiLogo size="xs" showText={false} />
            </Link>
          </div>
          
          {/* Icons */}
          <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin">
            {/* Home */}
            <div className="px-2 mb-1">
              <Link
                to="/"
                title="Home"
                className={`flex items-center justify-center p-3 rounded-xl transition-all ${
                  location.pathname === '/' 
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Home className="w-5 h-5" />
              </Link>
            </div>
            
            {/* Category Icons */}
            {categoryOrder.map(categoryName => {
              const catInfo = colorMap[categoryName];
              const CategoryIcon = catInfo?.icon || Star;
              const isActive = (toolsByCategory[categoryName] || []).some(tool => location.pathname === tool.path);
              
              return (
                <div key={categoryName} className="px-2 mb-1">
                  <button
                    onClick={() => setIsOpen(true)}
                    title={categoryName}
                    className={`w-full flex items-center justify-center p-3 rounded-xl transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${catInfo?.gradient || 'from-violet-500 to-purple-600'} text-white shadow-lg`
                        : 'text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <CategoryIcon className="w-5 h-5" />
                  </button>
                </div>
              );
            })}
          </nav>
          
          {/* User Icon at Bottom */}
          {user && (
            <div className="p-2 border-t border-white/10">
              <button
                onClick={() => setIsOpen(true)}
                title={user.name || 'User'}
                className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {user.picture ? (
                  <img src={user.picture} alt="" className="w-8 h-8 rounded-full border-2 border-violet-500/30" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center">
                    <span className="text-sm font-medium text-violet-300">{user.name?.[0]}</span>
                  </div>
                )}
              </button>
            </div>
          )}
        </aside>
      )}

      {/* Full Sidebar */}
      <aside className={`fixed top-0 left-0 h-full transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:opacity-0 lg:pointer-events-none'}`} style={{ zIndex: 9999 }}>
        <div className="w-64 h-full flex flex-col border-r border-white/10 backdrop-blur-xl" style={{ backgroundColor: 'rgba(15, 15, 30, 0.98)' }}>
          
          {/* Header */}
          <div className="p-3 border-b border-white/10 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2" onClick={closeSidebar}>
              <MoneySaarthiLogo size="xs" showText={true} />
            </Link>
            <button onClick={closeSidebar} className="lg:hidden p-2 rounded-lg hover:bg-white/10">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Search */}
          <div className="p-3 border-b border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-white/5 border border-white/10 focus:border-violet-500/50 focus:outline-none text-white placeholder-gray-500"
              />
            </div>
            {filtered.length > 0 && (
              <div className="mt-2 rounded-lg border border-white/10 bg-slate-800/90 overflow-hidden">
                {filtered.map(tool => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    onClick={() => { setSearchQuery(''); closeSidebar(); }}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white"
                  >
                    <tool.icon className="w-4 h-4 text-violet-400" />
                    {tool.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin">
            {/* Home */}
            <div className="px-3 mb-1">
              <Link
                to="/"
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/' 
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`p-2 rounded-lg ${location.pathname === '/' ? 'bg-white/20' : 'bg-white/5'}`}>
                  <Home className="w-4 h-4" />
                </div>
                Home
              </Link>
            </div>

            {/* All Tools Link */}
            <div className="px-3 mb-2">
              <Link
                to="/tools"
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/tools' 
                    ? 'bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`p-2 rounded-lg ${location.pathname === '/tools' ? 'bg-white/20' : 'bg-white/5'}`}>
                  <Flame className="w-4 h-4" />
                </div>
                All Tools
                <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${location.pathname === '/tools' ? 'bg-white/20' : 'bg-white/5 text-gray-500'}`}>
                  {allTools.length}
                </span>
              </Link>
            </div>

            <div className="mx-3 my-2 border-t border-white/5"></div>

            {/* Categories with Tools */}
            {categoryOrder.map(categoryName => (
              <CategoryDesktop
                key={categoryName}
                categoryName={categoryName}
                tools={toolsByCategory[categoryName] || []}
                isExpanded={expandedCategory === categoryName}
                isActive={(toolsByCategory[categoryName] || []).some(tool => location.pathname === tool.path)}
                onToggle={toggleCategory}
                pathname={location.pathname}
                onItemClick={() => { setExpandedCategory(null); }}
                navigate={navigate}
              />
            ))}
          </nav>

          {/* User */}
          <div className="p-3 border-t border-white/10">
            {user?.is_admin && (
              <Link 
                to="/admin"
                onClick={closeSidebar}
                className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5"
              >
                <Settings className="w-4 h-4" />
                Admin
              </Link>
            )}
            
            {user && (
              <div className="flex items-center gap-3 px-2 py-2">
                {user.picture ? (
                  <img src={user.picture} alt="" className="w-8 h-8 rounded-full border-2 border-violet-500/30" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center">
                    <span className="text-sm font-medium text-violet-300">{user.name?.[0]}</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.name?.split(' ')[0]}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
      
      <style>{`
        .scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 4px; }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 5px rgba(139, 92, 246, 0.3); }
          50% { box-shadow: 0 0 15px rgba(139, 92, 246, 0.5); }
        }
        
        .animate-slideIn {
          animation: slideIn 0.3s ease-out forwards;
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out forwards;
        }
      `}</style>
    </>
  );
}

export default memo(Sidebar);
