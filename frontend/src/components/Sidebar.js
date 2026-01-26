import { useState, useEffect, memo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, Newspaper, Calendar, BookOpen, Star, 
  Settings, X, ChevronRight, Layers, ScanLine, Activity, Waves,
  Users, DollarSign, Bell, CandlestickChart, Timer, Globe, 
  ArrowUpRight, Search, LogOut, Flame, Rocket, Bitcoin, List, Unlock, Crown
} from 'lucide-react';
import MoneySaarthiLogo from './MoneySaarthiLogo';

// 6 Clean Categories - Optimized Navigation
// isFree: true = available to all users, false/undefined = premium only
const navCategories = [
  {
    id: 'scanners',
    label: 'Scanners',
    icon: ScanLine,
    color: 'emerald',
    items: [
      { path: '/scanners/gainers', label: 'Top Gainers', icon: TrendingUp, badge: 'Live' },
      { path: '/scanners/losers', label: 'Top Losers', icon: TrendingDown },
      { path: '/scanners/volume', label: 'High Volume', icon: BarChart3 },
      { path: '/scanners/breakouts', label: 'Breakouts', icon: Rocket, badge: 'Hot' },
      { path: '/scanners/reversals', label: 'Reversals', icon: Waves },
      { path: '/scanners/market-pulse', label: 'Market Pulse', icon: Activity },
    ]
  },
  {
    id: 'options',
    label: 'Options',
    icon: Layers,
    color: 'violet',
    items: [
      { path: '/option-chain', label: 'Option Chain', icon: Layers, badge: 'Core' },
      { path: '/oi-analytics', label: 'OI Analytics', icon: BarChart3 },
      { path: '/payoff', label: 'Payoff Analyzer', icon: Target },
      { path: '/tools/options-flow', label: 'Options Flow', icon: Zap },
      { path: '/tools/strategy-builder', label: 'Strategy Builder', icon: Layers },
    ]
  },
  {
    id: 'market',
    label: 'Market Data',
    icon: PieChart,
    color: 'orange',
    items: [
      { path: '/fii-dii', label: 'FII / DII Data', icon: Users, badge: 'Live' },
      { path: '/tools/heatmap', label: 'Sector Heatmap', icon: PieChart },
      { path: '/tools/money-flow', label: 'Money Flow', icon: DollarSign },
      { path: '/news', label: 'Market News', icon: Newspaper, isFree: true },
    ]
  },
  {
    id: 'calculators',
    label: 'Calculators',
    icon: Calculator,
    color: 'cyan',
    items: [
      { path: '/tools/option-calculator', label: 'Option Greeks', icon: Calculator },
      { path: '/tools/position-sizer', label: 'Position Sizer', icon: Target },
      { path: '/tools/pnl', label: 'P&L Calculator', icon: DollarSign, isFree: true },
      { path: '/tools/margin', label: 'Margin Calculator', icon: Calculator, isFree: true },
    ]
  },
  {
    id: 'utilities',
    label: 'Utilities',
    icon: Star,
    color: 'amber',
    items: [
      { path: '/watchlist', label: 'Watchlist', icon: Star, isFree: true },
      { path: '/journal', label: 'Trading Journal', icon: BookOpen },
      { path: '/alerts', label: 'Price Alerts', icon: Bell },
      { path: '/calendar', label: 'Market Calendar', icon: Calendar, isFree: true },
      { path: '/chart', label: 'Advanced Charts', icon: CandlestickChart },
    ]
  },
  {
    id: 'more',
    label: 'More',
    icon: Globe,
    color: 'slate',
    items: [
      { path: '/ipo', label: 'IPO Dashboard', icon: ArrowUpRight },
      { path: '/crypto', label: 'Crypto', icon: Bitcoin, isFree: true },
      { path: '/fno-stocks', label: 'F&O Stocks', icon: List, isFree: true },
      { path: '/courses', label: 'Learn Trading', icon: BookOpen },
    ]
  }
];

