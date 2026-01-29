import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import {
  Brain, TrendingUp, LineChart, Calculator, Activity,
  BarChart2, Target, PieChart, Scale, Calendar, 
  Zap, Search, ChevronRight, Clock, Eye, Layers,
  Waves, Gauge, Users, BookOpen, Star, ScanLine, Building2,
  ArrowUpRight, ArrowDownRight, DollarSign, Shield, Percent,
  LayoutGrid, List, Filter, Newspaper, Bitcoin, Bell, Briefcase,
  TrendingDown, BarChart, CandlestickChart, Compass, Timer, Globe
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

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
  const [selectedCategory, setSelectedCategory] = useState(null); // null = All Tools
  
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

  // Get tools to display
  const displayTools = selectedCategory ? selectedCategory.tools : allTools;

  return (
    <PageLayout 
      title="Tools Hub" 
      subtitle="All trading tools in one place"
      showBackButton={false}
    >
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <Input
            placeholder="Search tools... (e.g., 'option chain', 'swing', 'signals')"
            className="pl-10 h-12 text-base bg-white/5 border-white/10 focus:border-purple-500/50 rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Search Results */}
        {filteredTools && (
          <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
            <div className="p-4 border-b border-white/10 bg-gradient-to-r from-purple-500/20 to-blue-500/20">
              <h3 className="font-semibold flex items-center gap-2">
                <Search className="w-4 h-4 text-purple-400" />
                Search Results ({filteredTools.length})
              </h3>
            </div>
            <div className="p-3">
              {filteredTools.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {filteredTools.map((tool) => {
                    const colors = getToolColors(tool.categoryColor);
                    return (
                      <div 
                        key={tool.id}
                        onClick={() => navigate(tool.path)}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 
                          cursor-pointer transition-all active:scale-[0.98]"
                      >
                        <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}>
                          <tool.icon className={`w-5 h-5 ${colors.text}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-white truncate block">{tool.name}</span>
                          <span className="text-xs text-gray-400">{tool.categoryName}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No tools found for "{searchQuery}"</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tree/Leader Style Layout */}
        {!searchQuery && (
          <div className="flex gap-0 rounded-2xl border border-white/10 overflow-hidden min-h-[500px]"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
            
            {/* Left Side - Category Menu */}
            <div className="w-[140px] flex-shrink-0 border-r border-white/10 bg-black/20">
              {/* All Tools Option */}
              <div className="relative">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`w-full p-3 flex flex-col items-center gap-2 transition-all relative
                    ${selectedCategory === null 
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' 
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                    ${selectedCategory === null ? 'bg-white/20' : 'bg-purple-500/20'}`}>
                    <LayoutGrid className={`w-5 h-5 ${selectedCategory === null ? 'text-white' : 'text-purple-400'}`} />
                  </div>
                  <span className="text-[10px] font-medium text-center leading-tight">
                    All Tools
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold
                    ${selectedCategory === null ? 'bg-white/20 text-white' : 'bg-white/10 text-gray-400'}`}>
                    {allTools.length}
                  </span>
                </button>
                {selectedCategory === null && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-0.5 bg-gradient-to-r from-white/50 to-white/20" />
                )}
              </div>

              {/* Category Buttons */}
              {toolCategories.map((cat, index) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory?.id === cat.id;
                const colors = getToolColors(cat.color);
                
                return (
                  <div key={cat.id} className="relative">
                    <button
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full p-3 flex flex-col items-center gap-2 transition-all relative
                        ${isSelected 
                          ? `bg-gradient-to-r ${cat.color} text-white` 
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                        ${isSelected ? 'bg-white/20' : colors.bg}`}>
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : colors.text}`} />
                      </div>
                      <span className="text-[10px] font-medium text-center leading-tight">
                        {cat.name.split(' ')[0]}
                      </span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold
                        ${isSelected ? 'bg-white/20 text-white' : 'bg-white/10 text-gray-400'}`}>
                        {cat.tools.length}
                      </span>
                    </button>
                    {isSelected && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-0.5 bg-gradient-to-r from-white/50 to-white/20" />
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Right Side - Tools Grid */}
            <div className="flex-1 p-4 overflow-y-auto">
              {/* Category Header */}
              <div className={`mb-4 p-4 rounded-xl bg-gradient-to-r ${selectedCategory ? selectedCategory.color : 'from-purple-500 to-blue-500'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                    {selectedCategory ? (
                      <selectedCategory.icon className="w-6 h-6 text-white" />
                    ) : (
                      <LayoutGrid className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {selectedCategory ? selectedCategory.name : 'All Tools'}
                    </h2>
                    <p className="text-white/70 text-xs">
                      {selectedCategory ? selectedCategory.description : 'Browse all trading tools'}
                    </p>
                  </div>
                  <div className="ml-auto">
                    <span className="bg-white/20 text-white text-sm px-3 py-1 rounded-lg font-medium">
                      {displayTools.length} tools
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Tools Grid with Leader Lines */}
              <div className="relative">
                {/* Vertical Leader Line */}
                <div className="absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-white/20 via-white/10 to-transparent" />
                
                <div className="space-y-2">
                  {displayTools.map((tool, index) => {
                    const toolColor = selectedCategory ? selectedCategory.color : tool.categoryColor;
                    const colors = getToolColors(toolColor);
                    return (
                      <div key={tool.id} className="relative flex items-center">
                        {/* Horizontal Leader Line */}
                        <div className="absolute left-5 w-4 h-px bg-white/20" />
                        
                        {/* Tool Card */}
                        <div 
                          onClick={() => navigate(tool.path)}
                          className={`ml-10 flex-1 flex items-center gap-3 p-3 rounded-xl border 
                            ${colors.border} bg-white/5 hover:bg-white/10 
                            cursor-pointer transition-all hover:translate-x-1 active:scale-[0.99]`}
                        >
                          {/* Tool Icon */}
                          <div className={`w-11 h-11 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                            <tool.icon className={`w-5 h-5 ${colors.text}`} />
                          </div>
                          
                          {/* Tool Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-sm text-white">{tool.name}</span>
                              <span className={`${tool.badgeColor} text-white text-[9px] px-1.5 py-0.5 rounded font-semibold`}>
                                {tool.badge}
                              </span>
                              {!selectedCategory && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-gray-400">
                                  {tool.categoryName}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 truncate">{tool.description}</p>
                          </div>
                          
                          {/* Arrow */}
                          <ChevronRight className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Quick Stats Footer */}
        <div className="flex flex-wrap items-center justify-center gap-6 py-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>{allTools.length} Total Tools</span>
          </div>
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-blue-400" />
            <span>{toolCategories.length} Categories</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-green-400" />
            <span>Real-time Data</span>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

export default ToolsHub;
