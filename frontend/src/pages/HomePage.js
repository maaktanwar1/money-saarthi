import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, Zap, Target, BarChart3, 
  Calculator, PieChart, List, Bitcoin, Newspaper, Calendar,
  Star, BookOpen, FileText, Activity, Compass, Scale, 
  Shield, LineChart, DollarSign, Layers, Layout, Grid3X3,
  BarChart2, Rocket, Filter, ArrowUpRight, ArrowDownRight, CandlestickChart,
  Search, Command, Settings, Grid, Sparkles, Lock
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import DashboardCustomizer from '../components/dashboard/DashboardCustomizer';
import CommandPalette, { useCommandPalette, useGlobalShortcuts } from '../components/dashboard/CommandPalette';
import QuickSearch, { useQuickSearch } from '../components/dashboard/QuickSearch';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { SubscriptionBanner, useUser, isSubscriptionActive } from '../components/ProtectedRoute';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// All tabs with icons organized by category
const allTabs = [
  // Scanners (includes Charts)
  { path: '/chart', label: 'Advanced Charts', icon: CandlestickChart, color: '#8B5CF6', category: 'Scanners' },
  { path: '/scanners/gainers', label: 'Day Gainers', icon: TrendingUp, color: '#30D158', category: 'Scanners' },
  { path: '/scanners/losers', label: 'Day Losers', icon: TrendingDown, color: '#FF453A', category: 'Scanners' },
  { path: '/scanners/high-volume', label: 'High Volume', icon: Zap, color: '#FFD60A', category: 'Scanners' },
  { path: '/scanners/swing', label: 'Swing Scanner', icon: Target, color: '#BF5AF2', category: 'Scanners' },
  { path: '/tools/swing-spectrum', label: 'Swing Spectrum', icon: Activity, color: '#FF375F', category: 'Scanners' },
  { path: '/scanners/sector-rotation', label: 'Sector Rotation', icon: Compass, color: '#FF9F0A', category: 'Scanners' },
  { path: '/scanners/market-pulse', label: 'Market Pulse', icon: Activity, color: '#FF2D55', category: 'Scanners' },
  { path: '/scanners/index-mover', label: 'Index Mover', icon: BarChart3, color: '#64D2FF', category: 'Scanners' },
  { path: '/scanners/price-screener', label: 'Price Screener', icon: Filter, color: '#0A84FF', category: 'Scanners' },
  
  // F&O Tools
  { path: '/tools/strategy-builder', label: 'Strategy Builder', icon: Calculator, color: '#8B5CF6', category: 'F&O' },
  { path: '/tools/option-chain', label: 'Option Chain', icon: Layers, color: '#5E5CE6', category: 'F&O' },
  { path: '/tools/option-oi-chart', label: 'OI Chart', icon: BarChart2, color: '#30D158', category: 'F&O' },
  { path: '/tools/fno-heatmap', label: 'F&O Heatmap', icon: Grid3X3, color: '#FF9F0A', category: 'F&O' },
  { path: '/tools/option-calculator', label: 'Options Calc', icon: LineChart, color: '#BF5AF2', category: 'F&O' },
  { path: '/fno-stocks', label: 'F&O Stocks', icon: List, color: '#AC8E68', category: 'F&O' },
  { path: '/tools/momentum-matrix', label: 'Momentum Matrix', icon: Target, color: '#FF6B6B', category: 'F&O' },
  { path: '/tools/premium-pulse', label: 'Premium Pulse', icon: Calculator, color: '#4ECDC4', category: 'F&O' },
  { path: '/tools/signal-forge', label: 'Signal Forge', icon: Zap, color: '#A855F7', category: 'F&O' },
  { path: '/tools/oi-compass', label: 'OI Compass', icon: Compass, color: '#FFD60A', category: 'F&O' },
  
  // Tools
  { path: '/tools/position-calculator', label: 'Position Size', icon: Scale, color: '#FF9F0A', category: 'Tools' },
  { path: '/tools/pnl-calculator', label: 'P&L Calculator', icon: Calculator, color: '#30D158', category: 'Tools' },
  { path: '/tools/risk-reward', label: 'Risk-Reward', icon: Shield, color: '#5AC8FA', category: 'Tools' },
  { path: '/tools/margin-calculator', label: 'Margin Calc', icon: DollarSign, color: '#FFD60A', category: 'Tools' },
  { path: '/tools/sector-insights', label: 'Sectors', icon: PieChart, color: '#64D2FF', category: 'Tools' },
  
  // Market Data
  { path: '/fii-dii', label: 'FII-DII Data', icon: Layout, color: '#0A84FF', category: 'Market' },
  { path: '/ipo', label: 'IPO', icon: Rocket, color: '#FF375F', category: 'Market' },
  { path: '/trading-journal', label: 'Journal', icon: FileText, color: '#30D158', category: 'Market' },
  { path: '/watchlist', label: 'Watchlist', icon: Star, color: '#FFD60A', category: 'Market' },
  { path: '/alerts', label: 'Price Alerts', icon: Activity, color: '#FF453A', category: 'Market' },
  
  // Others
  { path: '/crypto', label: 'Crypto', icon: Bitcoin, color: '#F7931A', category: 'More' },
  { path: '/news', label: 'News', icon: Newspaper, color: '#0A84FF', category: 'More' },
  { path: '/calendar', label: 'Calendar', icon: Calendar, color: '#FF453A', category: 'More' },
  { path: '/courses', label: 'Courses', icon: BookOpen, color: '#5E5CE6', category: 'More' },
  { path: '/strategies', label: 'Strategies', icon: FileText, color: '#BF5AF2', category: 'More' },
];