const colorMap = {
  emerald: { bg: 'bg-white/5', text: 'text-gray-300', border: 'border-white/10', hover: 'hover:bg-white/5' },
  violet: { bg: 'bg-white/5', text: 'text-gray-300', border: 'border-white/10', hover: 'hover:bg-white/5' },
  orange: { bg: 'bg-white/5', text: 'text-gray-300', border: 'border-white/10', hover: 'hover:bg-white/5' },
  cyan: { bg: 'bg-white/5', text: 'text-gray-300', border: 'border-white/10', hover: 'hover:bg-white/5' },
  amber: { bg: 'bg-white/5', text: 'text-gray-300', border: 'border-white/10', hover: 'hover:bg-white/5' },
  slate: { bg: 'bg-white/5', text: 'text-gray-300', border: 'border-white/10', hover: 'hover:bg-white/5' },
};

// Memoized NavItem
const NavItem = memo(({ item, isActive, onClick }) => (
  <Link
    to={item.path}
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
      isActive
        ? 'bg-violet-500/20 text-violet-300'
        : 'text-gray-500 hover:text-white hover:bg-white/5'
    }`}
  >
    <item.icon className="w-3.5 h-3.5" />
    <span className="flex-1 truncate">{item.label}</span>
    {item.isFree ? (
      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300">
        Free
      </span>
    ) : item.badge ? (
      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-violet-500/30 text-violet-300">
        {item.badge}
      </span>
    ) : (
      <Crown className="w-3 h-3 text-amber-400/60" />
    )}
  </Link>
));

// Memoized Category
const Category = memo(({ category, isExpanded, isActive, onToggle, pathname, onItemClick }) => {
  const colors = colorMap[category.color];
  
  return (
    <div className="px-3 mb-1">
      <button
        onClick={() => onToggle(category.id)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
          isActive || isExpanded
            ? `${colors.bg} ${colors.text} border ${colors.border}`
            : `text-gray-400 hover:text-white ${colors.hover}`
        }`}
      >
        <category.icon className="w-4 h-4" />
        <span className="flex-1 text-left">{category.label}</span>
        <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
      </button>
      
      {isExpanded && (
        <div className="mt-1 ml-3 pl-3 border-l border-white/10 space-y-0.5">
          {category.items.map(item => (
            <NavItem
              key={item.path}
              item={item}
              isActive={pathname === item.path}
              onClick={onItemClick}
            />
          ))}
        </div>
      )}
    </div>
  );
});

function Sidebar({ user, onLogout, isOpen, setIsOpen }) {
  const location = useLocation();
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-expand active category
  useEffect(() => {
    const active = navCategories.find(cat => 
      cat.items.some(item => location.pathname === item.path)
    );
    if (active) setExpandedCategory(active.id);
  }, [location.pathname]);

  const toggleCategory = useCallback((id) => {
    setExpandedCategory(prev => prev === id ? null : id);
  }, []);

  const closeSidebar = useCallback(() => setIsOpen(false), [setIsOpen]);

  // Search
  const allTools = navCategories.flatMap(cat => cat.items);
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

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full z-50 transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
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
                placeholder="Search..."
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
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/' 
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
            </div>

            {/* All Tools */}
            <div className="px-3 mb-2">
              <Link
                to="/tools"
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === '/tools' 
                    ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Flame className="w-4 h-4" />
                All Tools
              </Link>
            </div>

            <div className="mx-3 my-2 border-t border-white/5"></div>

            {/* Categories */}
            {navCategories.map(category => (
              <Category
                key={category.id}
                category={category}
                isExpanded={expandedCategory === category.id}
                isActive={category.items.some(item => location.pathname === item.path)}
                onToggle={toggleCategory}
                pathname={location.pathname}
                onItemClick={closeSidebar}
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
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10"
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
      `}</style>
    </>
  );
}

export default memo(Sidebar);
