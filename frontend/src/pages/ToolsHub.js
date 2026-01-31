import React, { useState, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageLayout from '../components/PageLayout';
import { Input } from '../components/ui/input';
import {
  Brain, TrendingUp, LineChart, Calculator, Activity,
  BarChart2, Target, PieChart, Scale, Calendar, 
  Zap, Search, Clock, Eye, Layers,
  Waves, Gauge, Users, BookOpen, Star, ScanLine, Building2,
  ArrowUpRight, ArrowDownRight, DollarSign, Shield, Percent,
  LayoutGrid, List, Filter, Newspaper, Bitcoin, Bell, Briefcase,
  TrendingDown, BarChart, CandlestickChart, Compass, Timer, Globe,
  ChevronRight, Sparkles
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════════
// EMERGENT ANIMATION VARIANTS
// ═══════════════════════════════════════════════════════════════════════════════
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { 
    opacity: 1, x: 0,
    transition: { type: "spring", stiffness: 400, damping: 25 }
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// EMERGENT TOOL CARD COMPONENT - Glassmorphic with motion
// ═══════════════════════════════════════════════════════════════════════════════
const ToolCard = memo(({ tool, colors, catColor, navigate, index }) => (
  <motion.div 
    variants={itemVariants}
    whileTap={{ scale: 0.97 }}
    onClick={() => navigate(tool.path)}
    className="relative flex items-center gap-2.5 p-2.5 rounded-xl overflow-hidden
      cursor-pointer group"
  >
    {/* Glass background with hover effect */}
    <div className="absolute inset-0 bg-white/[0.02] group-hover:bg-white/[0.06] 
      backdrop-blur-sm transition-all duration-300" />
    <div className="absolute inset-0 border border-white/[0.04] group-hover:border-white/[0.12] 
      rounded-xl transition-all duration-300" />
    
    {/* Glow effect on hover */}
    <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
      bg-gradient-to-r ${catColor} blur-2xl`} style={{ opacity: 0, mixBlendMode: 'overlay' }} />
    
    {/* Icon container with gradient */}
    <div className={`relative w-9 h-9 rounded-lg bg-gradient-to-br ${catColor} 
      flex items-center justify-center flex-shrink-0 
      shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all duration-300`}>
      <tool.icon className="w-4 h-4 text-white" />
    </div>
    
    {/* Content */}
    <div className="relative flex-1 min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="font-medium text-sm text-white/90 group-hover:text-white truncate transition-colors">
          {tool.name}
        </span>
        <span className={`${tool.badgeColor} text-white text-[8px] px-1.5 py-0.5 rounded-full 
          font-semibold flex-shrink-0 shadow-sm`}>
          {tool.badge}
        </span>
      </div>
      <p className="text-[10px] text-zinc-500 truncate">{tool.description}</p>
    </div>
    
    {/* Arrow indicator */}
    <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-white/60 
      group-hover:translate-x-0.5 transition-all flex-shrink-0" />
  </motion.div>
));

// ═══════════════════════════════════════════════════════════════════════════════
// COMPLETE TOOL CATEGORIES - ALL TOOLS INCLUDED
// ═══════════════════════════════════════════════════════════════════════════════
const toolCategories = [
  {
    id: 'options-analysis',
    name: 'Options Analysis',
    description: 'Option chain, Greeks, OI analysis & flow tracking',
    icon: Layers,
    color: 'from-purple-500 to-indigo-600',
    gradient: 'purple',
    tools: [
      { id: 'option-chain', name: 'Option Chain', description: 'Full chain with Greeks, OI, volume', icon: Layers, path: '/option-chain', badge: 'Core', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'oi-analytics', name: 'OI Analytics', description: 'Open Interest buildup/unwinding', icon: BarChart2, path: '/oi-analytics', badge: 'OI', badgeColor: 'bg-blue-500', status: 'active' },
      { id: 'options-flow', name: 'Options Flow', description: 'Unusual activity & premium flows', icon: Zap, path: '/tools/options-flow', badge: 'Flow', badgeColor: 'bg-orange-500', status: 'active' },
      { id: 'gex', name: 'Gamma Exposure', description: 'Market maker positioning & levels', icon: Activity, path: '/tools/gex', badge: 'Greeks', badgeColor: 'bg-yellow-500', status: 'active' },
      { id: 'iv-skew', name: 'IV Skew', description: 'Put-Call IV skew across strikes', icon: Waves, path: '/tools/iv-skew', badge: 'IV', badgeColor: 'bg-pink-500', status: 'active' },
      { id: 'payoff', name: 'Payoff Analyzer', description: 'Strategy payoff visualization', icon: LineChart, path: '/payoff', badge: 'Payoff', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'oi-compass', name: 'OI Compass', description: 'OI direction & strike analysis', icon: Compass, path: '/tools/oi-compass', badge: 'OI', badgeColor: 'bg-cyan-500', status: 'active' },
      { id: 'option-oi-chart', name: 'Option OI Chart', description: 'OI change visualization', icon: BarChart, path: '/tools/option-oi-chart', badge: 'Chart', badgeColor: 'bg-indigo-500', status: 'active' },
      { id: 'premium-pulse', name: 'Premium Pulse', description: 'Premium decay & IV tracking', icon: Activity, path: '/tools/premium-pulse', badge: 'Premium', badgeColor: 'bg-red-500', status: 'active' },
      { id: 'expiry-dashboard', name: 'Expiry Dashboard', description: 'Weekly/monthly expiry analysis', icon: Timer, path: '/tools/expiry-dashboard', badge: 'Expiry', badgeColor: 'bg-amber-500', status: 'active' },
      { id: 'strategy-builder', name: 'Strategy Builder', description: 'Build custom option strategies', icon: Layers, path: '/tools/strategy-builder', badge: 'Builder', badgeColor: 'bg-violet-500', status: 'active' }
    ]
  },
  {
    id: 'scanners',
    name: 'Stock Scanners',
    description: 'Find trading opportunities in real-time',
    icon: ScanLine,
    color: 'from-emerald-500 to-green-600',
    gradient: 'green',
    tools: [
      { id: 'day-gainers', name: 'Day Gainers', description: 'Top gaining F&O stocks', icon: TrendingUp, path: '/scanners/gainers', badge: 'Gainers', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'day-losers', name: 'Day Losers', description: 'Short & reversal opportunities', icon: TrendingDown, path: '/scanners/losers', badge: 'Losers', badgeColor: 'bg-red-500', status: 'active' },
      { id: 'swing-scanner', name: 'Swing Scanner', description: 'Stocks above key EMAs', icon: Waves, path: '/scanners/swing', badge: 'Swing', badgeColor: 'bg-blue-500', status: 'active' },
      { id: 'oi-compass-scan', name: 'OI Compass', description: 'OI direction analysis', icon: Compass, path: '/scanners/oi-compass', badge: 'OI', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'volume-spike', name: 'High Volume', description: 'Unusual volume activity', icon: BarChart2, path: '/scanners/high-volume', badge: 'Volume', badgeColor: 'bg-yellow-500', status: 'active' },
      { id: 'market-pulse', name: 'Market Pulse', description: 'Hot stocks with activity', icon: Activity, path: '/scanners/market-pulse', badge: 'Live', badgeColor: 'bg-orange-500', status: 'active' },
      { id: 'pattern-scanner', name: 'Pattern Scanner', description: 'Chart patterns detection', icon: Eye, path: '/tools/pattern-scanner', badge: 'Patterns', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'breakouts', name: 'Breakout Scanner', description: 'Price breakout detection', icon: Filter, path: '/scanners/breakouts', badge: 'Breakouts', badgeColor: 'bg-teal-500', status: 'active' },
      { id: 'ohlc-scanner', name: 'OHLC Scanner', description: 'OHLC pattern detection', icon: CandlestickChart, path: '/tools/ohlc-scanner', badge: 'OHLC', badgeColor: 'bg-indigo-500', status: 'active' },
      { id: 'reversals', name: 'Reversal Scanner', description: 'Trend reversal signals', icon: Building2, path: '/scanners/reversals', badge: 'Reversals', badgeColor: 'bg-pink-500', status: 'active' }
    ]
  },
  {
    id: 'signals-strategies',
    name: 'Signals & Strategies',
    description: 'AI-powered signals and strategy builders',
    icon: Brain,
    color: 'from-violet-500 to-purple-600',
    gradient: 'violet',
    tools: [
      { id: 'nifty-strategies', name: 'Nifty Strategies', description: '10 algo trading strategies with backtesting', icon: Brain, path: '/tools/nifty-strategies', badge: 'NEW', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'trade-signals', name: 'Trade Signals', description: 'Multi-factor trading signals', icon: Target, path: '/tools/trade-signals', badge: 'AI', badgeColor: 'bg-violet-500', status: 'active' },
      { id: 'signal-forge', name: 'Signal Forge', description: 'OI + Technical signals', icon: Zap, path: '/tools/signal-forge', badge: 'Pro', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'ai-screener', name: 'AI Screener', description: 'Natural language screening', icon: Brain, path: '/tools/ai-screener', badge: 'AI', badgeColor: 'bg-pink-500', status: 'active' },
      { id: 'backtesting', name: 'Backtest Engine', description: 'Test on historical data', icon: Clock, path: '/tools/backtesting', badge: 'Backtest', badgeColor: 'bg-indigo-500', status: 'active' },
      { id: 'strategies', name: 'Strategy Library', description: 'Pre-built strategies', icon: BookOpen, path: '/strategies', badge: 'Library', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'momentum-matrix', name: 'Momentum Matrix', description: 'Multi-stock momentum', icon: Gauge, path: '/tools/momentum-matrix', badge: 'Momentum', badgeColor: 'bg-orange-500', status: 'active' },
      { id: 'relative-strength', name: 'Relative Strength', description: 'RS ranking & analysis', icon: TrendingUp, path: '/tools/relative-strength', badge: 'RS', badgeColor: 'bg-blue-500', status: 'active' },
      { id: 'correlation-matrix', name: 'Correlation Matrix', description: 'Stock correlations', icon: LayoutGrid, path: '/tools/correlation-matrix', badge: 'Corr', badgeColor: 'bg-cyan-500', status: 'active' }
    ]
  },
  {
    id: 'market-data',
    name: 'Market Data',
    description: 'FII/DII, sector rotation & institutional flows',
    icon: PieChart,
    color: 'from-orange-500 to-red-600',
    gradient: 'orange',
    tools: [
      { id: 'fii-dii', name: 'FII-DII Data', description: 'Institutional activity', icon: Users, path: '/fii-dii', badge: 'FII/DII', badgeColor: 'bg-blue-500', status: 'active' },
      { id: 'money-flow', name: 'Money Flow', description: 'Smart money tracking', icon: DollarSign, path: '/tools/money-flow', badge: 'Flow', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'sector-rotation', name: 'Sector Rotation', description: 'Sector money flow', icon: PieChart, path: '/tools/sector-analytics', badge: 'Sectors', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'sector-insights', name: 'Sector Insights', description: 'Sector performance', icon: BarChart2, path: '/tools/heatmap', badge: 'Analysis', badgeColor: 'bg-pink-500', status: 'active' },
      { id: 'index-contribution', name: 'Index Contribution', description: 'Index stock impact', icon: Building2, path: '/tools/index-contribution', badge: 'Index', badgeColor: 'bg-orange-500', status: 'active' },
      { id: 'bulk-deals', name: 'Bulk/Block Deals', description: 'Large transactions', icon: Layers, path: '/tools/bulk-block-deals', badge: 'Deals', badgeColor: 'bg-yellow-500', status: 'active' },
      { id: 'delivery-data', name: 'Delivery Data', description: 'Delivery % analysis', icon: BarChart, path: '/tools/delivery-data', badge: 'Delivery', badgeColor: 'bg-teal-500', status: 'active' },
      { id: 'volatility', name: 'Volatility Dashboard', description: 'VIX & volatility analysis', icon: Activity, path: '/tools/volatility-dashboard', badge: 'VIX', badgeColor: 'bg-red-500', status: 'active' },
      { id: 'fno-heatmap', name: 'F&O Heatmap', description: 'Visual F&O overview', icon: LayoutGrid, path: '/tools/fno-heatmap', badge: 'Heatmap', badgeColor: 'bg-indigo-500', status: 'active' }
    ]
  },
  {
    id: 'calculators',
    name: 'Calculators',
    description: 'Risk management & position sizing tools',
    icon: Calculator,
    color: 'from-teal-500 to-cyan-600',
    gradient: 'teal',
    tools: [
      { id: 'option-calc', name: 'Options Calculator', description: 'Greeks, premium, breakeven', icon: Calculator, path: '/tools/option-calculator', badge: 'Options', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'position-size', name: 'Position Sizer', description: 'Optimal position size', icon: Scale, path: '/tools/position-sizer', badge: 'Position', badgeColor: 'bg-blue-500', status: 'active' },
      { id: 'pnl-calc', name: 'P&L Calculator', description: 'Profit/Loss calculation', icon: Percent, path: '/tools/pnl', badge: 'P&L', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'margin-calc', name: 'Margin Calculator', description: 'F&O margin requirements', icon: Shield, path: '/tools/margin', badge: 'Margin', badgeColor: 'bg-orange-500', status: 'active' },
      { id: 'risk-reward', name: 'Risk-Reward', description: 'R:R ratio calculator', icon: Target, path: '/tools/risk-reward', badge: 'R:R', badgeColor: 'bg-red-500', status: 'active' },
      { id: 'tax-calc', name: 'Tax Calculator', description: 'Trading tax estimation', icon: Calculator, path: '/tools/tax-calculator', badge: 'Tax', badgeColor: 'bg-gray-500', status: 'active' },
      { id: 'ltp-calc', name: 'LTP Calculator', description: 'Option LTP estimation', icon: Calculator, path: '/tools/ltp-calculator', badge: 'LTP', badgeColor: 'bg-cyan-500', status: 'active' }
    ]
  },
  {
    id: 'utilities',
    name: 'Trading Utilities',
    description: 'Watchlist, journal, news & essential tools',
    icon: Star,
    color: 'from-amber-500 to-orange-600',
    gradient: 'amber',
    tools: [
      { id: 'watchlist', name: 'Watchlist', description: 'Custom stock watchlist', icon: Star, path: '/watchlist', badge: 'Watch', badgeColor: 'bg-yellow-500', status: 'active' },
      { id: 'journal', name: 'Trading Journal', description: 'Record & analyze trades', icon: BookOpen, path: '/journal', badge: 'Journal', badgeColor: 'bg-amber-500', status: 'active' },
      { id: 'alerts', name: 'Price Alerts', description: 'Price & condition alerts', icon: Bell, path: '/alerts', badge: 'Alerts', badgeColor: 'bg-red-500', status: 'active' },
      { id: 'calendar', name: 'Market Calendar', description: 'Events & earnings', icon: Calendar, path: '/calendar', badge: 'Events', badgeColor: 'bg-pink-500', status: 'active' },
      { id: 'earnings', name: 'Earnings Calendar', description: 'Company earnings dates', icon: Calendar, path: '/tools/earnings-calendar', badge: 'Earnings', badgeColor: 'bg-blue-500', status: 'active' },
      { id: 'news', name: 'News Dashboard', description: 'Market news & sentiment', icon: Newspaper, path: '/news', badge: 'News', badgeColor: 'bg-purple-500', status: 'active' },
      { id: 'fno-stocks', name: 'F&O Stocks', description: 'Sector-wise F&O analysis', icon: Layers, path: '/fno-stocks', badge: 'F&O', badgeColor: 'bg-indigo-500', status: 'active' },
      { id: 'paper-trading', name: 'Paper Trading', description: 'Practice with virtual money', icon: Activity, path: '/tools/paper-trading', badge: 'Practice', badgeColor: 'bg-teal-500', status: 'active' },
      { id: 'portfolio', name: 'Portfolio Analyzer', description: 'Portfolio performance', icon: Briefcase, path: '/tools/portfolio-analyzer', badge: 'Portfolio', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'charts', name: 'Advanced Charts', description: 'Full TradingView charts', icon: CandlestickChart, path: '/chart', badge: 'Charts', badgeColor: 'bg-violet-500', status: 'active' }
    ]
  },
  {
    id: 'special',
    name: 'Special Features',
    description: 'IPO, Crypto & additional market coverage',
    icon: Globe,
    color: 'from-pink-500 to-rose-600',
    gradient: 'pink',
    tools: [
      { id: 'ipo', name: 'IPO Dashboard', description: 'Upcoming & recent IPOs', icon: ArrowUpRight, path: '/ipo', badge: 'IPO', badgeColor: 'bg-green-500', status: 'active' },
      { id: 'crypto', name: 'Crypto Dashboard', description: 'Cryptocurrency tracking', icon: Bitcoin, path: '/crypto', badge: 'Crypto', badgeColor: 'bg-orange-500', status: 'active' },
      { id: 'courses', name: 'Trading Courses', description: 'Learn trading strategies', icon: BookOpen, path: '/courses', badge: 'Learn', badgeColor: 'bg-blue-500', status: 'active' }
    ]
  }
];

function ToolsHub() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  
  const allTools = toolCategories.flatMap(cat => 
    cat.tools.map(tool => ({ ...tool, category: cat.id, categoryName: cat.name, categoryColor: cat.color }))
  );
  
  const filteredTools = searchQuery
    ? allTools.filter(tool =>
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  // Tool icon colors based on category
  const getToolColors = (color) => {
    const colorMap = {
      'from-purple-500 to-indigo-600': { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
      'from-emerald-500 to-green-600': { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
      'from-violet-500 to-purple-600': { bg: 'bg-violet-500/20', text: 'text-violet-400', border: 'border-violet-500/30' },
      'from-orange-500 to-red-600': { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' },
      'from-teal-500 to-cyan-600': { bg: 'bg-teal-500/20', text: 'text-teal-400', border: 'border-teal-500/30' },
      'from-amber-500 to-orange-600': { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
      'from-pink-500 to-rose-600': { bg: 'bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
    };
    return colorMap[color] || { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' };
  };

  return (
    <PageLayout 
      title="Tools Hub" 
      subtitle="All trading tools in one place"
      showBackButton={false}
    >
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-4"
      >
        {/* Search Bar - Emergent Glass */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-purple-500/10 rounded-2xl blur-xl" />
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-violet-400" />
            <Input
              placeholder="Search tools... (e.g., 'option chain', 'swing', 'signals')"
              className="pl-12 h-14 text-base bg-white/[0.03] border-white/[0.08] 
                focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 
                rounded-2xl backdrop-blur-xl transition-all placeholder:text-zinc-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Search Results */}
        <AnimatePresence mode="wait">
          {filteredTools && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-2xl border border-white/[0.08] overflow-hidden backdrop-blur-xl"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}
            >
              <div className="p-4 border-b border-white/[0.08] bg-gradient-to-r from-violet-500/20 via-purple-500/15 to-fuchsia-500/20">
                <h3 className="font-semibold flex items-center gap-2 text-white">
                  <Search className="w-4 h-4 text-violet-400" />
                  Search Results 
                  <span className="bg-violet-500/30 text-violet-300 text-xs px-2 py-0.5 rounded-full">
                    {filteredTools.length}
                  </span>
                </h3>
              </div>
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="p-3"
              >
                {filteredTools.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredTools.map((tool, index) => {
                      const colors = getToolColors(tool.categoryColor);
                      return (
                        <motion.div 
                          key={tool.id}
                          variants={cardVariants}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => navigate(tool.path)}
                          className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] 
                            border border-white/[0.05] hover:border-white/[0.12]
                            cursor-pointer transition-all group"
                        >
                          <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center
                            group-hover:scale-105 transition-transform`}>
                            <tool.icon className={`w-5 h-5 ${colors.text}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-medium text-white truncate block">{tool.name}</span>
                            <span className="text-xs text-zinc-500">{tool.categoryName}</span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-8 text-zinc-400"
                  >
                    <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No tools found for "{searchQuery}"</p>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tools Grid - Emergent Layout with Staggered Animation */}
        {!searchQuery && (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {toolCategories.map((cat, catIndex) => {
              const colors = getToolColors(cat.color);
              return (
                <motion.div 
                  key={cat.id} 
                  variants={cardVariants}
                  className="relative rounded-2xl overflow-hidden"
                >
                  {/* Glass background with gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-white/[0.01] backdrop-blur-2xl" />
                  <div className="absolute inset-0 border border-white/[0.06] rounded-2xl" />
                  
                  {/* Ambient glow */}
                  <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${cat.color} opacity-10 blur-3xl`} />
                  
                  {/* Category Header - Enhanced with gradient */}
                  <div className={`relative px-4 py-3 bg-gradient-to-r ${cat.color}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center 
                        shadow-lg ring-1 ring-white/20">
                        <cat.icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-base font-bold text-white tracking-tight">{cat.name}</h2>
                        <p className="text-xs text-white/70">{cat.description}</p>
                      </div>
                      <div className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full font-semibold 
                        shadow-inner backdrop-blur-sm">
                        {cat.tools.length} tools
                      </div>
                    </div>
                  </div>
                  
                  {/* Tools List - Emergent Glass Items with Stagger */}
                  <motion.div 
                    variants={containerVariants}
                    className="relative p-2 space-y-1"
                  >
                    {cat.tools.map((tool, index) => (
                      <ToolCard 
                        key={tool.id}
                        tool={tool}
                        colors={colors}
                        catColor={cat.color}
                        navigate={navigate}
                        index={index}
                      />
                    ))}
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
        
        {/* Quick Stats Footer - Enhanced */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-6 py-6 text-sm"
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <Layers className="w-4 h-4 text-violet-400" />
            <span className="text-zinc-400">{allTools.length} Total Tools</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <LayoutGrid className="w-4 h-4 text-cyan-400" />
            <span className="text-zinc-400">{toolCategories.length} Categories</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span className="text-zinc-400">Real-time Data</span>
          </div>
        </motion.div>
      </motion.div>
    </PageLayout>
  );
}

export default ToolsHub;