// Group tabs by category
const groupedTabs = allTabs.reduce((acc, tab) => {
  if (!acc[tab.category]) acc[tab.category] = [];
  acc[tab.category].push(tab);
  return acc;
}, {});

// 3D Icon Component
const Icon3D = ({ IconComponent, color }) => (
  <div 
    className="relative w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
    style={{ 
      background: `linear-gradient(145deg, ${color}50, ${color}20)`,
      boxShadow: `
        0 8px 24px ${color}35,
        0 4px 12px ${color}25,
        inset 0 2px 4px rgba(255,255,255,0.15),
        inset 0 -2px 4px rgba(0,0,0,0.1)
      `,
      border: `1px solid ${color}40`,
    }}
  >
    <div 
      className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      style={{ 
        background: `radial-gradient(circle at center, ${color}40 0%, transparent 70%)`,
        filter: 'blur(8px)',
      }}
    />
    <IconComponent 
      className="w-10 h-10 relative z-10" 
      style={{ 
        color: color,
        filter: `drop-shadow(0 2px 4px ${color}50)`,
      }} 
    />
  </div>
);

// Tool Card with 3D icon
const ToolCard = ({ tab, isPremiumUser }) => {
  const IconComponent = tab.icon;
  const showLock = !isPremiumUser && tab.category !== 'Featured'; // Show lock for premium features
  
  return (
    <Link
      to={tab.path}
      className="group flex flex-col items-center p-5 rounded-2xl transition-all duration-300 hover:scale-105 relative"
      style={{ 
        backgroundColor: 'var(--theme-surface)',
        border: '1px solid var(--theme-border)'
      }}
    >
      {showLock && (
        <div className="absolute top-2 right-2">
          <Lock className="w-4 h-4 text-amber-500" />
        </div>
      )}
      <Icon3D IconComponent={IconComponent} color={tab.color} />
      <span 
        className="mt-4 text-base font-semibold text-center"
        style={{ color: 'var(--theme-text)' }}
      >
        {tab.label}
      </span>
    </Link>
  );
};

