import { Link, useLocation } from 'react-router-dom';
import { 
  Home, TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, List, Bitcoin, Newspaper, Calendar,
  BookOpen, FileText, Star, Settings, Activity,
  Scale, Crosshair, Users, BarChart2, Layers, Waves,
  Grid3X3, Rocket, Filter, Moon, Sun, LineChart, Shield,
  Briefcase, Brain, Clock, Gauge, Eye, ScanLine, Building2, Crown
} from 'lucide-react';
import { useTheme } from './ThemeProvider';
import MoneySaarthiLogo from './MoneySaarthiLogo';
import { ConnectionIndicator } from './LivePriceComponents';
import { useWebSocketContext } from '../context/WebSocketContext';

// TradeFinder-Style Navigation - Organized by Trading Purpose
const navGroups = [
  {
    label: 'Home',
    items: [
      { path: '/', label: 'Dashboard', icon: Home },
      { path: '/chart', label: 'Live Charts', icon: LineChart },
    ]
  },
  {
    label: 'Option Apex',
    description: 'Track big player positions in options',
    items: [
      { path: '/options/chain', label: 'Option Chain', icon: Layers, highlight: true },
      { path: '/tools/options-flow', label: 'Options Flow', icon: Zap },
      { path: '/options/oi-analytics', label: 'OI Analytics', icon: BarChart2 },
      { path: '/tools/gex', label: 'Gamma Exposure', icon: Activity },
    ]
  },
  {
    label: 'Option Clock',
    description: 'Time-based institutional moves',
    items: [
      { path: '/tools/option-oi-chart', label: 'OI Build-up', icon: Clock },
      { path: '/tools/premium-pulse', label: 'Premium Pulse', icon: Gauge },
      { path: '/tools/expiry-dashboard', label: 'Expiry Dashboard', icon: Calendar },
      { path: '/tools/iv-skew', label: 'IV Skew', icon: Waves },
    ]
  },
  {
    label: 'Swing Spectrum',
    description: 'Find breakout & reversal stocks',
    items: [
      { path: '/scanners/swing-spectrum', label: 'Swing Scanner', icon: Waves, highlight: true },
      { path: '/tools/pattern-scanner', label: 'Pattern Scanner', icon: Eye },
      { path: '/tools/ohlc-scanner', label: 'OHLC Scanner', icon: ScanLine },
      { path: '/tools/signal-forge', label: 'Trade Signals', icon: Target },
    ]
  },
  {
    label: 'Market Pulse',
    description: 'Hot stocks in live market',
    items: [
      { path: '/scanners/market-pulse', label: 'Market Pulse', icon: Activity, highlight: true },
      { path: '/scanners/gainers', label: 'Day Gainers', icon: TrendingUp },
      { path: '/scanners/losers', label: 'Day Losers', icon: TrendingDown },
      { path: '/scanners/high-volume', label: 'Volume Spike', icon: Zap },
      { path: '/tools/momentum-matrix', label: 'Momentum Matrix', icon: BarChart3 },
    ]
  },
  {
    label: 'Sector Scope',
    description: 'Sector momentum & rotation',
    items: [
      { path: '/tools/sector-insights', label: 'Sector Insights', icon: PieChart, highlight: true },
      { path: '/scanners/sector-rotation', label: 'Sector Rotation', icon: BarChart3 },
      { path: '/tools/index-contribution', label: 'Index Movers', icon: Building2 },
      { path: '/fno-stocks', label: 'F&O by Sector', icon: List },
    ]
  },
  {
    label: 'Insider Strategy',
    description: 'Backtested trading strategies',
    items: [
      { path: '/tools/ai-screener', label: 'AI Screener', icon: Brain },
      { path: '/tools/backtesting', label: 'Backtest Engine', icon: Activity },
      { path: '/strategies', label: 'Strategy Library', icon: FileText },
      { path: '/tools/strategy-builder', label: 'Strategy Builder', icon: Calculator },
    ]
  },
  {
    label: 'Calculators',
    items: [
      { path: '/tools/option-calculator', label: 'Options Calc', icon: Calculator },
      { path: '/tools/position-calculator', label: 'Position Size', icon: Crosshair },
      { path: '/tools/pnl-calculator', label: 'P&L Calc', icon: Calculator },
      { path: '/tools/risk-reward', label: 'Risk-Reward', icon: Scale },
      { path: '/options/payoff', label: 'Payoff Analyzer', icon: LineChart },
    ]
  },
  {
    label: 'Utilities',
    items: [
      { path: '/trading-journal', label: 'Trading Journal', icon: BookOpen },
      { path: '/fii-dii', label: 'FII-DII Data', icon: Users },
      { path: '/watchlist', label: 'Watchlist', icon: Star },
      { path: '/alerts', label: 'Price Alerts', icon: Activity },
      { path: '/market-calendar', label: 'Calendar', icon: Calendar },
      { path: '/tools/paper-trading', label: 'Paper Trading', icon: FileText },
    ]
  },
  {
    label: 'More',
    items: [
      { path: '/news-dashboard', label: 'Market News', icon: Newspaper },
      { path: '/crypto', label: 'Crypto', icon: Bitcoin },
      { path: '/ipo', label: 'IPO Dashboard', icon: Rocket },
      { path: '/courses', label: 'Trade Tutor', icon: BookOpen },
      { path: '/settings/security', label: 'Security', icon: Shield },
    ]
  },
];

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const { theme, toggleMode, isDark } = useTheme();
  
  // Get WebSocket connection status - always call unconditionally
  const wsContext = useWebSocketContext();
  const wsStatus = wsContext?.status || 'disconnected';

  return (
    <aside 
      className="fixed left-0 top-0 h-screen w-56 flex flex-col z-50 transition-colors duration-300"
      style={{ 
        backgroundColor: 'var(--theme-surface)',
        borderRight: '1px solid var(--theme-border)'
      }}
    >
      {/* Logo */}
      <div className="p-4">
        <Link to="/">
          <MoneySaarthiLogo size="sm" showText={true} />
        </Link>
        {/* Connection Status */}
        <div className="mt-2">
          <ConnectionIndicator status={wsStatus} />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <div 
              className="text-[11px] font-semibold uppercase tracking-wider px-3 mb-2"
              style={{ color: 'var(--theme-text-secondary)' }}
            >
              {group.label}
            </div>
            
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const IconComponent = item.icon;
                const isActive = location.pathname === item.path || 
                               (item.path !== '/' && item.path !== '/tools' && location.pathname.startsWith(item.path));
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
                    style={{
                      backgroundColor: isActive ? 'var(--theme-primary)' : item.highlight ? 'var(--theme-surface-secondary)' : 'transparent',
                      color: isActive ? '#FFFFFF' : 'var(--theme-text-secondary)',
                      border: item.highlight && !isActive ? '1px solid var(--theme-primary)' : 'none',
                    }}
                  >
                    <IconComponent className="w-[18px] h-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 space-y-2" style={{ borderTop: '1px solid var(--theme-border)' }}>
        {/* Theme Toggle */}
        <button
          onClick={toggleMode}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ 
            backgroundColor: 'var(--theme-surface-secondary)',
            color: 'var(--theme-text-secondary)'
          }}
        >
          {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        {/* Admin Link */}
        {user?.is_admin && (
          <Link 
            to="/admin"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ 
              backgroundColor: 'var(--theme-surface-secondary)',
              color: 'var(--theme-text-secondary)'
            }}
          >
            <Settings className="w-[18px] h-[18px]" />
            <span>Admin</span>
          </Link>
        )}

        {/* User Profile */}
        {user && (
          <div 
            className="flex flex-col gap-2 px-3 py-2.5 rounded-xl"
            style={{ backgroundColor: 'var(--theme-surface-secondary)' }}
          >
            <div className="flex items-center gap-3">
              {user.picture ? (
                <img src={user.picture} alt="" className="w-8 h-8 rounded-full" />
              ) : (
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ backgroundColor: 'var(--theme-primary)', color: '#FFF' }}
                >
                  {user.name?.charAt(0) || 'U'}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: 'var(--theme-text)' }}>
                  {user.name}
                </div>
                {/* Subscription Status */}
                {user.is_admin ? (
                  <div className="text-xs text-purple-400">Admin</div>
                ) : user.is_paid || user.has_free_access ? (
                  <div className="text-xs flex items-center gap-1" style={{ color: '#FFD60A' }}>
                    <Crown className="w-3 h-3" /> Premium
                  </div>
                ) : (
                  <Link to="/pricing" className="text-xs flex items-center gap-1 text-gray-400 hover:text-purple-400">
                    Free Plan
                  </Link>
                )}
              </div>
              <button
                onClick={onLogout}
                className="text-xs font-medium px-2 py-1 rounded-lg transition-colors"
                style={{ color: 'var(--theme-negative)' }}
              >
                Exit
              </button>
            </div>
            
            {/* Upgrade Button for non-premium users */}
            {!user.is_admin && !user.is_paid && !user.has_free_access && (
              <Link 
                to="/pricing"
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all"
                style={{ 
                  background: 'linear-gradient(135deg, #8B5CF6, #D946EF)',
                  color: '#FFFFFF'
                }}
              >
                <Crown className="w-3.5 h-3.5" />
                Upgrade to Premium
              </Link>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
