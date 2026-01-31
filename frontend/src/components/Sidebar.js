import { useState, useEffect, memo, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, Newspaper, Calendar, BookOpen, Star, 
  Settings, X, ChevronDown, Layers, Activity, Waves,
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
  { path: '/scanners/day-gainers', label: 'Day Gainers', icon: TrendingUp, category: 'Scanners' },
  { path: '/scanners/day-losers', label: 'Day Losers', icon: TrendingDown, category: 'Scanners' },
  { path: '/scanners/high-volume', label: 'High Volume', icon: BarChart3, category: 'Scanners' },
  { path: '/scanners/swing', label: 'Swing Scanner', icon: Waves, category: 'Scanners' },
  { path: '/scanners/market-pulse', label: 'Market Pulse', icon: Activity, category: 'Scanners' },
  { path: '/scanners/oi-compass', label: 'OI Compass', icon: Compass, category: 'Scanners' },
  { path: '/scanners/money-flow', label: 'Money Flow', icon: DollarSign, category: 'Scanners' },
  { path: '/tools/pattern-scanner', label: 'Pattern Scanner', icon: Eye, category: 'Scanners' },
  { path: '/tools/pattern-matrix', label: 'Pattern Matrix', icon: LayoutGrid, category: 'Scanners', isNew: true },
  // Options
  { path: '/option-chain', label: 'Option Chain', icon: Layers, category: 'Options' },
  { path: '/oi-analytics', label: 'OI Analytics', icon: BarChart3, category: 'Options' },
  { path: '/payoff', label: 'Payoff Analyzer', icon: Target, category: 'Options' },
  { path: '/tools/options-flow', label: 'Options Flow', icon: Zap, category: 'Options' },
  { path: '/tools/gex', label: 'Gamma Exposure', icon: Activity, category: 'Options' },
  { path: '/tools/iv-skew', label: 'IV Skew', icon: Waves, category: 'Options' },
  { path: '/tools/oi-compass', label: 'OI Compass', icon: Compass, category: 'Options' },
  { path: '/tools/option-oi-chart', label: 'Option OI Chart', icon: BarChart3, category: 'Options' },
  { path: '/tools/premium-hub', label: 'Premium Hub', icon: Calculator, category: 'Options', isNew: true },
  { path: '/tools/expiry-dashboard', label: 'Expiry Dashboard', icon: Timer, category: 'Options' },
  { path: '/tools/strategy-builder', label: 'Strategy Builder', icon: Layers, category: 'Options' },
  // Signals
  { path: '/tools/trade-algo', label: 'Trade Algo', icon: Brain, category: 'Signals', isNew: true },
  { path: '/tools/signal-hub', label: 'Signal Hub', icon: Target, category: 'Signals', isNew: true },
  { path: '/tools/ai-screener', label: 'AI Screener', icon: Brain, category: 'Signals' },
  { path: '/tools/relative-strength', label: 'Relative Strength', icon: TrendingUp, category: 'Signals' },
  { path: '/tools/correlation-matrix', label: 'Correlation Matrix', icon: LayoutGrid, category: 'Signals' },
  { path: '/tools/backtesting', label: 'Backtest Engine', icon: Timer, category: 'Signals' },
  { path: '/strategies', label: 'Strategy Library', icon: BookOpen, category: 'Signals' },
  // Market Data
  { path: '/fii-dii', label: 'FII-DII Data', icon: Users, category: 'Market' },
  { path: '/tools/sector-analytics', label: 'Sector Analytics', icon: PieChart, category: 'Market', isNew: true },
  { path: '/tools/index-contribution', label: 'Index Contribution', icon: Building2, category: 'Market' },
  { path: '/tools/bulk-block-deals', label: 'Bulk/Block Deals', icon: Layers, category: 'Market' },
  { path: '/tools/delivery-data', label: 'Delivery Data', icon: BarChart3, category: 'Market' },
  { path: '/tools/volatility-dashboard', label: 'Volatility Dashboard', icon: Activity, category: 'Market' },
  { path: '/tools/fno-heatmap', label: 'F&O Heatmap', icon: LayoutGrid, category: 'Market' },
  { path: '/news', label: 'News Dashboard', icon: Newspaper, category: 'Market' },
  // Calculators
  { path: '/tools/risk-calc', label: 'Risk Calculator', icon: Shield, category: 'Calculators', isNew: true },
  { path: '/tools/option-calculator', label: 'Options Calculator', icon: Calculator, category: 'Calculators' },
  { path: '/tools/margin', label: 'Margin Calculator', icon: Shield, category: 'Calculators' },
  { path: '/tools/tax-calculator', label: 'Tax Calculator', icon: Calculator, category: 'Calculators' },
  // Utilities
  { path: '/watchlist', label: 'Watchlist', icon: Star, category: 'Utilities' },
  { path: '/fno-stocks', label: 'F&O Stocks', icon: List, category: 'Utilities' },
  { path: '/journal', label: 'Trading Journal', icon: BookOpen, category: 'Utilities' },
  { path: '/alerts', label: 'Price Alerts', icon: Bell, category: 'Utilities' },
  { path: '/calendar', label: 'Market Calendar', icon: Calendar, category: 'Utilities' },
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
  Scanners: { icon: TrendingUp, gradient: 'from-emerald-500 to-green-600', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  Options: { icon: Layers, gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
  Signals: { icon: Target, gradient: 'from-purple-500 to-pink-600', bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
  Market: { icon: PieChart, gradient: 'from-orange-500 to-red-600', bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
  Calculators: { icon: Calculator, gradient: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
  Utilities: { icon: Star, gradient: 'from-amber-500 to-yellow-600', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  More: { icon: ArrowUpRight, gradient: 'from-pink-500 to-rose-600', bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/20' },
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACCORDION CATEGORY - Clean inline expansion
// ═══════════════════════════════════════════════════════════════════════════════
const AccordionCategory = memo(({ categoryName, tools, isExpanded, isActive, onToggle, pathname, onItemClick }) => {
  const catInfo = colorMap[categoryName];
  const CategoryIcon = catInfo?.icon || Star;
  
  return (
    <div className="mb-1">
      {/* Category Header */}
      <button
        onClick={() => onToggle(categoryName)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
          isExpanded
            ? `${catInfo.bg} ${catInfo.text} ${catInfo.border} border`
            : isActive
            ? 'bg-white/5 text-white'
            : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03]'
        }`}
      >
        <div className={`p-1.5 rounded-lg transition-all ${
          isExpanded ? catInfo.bg : 'bg-white/5'
        }`}>
          <CategoryIcon className={`w-4 h-4 ${isExpanded ? catInfo.text : ''}`} />
        </div>
        <span className="flex-1 text-left">{categoryName}</span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
          isExpanded ? 'bg-white/10' : 'bg-white/5 text-zinc-600'
        }`}>
          {tools.length}
        </span>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </button>
      
      {/* Expanded Tools - Inline Accordion */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className={`mt-1 ml-3 pl-3 border-l-2 ${catInfo.border} space-y-0.5`}>
              {tools.map((item, index) => (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Link
                    to={item.path}
                    onClick={onItemClick}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                      pathname === item.path
                        ? `bg-gradient-to-r ${catInfo.gradient} text-white shadow-lg`
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.isNew && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-400 font-semibold">
                        NEW
                      </span>
                    )}
                    {pathname === item.path && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// COLLAPSED SIDEBAR - Icon-only view
// ═══════════════════════════════════════════════════════════════════════════════
const CollapsedSidebar = memo(({ pathname }) => (
  <aside 
    className="fixed top-0 left-0 h-full w-14 flex-col border-r border-white/[0.06] hidden lg:flex"
    style={{ backgroundColor: 'rgba(9, 9, 11, 0.98)', zIndex: 200 }}
  >
    {/* Logo */}
    <div className="p-2 border-b border-white/10 flex items-center justify-center">
      <Link to="/" className="p-1.5 rounded-xl hover:bg-white/10 transition-all">
        <MoneySaarthiLogo size="xs" showText={false} variant="compact" />
      </Link>
    </div>
    
    {/* Quick Icons */}
    <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-1">
      {/* Home */}
      <Link
        to="/"
        title="Home"
        className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${
          pathname === '/' 
            ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg' 
            : 'text-zinc-500 hover:text-white hover:bg-white/10'
        }`}
      >
        <Home className="w-4.5 h-4.5" />
      </Link>
      
      {/* All Tools */}
      <Link
        to="/tools"
        title="All Tools"
        className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${
          pathname === '/tools' 
            ? 'bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white shadow-lg' 
            : 'text-zinc-500 hover:text-white hover:bg-white/10'
        }`}
      >
        <Flame className="w-4.5 h-4.5" />
      </Link>
      
      <div className="my-2 mx-1 border-t border-white/5" />
      
      {/* Category Icons */}
      {categoryOrder.map(categoryName => {
        const catInfo = colorMap[categoryName];
        const CategoryIcon = catInfo?.icon || Star;
        const isActive = (toolsByCategory[categoryName] || []).some(tool => pathname === tool.path);
        
        return (
          <Link
            key={categoryName}
            to={(toolsByCategory[categoryName] || [])[0]?.path || '/tools'}
            title={categoryName}
            className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${
              isActive 
                ? `bg-gradient-to-r ${catInfo.gradient} text-white shadow-lg` 
                : 'text-zinc-500 hover:text-white hover:bg-white/10'
            }`}
          >
            <CategoryIcon className="w-4.5 h-4.5" />
          </Link>
        );
      })}
    </nav>
  </aside>
));

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN SIDEBAR COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
function Sidebar({ user, onLogout, isOpen, setIsOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-expand active category
  useEffect(() => {
    const activeTool = allTools.find(tool => location.pathname === tool.path);
    if (activeTool) setExpandedCategory(activeTool.category);
  }, [location.pathname]);

  const toggleCategory = useCallback((categoryName) => {
    setExpandedCategory(prev => prev === categoryName ? null : categoryName);
  }, []);

  const closeSidebar = useCallback(() => setIsOpen(false), [setIsOpen]);

  // Search filter
  const filtered = searchQuery 
    ? allTools.filter(t => t.label.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 6)
    : [];

  return (
    <>
      {/* Desktop Fixed Sidebar - Always visible on desktop when expanded */}
      {!isOpen && <CollapsedSidebar pathname={location.pathname} />}
      
      {/* Desktop Expanded Fixed Sidebar - No overlay */}
      {isOpen && (
        <aside 
          className="fixed top-0 left-0 h-full w-64 hidden lg:flex flex-col border-r border-white/[0.06]"
          style={{ backgroundColor: 'rgba(9, 9, 11, 0.98)', zIndex: 200 }}
        >
          {/* Header */}
          <div className="p-3 border-b border-white/10 flex items-center justify-between">
            <Link to="/">
              <MoneySaarthiLogo size="sm" showText={true} variant="compact" />
            </Link>
          </div>

          {/* Search */}
          <div className="p-3 border-b border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-white/5 border border-white/10 focus:border-violet-500/50 focus:outline-none text-white placeholder-zinc-600"
              />
            </div>
            
            {/* Search Results */}
            <AnimatePresence>
              {filtered.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-2 rounded-xl border border-white/10 bg-zinc-900/90 overflow-hidden"
                >
                  {filtered.map(tool => (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      onClick={() => setSearchQuery('')}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:bg-white/5 hover:text-white transition-all"
                    >
                      <tool.icon className="w-4 h-4" />
                      <span>{tool.label}</span>
                      <span className="ml-auto text-[10px] text-zinc-600">{tool.category}</span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto scrollbar-thin py-2 px-2">
            {/* Home */}
            <div className="mb-1">
              <Link
                to="/"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/' 
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${location.pathname === '/' ? 'bg-white/20' : 'bg-white/5'}`}>
                  <Home className="w-4 h-4" />
                </div>
                Home
              </Link>
            </div>

            {/* All Tools */}
            <div className="mb-3">
              <Link
                to="/tools"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/tools' 
                    ? 'bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white shadow-lg' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${location.pathname === '/tools' ? 'bg-white/20' : 'bg-white/5'}`}>
                  <Flame className="w-4 h-4" />
                </div>
                All Tools
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-white/10">
                  {allTools.length}
                </span>
              </Link>
            </div>

            <div className="mx-2 mb-3 border-t border-white/5" />

            {/* Accordion Categories */}
            {categoryOrder.map(categoryName => (
              <AccordionCategory
                key={categoryName}
                categoryName={categoryName}
                tools={toolsByCategory[categoryName] || []}
                isExpanded={expandedCategory === categoryName}
                isActive={(toolsByCategory[categoryName] || []).some(tool => location.pathname === tool.path)}
                onToggle={toggleCategory}
                pathname={location.pathname}
                onItemClick={() => {}}
              />
            ))}
          </nav>

          {/* User Section */}
          <div className="p-3 border-t border-white/10">
            {user?.is_admin && (
              <Link 
                to="/admin"
                className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <Settings className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            
            {user && (
              <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/[0.02]">
                {user.picture ? (
                  <img src={user.picture} alt="" className="w-9 h-9 rounded-full border-2 border-violet-500/30" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">{user.name?.[0]}</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.name?.split(' ')[0]}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Mobile Expanded Sidebar with Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="lg:hidden">
            {/* Backdrop overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              style={{ zIndex: 250 }}
              onClick={closeSidebar}
            />
            
            {/* Expanded Sidebar Panel */}
            <motion.aside
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-0 left-0 h-full"
              style={{ zIndex: 300, width: '280px' }}
            >
              <div 
                className="w-full h-full flex flex-col border-r shadow-2xl"
                style={{ 
                  backgroundColor: 'rgba(9, 9, 11, 0.97)',
                  backdropFilter: 'blur(24px)',
                  borderColor: 'rgba(255, 255, 255, 0.06)'
          }}
        >
          {/* Header */}
          <div className="p-3 border-b border-white/10 flex items-center justify-between">
            <Link to="/" onClick={closeSidebar}>
              <MoneySaarthiLogo size="sm" showText={true} variant="compact" />
            </Link>
            <button 
              onClick={closeSidebar} 
              className="p-2 rounded-xl hover:bg-white/10 transition-all lg:hidden"
            >
              <X className="w-5 h-5 text-zinc-400" />
            </button>
          </div>

          {/* Search */}
          <div className="p-3 border-b border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-white/5 border border-white/10 focus:border-violet-500/50 focus:outline-none text-white placeholder-zinc-600"
              />
            </div>
            
            {/* Search Results */}
            <AnimatePresence>
              {filtered.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-2 rounded-xl border border-white/10 bg-zinc-900/90 overflow-hidden"
                >
                  {filtered.map(tool => (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      onClick={() => { setSearchQuery(''); closeSidebar(); }}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 text-sm text-zinc-400 hover:text-white transition-colors"
                    >
                      <tool.icon className="w-4 h-4 text-violet-400" />
                      <span>{tool.label}</span>
                      <span className="ml-auto text-[10px] text-zinc-600">{tool.category}</span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-3 px-2 scrollbar-thin">
            {/* Home */}
            <div className="mb-1">
              <Link
                to="/"
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/' 
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${location.pathname === '/' ? 'bg-white/20' : 'bg-white/5'}`}>
                  <Home className="w-4 h-4" />
                </div>
                Home
              </Link>
            </div>

            {/* All Tools */}
            <div className="mb-3">
              <Link
                to="/tools"
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/tools' 
                    ? 'bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white shadow-lg' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${location.pathname === '/tools' ? 'bg-white/20' : 'bg-white/5'}`}>
                  <Flame className="w-4 h-4" />
                </div>
                All Tools
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-white/10">
                  {allTools.length}
                </span>
              </Link>
            </div>

            <div className="mx-2 mb-3 border-t border-white/5" />

            {/* Accordion Categories */}
            {categoryOrder.map(categoryName => (
              <AccordionCategory
                key={categoryName}
                categoryName={categoryName}
                tools={toolsByCategory[categoryName] || []}
                isExpanded={expandedCategory === categoryName}
                isActive={(toolsByCategory[categoryName] || []).some(tool => location.pathname === tool.path)}
                onToggle={toggleCategory}
                pathname={location.pathname}
                onItemClick={closeSidebar}
              />
            ))}
          </nav>

          {/* User Section */}
          <div className="p-3 border-t border-white/10">
            {user?.is_admin && (
              <Link 
                to="/admin"
                onClick={closeSidebar}
                className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <Settings className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            
            {user && (
              <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/[0.02]">
                {user.picture ? (
                  <img src={user.picture} alt="" className="w-9 h-9 rounded-full border-2 border-violet-500/30" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">{user.name?.[0]}</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.name?.split(' ')[0]}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Scrollbar Styles */}
      <style>{`
        .scrollbar-thin::-webkit-scrollbar { width: 3px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.2); border-radius: 3px; }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.4); }
      `}</style>
    </>
  );
}

export default memo(Sidebar);