// Stock Row Component
const StockRow = ({ stock, isGainer }) => (
  <div 
    className="flex items-center justify-between py-3 px-4 rounded-xl mb-2 transition-all hover:scale-[1.02]"
    style={{ backgroundColor: 'var(--theme-surface-secondary)' }}
  >
    <div className="flex items-center gap-3">
      <div 
        className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold"
        style={{ 
          backgroundColor: isGainer ? 'rgba(48, 209, 88, 0.15)' : 'rgba(255, 69, 58, 0.15)',
          color: isGainer ? '#30D158' : '#FF453A'
        }}
      >
        {stock.symbol?.substring(0, 2)}
      </div>
      <div>
        <div className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>
          {stock.symbol?.replace('.NS', '')}
        </div>
        <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>
          ₹{stock.price?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
        </div>
      </div>
    </div>
    <div className="text-right flex items-center gap-2">
      {isGainer ? (
        <ArrowUpRight className="w-4 h-4" style={{ color: '#30D158' }} />
      ) : (
        <ArrowDownRight className="w-4 h-4" style={{ color: '#FF453A' }} />
      )}
      <span 
        className="font-bold text-sm"
        style={{ color: isGainer ? '#30D158' : '#FF453A' }}
      >
        {isGainer ? '+' : ''}{stock.change_pct?.toFixed(2)}%
      </span>
    </div>
  </div>
);

export default function HomePage() {
  const navigate = useNavigate();
  const user = useUser();
  const isPremiumUser = isSubscriptionActive(user);
  const [gainers, setGainers] = useState([]);
  const [losers, setLosers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('classic'); // 'classic' or 'customizable'
  
  // Command palette and quick search hooks
  const { isOpen: isCommandPaletteOpen, setIsOpen: setCommandPaletteOpen } = useCommandPalette();
  const { isOpen: isQuickSearchOpen, setIsOpen: setQuickSearchOpen } = useQuickSearch();
  
  // Global keyboard shortcuts
  useGlobalShortcuts(navigate);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gainersRes, losersRes] = await Promise.all([
          fetch(`${API}/scanners/gainers`),
          fetch(`${API}/scanners/losers`)
        ]);
        const gainersData = await gainersRes.json();
        const losersData = await losersRes.json();
        setGainers(gainersData.slice(0, 5));
        setLosers(losersData.slice(0, 5));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    
    // Load user's view preference
    const savedView = localStorage.getItem('homeViewMode');
    if (savedView) setViewMode(savedView);
  }, []);

  // Toggle view mode
  const toggleViewMode = (mode) => {
    setViewMode(mode);
    localStorage.setItem('homeViewMode', mode);
  };

  return (
    <PageLayout>
      {/* Command Palette */}
      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setCommandPaletteOpen(false)} 
      />
      
      {/* Quick Search */}
      <QuickSearch 
        isOpen={isQuickSearchOpen} 
        onClose={() => setQuickSearchOpen(false)}
        triggerButton={false}
      />
      
      <div className="max-w-7xl mx-auto">
        
        {/* Subscription Banner for non-subscribed users */}
        <SubscriptionBanner />
        
        {/* Top Bar with Quick Access */}
        <div 
          className="flex items-center justify-between p-4 rounded-2xl mb-6"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <div className="flex items-center gap-3">
            <MoneySaarthiLogo size="sm" showText={false} />
            <div>
              <h1 className="text-lg font-bold" style={{ color: '#FFFFFF' }}>Dashboard</h1>
              <p className="text-xs" style={{ color: '#8E8E93' }}>Your trading command center</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Quick Search Button */}
            <Button
              variant="outline"
              size="sm"
              className="gap-2 hidden sm:flex"
              onClick={() => setQuickSearchOpen(true)}
              style={{ 
                backgroundColor: '#2C2C2E',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#8E8E93'
              }}
            >
              <Search className="h-4 w-4" />
              <span>Search stocks...</span>
              <Badge variant="outline" className="ml-2 text-xs">⌘P</Badge>
            </Button>
            
            {/* Command Palette Button */}
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setCommandPaletteOpen(true)}
              style={{ 
                backgroundColor: '#2C2C2E',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#8E8E93'
              }}
            >
              <Command className="h-4 w-4" />
              <span className="hidden sm:inline">Commands</span>
              <Badge variant="outline" className="text-xs">⌘K</Badge>
            </Button>
            
            {/* View Mode Toggle */}
            <div 
              className="flex items-center p-1 rounded-lg"
              style={{ backgroundColor: '#2C2C2E' }}
            >
              <Button
                variant="ghost"
                size="sm"
                className={`gap-1 ${viewMode === 'classic' ? 'bg-[#5E5CE6]' : ''}`}
                onClick={() => toggleViewMode('classic')}
              >
                <Grid className="h-4 w-4" />
                <span className="hidden sm:inline">Classic</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={`gap-1 ${viewMode === 'customizable' ? 'bg-[#5E5CE6]' : ''}`}
                onClick={() => toggleViewMode('customizable')}
              >
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline">Custom</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Customizable Dashboard View */}
        {viewMode === 'customizable' ? (
          <DashboardCustomizer />
        ) : (
          /* Classic View */
          <>
            {/* Hero Card */}
            <div 
              className="rounded-3xl p-6 mb-6 relative overflow-hidden"
              style={{ 
                background: 'linear-gradient(135deg, rgba(255, 152, 0, 0.15) 0%, rgba(255, 202, 40, 0.1) 50%, rgba(230, 81, 0, 0.15) 100%)',
                border: '1px solid rgba(255, 152, 0, 0.3)'
              }}
            >
              <div className="relative z-10">
                <MoneySaarthiLogo size="lg" showText={true} />
                <p className="text-sm mt-2 ml-1" style={{ color: 'var(--theme-text-secondary)' }}>
                  Your complete F&O trading companion
                </p>
              </div>
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full" style={{ background: 'rgba(255, 152, 0, 0.1)' }} />
              <div className="absolute -right-5 -bottom-10 w-32 h-32 rounded-full" style={{ background: 'rgba(255, 202, 40, 0.1)' }} />
            </div>

            {/* Live Gainers & Losers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {/* Top Gainers */}
              <div 
                className="rounded-2xl p-5"
                style={{ 
                  backgroundColor: 'var(--theme-surface)',
                  border: '1px solid var(--theme-border)'
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" style={{ color: '#30D158' }} />
                    <h2 className="font-bold" style={{ color: 'var(--theme-text)' }}>Top Gainers</h2>
                  </div>
                  <Link 
                    to="/scanners/gainers" 
                    className="text-xs font-medium px-3 py-1 rounded-full"
                    style={{ backgroundColor: 'rgba(48, 209, 88, 0.15)', color: '#30D158' }}
                  >
                    View All
                  </Link>
                </div>
                {loading ? (
                  <div className="space-y-3">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--theme-surface-secondary)' }} />
                    ))}
                  </div>
                ) : (
                  gainers.map((stock, idx) => (
                    <StockRow key={idx} stock={stock} isGainer={true} />
                  ))
                )}
              </div>

              {/* Top Losers */}
              <div 
                className="rounded-2xl p-5"
                style={{ 
                  backgroundColor: 'var(--theme-surface)',
                  border: '1px solid var(--theme-border)'
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-5 h-5" style={{ color: '#FF453A' }} />
                    <h2 className="font-bold" style={{ color: 'var(--theme-text)' }}>Top Losers</h2>
                  </div>
                  <Link 
                    to="/scanners/losers" 
                    className="text-xs font-medium px-3 py-1 rounded-full"
                    style={{ backgroundColor: 'rgba(255, 69, 58, 0.15)', color: '#FF453A' }}
                  >
                    View All
                  </Link>
                </div>
                {loading ? (
                  <div className="space-y-3">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--theme-surface-secondary)' }} />
                    ))}
                  </div>
                ) : (
                  losers.map((stock, idx) => (
                    <StockRow key={idx} stock={stock} isGainer={false} />
                  ))
                )}
              </div>
            </div>

            {/* Tool Categories with 3D Icons */}
            {Object.entries(groupedTabs).map(([category, tabs]) => (
              <div key={category} className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-2 h-6 rounded-full"
                    style={{ background: 'linear-gradient(180deg, #0A84FF, #BF5AF2)' }}
                  />
                  <h2 
                    className="text-lg font-bold"
                    style={{ color: 'var(--theme-text)' }}
                  >
                    {category}
                  </h2>
                  <span 
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ 
                      backgroundColor: 'var(--theme-surface-secondary)',
                      color: 'var(--theme-text-secondary)'
                    }}
                  >
                    {tabs.length}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {tabs.map((tab) => (
                    <ToolCard key={tab.path} tab={tab} isPremiumUser={isPremiumUser} />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

      </div>
    </PageLayout>
  );
}
