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
  Waves, Gauge, Users, BookOpen, Star, ScanLine, Building2
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001';

// TradeFinder-Style Tool Categories
const toolCategories = [
  {
    id: 'option-apex',
    name: 'Option Apex',
    description: 'Track big player positions in options market',
    icon: Activity,
    color: 'from-purple-500 to-indigo-600',
    tools: [
      {
        id: 'option-chain',
        name: 'Option Chain',
        description: 'Full chain with Greeks, OI, volume analysis',
        icon: Layers,
        path: '/options/chain',
        badge: 'Core',
        badgeColor: 'bg-purple-500'
      },
      {
        id: 'options-flow',
        name: 'Options Flow',
        description: 'Track unusual options activity & large premium flows',
        icon: Zap,
        path: '/tools/options-flow',
        badge: 'Flow',
        badgeColor: 'bg-orange-500'
      },
      {
        id: 'oi-analytics',
        name: 'OI Analytics',
        description: 'Open Interest buildup/unwinding analysis',
        icon: BarChart2,
        path: '/options/oi-analytics',
        badge: 'OI',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'gex',
        name: 'Gamma Exposure',
        description: 'Market maker positioning & key levels',
        icon: Activity,
        path: '/tools/gex',
        badge: 'Greeks',
        badgeColor: 'bg-yellow-500'
      }
    ]
  },
  {
    id: 'option-clock',
    name: 'Option Clock',
    description: 'Time-based institutional positioning',
    icon: Clock,
    color: 'from-blue-500 to-cyan-600',
    tools: [
      {
        id: 'oi-chart',
        name: 'OI Build-up',
        description: 'Track how OI builds up candle by candle',
        icon: BarChart2,
        path: '/tools/option-oi-chart',
        badge: 'Core',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'premium-pulse',
        name: 'Premium Pulse',
        description: 'Premium movement analysis across strikes',
        icon: Gauge,
        path: '/tools/premium-pulse',
        badge: 'Premium',
        badgeColor: 'bg-green-500'
      },
      {
        id: 'expiry-dashboard',
        name: 'Expiry Dashboard',
        description: 'Max Pain, PCR, expected range for expiry',
        icon: Calendar,
        path: '/tools/expiry-dashboard',
        badge: 'Expiry',
        badgeColor: 'bg-red-500'
      },
      {
        id: 'iv-skew',
        name: 'IV Skew',
        description: 'Put-Call IV skew across strikes',
        icon: Waves,
        path: '/tools/iv-skew',
        badge: 'IV',
        badgeColor: 'bg-purple-500'
      }
    ]
  },
  {
    id: 'swing-spectrum',
    name: 'Swing Spectrum',
    description: 'Find breakout & reversal stocks',
    icon: TrendingUp,
    color: 'from-emerald-500 to-green-600',
    tools: [
      {
        id: 'swing-scanner',
        name: 'Swing Scanner',
        description: 'Stocks breaking out with momentum',
        icon: Waves,
        path: '/scanners/swing-spectrum',
        badge: 'Core',
        badgeColor: 'bg-emerald-500'
      },
      {
        id: 'pattern-scanner',
        name: 'Pattern Scanner',
        description: 'Double Top, Double Bottom, Engulfing & more',
        icon: Eye,
        path: '/tools/pattern-scanner',
        badge: 'Technical',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'ohlc-scanner',
        name: 'OHLC Scanner',
        description: 'Open=High, Open=Low patterns',
        icon: ScanLine,
        path: '/tools/ohlc-scanner',
        badge: 'OHLC',
        badgeColor: 'bg-orange-500'
      },
      {
        id: 'signal-forge',
        name: 'Trade Signals',
        description: 'Multi-timeframe buy/sell signals',
        icon: Target,
        path: '/tools/signal-forge',
        badge: 'Signals',
        badgeColor: 'bg-purple-500'
      }
    ]
  },
  {
    id: 'market-pulse',
    name: 'Market Pulse',
    description: 'Hot stocks in live market',
    icon: Zap,
    color: 'from-orange-500 to-red-600',
    tools: [
      {
        id: 'market-pulse',
        name: 'Market Pulse',
        description: 'Stocks with big player activity',
        icon: Activity,
        path: '/scanners/market-pulse',
        badge: 'Core',
        badgeColor: 'bg-orange-500'
      },
      {
        id: 'day-gainers',
        name: 'Day Gainers',
        description: 'Top gaining stocks today',
        icon: TrendingUp,
        path: '/scanners/gainers',
        badge: 'Gainers',
        badgeColor: 'bg-green-500'
      },
      {
        id: 'volume-spike',
        name: 'Volume Spike',
        description: 'Unusual volume activity',
        icon: Zap,
        path: '/scanners/high-volume',
        badge: 'Volume',
        badgeColor: 'bg-yellow-500'
      },
      {
        id: 'momentum-matrix',
        name: 'Momentum Matrix',
        description: 'Multi-factor momentum ranking',
        icon: BarChart2,
        path: '/tools/momentum-matrix',
        badge: 'Momentum',
        badgeColor: 'bg-indigo-500'
      }
    ]
  },
  {
    id: 'sector-scope',
    name: 'Sector Scope',
    description: 'Sector momentum & rotation',
    icon: PieChart,
    color: 'from-pink-500 to-rose-600',
    tools: [
      {
        id: 'sector-insights',
        name: 'Sector Insights',
        description: 'Sector performance & top stocks',
        icon: PieChart,
        path: '/tools/sector-insights',
        badge: 'Core',
        badgeColor: 'bg-pink-500'
      },
      {
        id: 'sector-rotation',
        name: 'Sector Rotation',
        description: 'Money flow between sectors',
        icon: Activity,
        path: '/scanners/sector-rotation',
        badge: 'Rotation',
        badgeColor: 'bg-purple-500'
      },
      {
        id: 'index-movers',
        name: 'Index Movers',
        description: 'Which stocks move Nifty/BankNifty',
        icon: Building2,
        path: '/tools/index-contribution',
        badge: 'Index',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'fno-by-sector',
        name: 'F&O by Sector',
        description: 'Sector-wise F&O stock analysis',
        icon: Layers,
        path: '/fno-stocks',
        badge: 'F&O',
        badgeColor: 'bg-orange-500'
      }
    ]
  },
  {
    id: 'insider-strategy',
    name: 'Insider Strategy',
    description: 'AI & backtested strategies',
    icon: Brain,
    color: 'from-violet-500 to-purple-600',
    tools: [
      {
        id: 'ai-screener',
        name: 'AI Screener',
        description: 'Natural language stock screening',
        icon: Brain,
        path: '/tools/ai-screener',
        badge: 'AI',
        badgeColor: 'bg-violet-500'
      },
      {
        id: 'backtesting',
        name: 'Backtest Engine',
        description: 'Test strategies on historical data',
        icon: Activity,
        path: '/tools/backtesting',
        badge: 'Backtest',
        badgeColor: 'bg-indigo-500'
      },
      {
        id: 'strategy-builder',
        name: 'Strategy Builder',
        description: 'Build custom option strategies',
        icon: Calculator,
        path: '/tools/strategy-builder',
        badge: 'Builder',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'strategies',
        name: 'Strategy Library',
        description: 'Pre-built trading strategies',
        icon: Target,
        path: '/strategies',
        badge: 'Library',
        badgeColor: 'bg-green-500'
      }
    ]
  },
  {
    id: 'calculators',
    name: 'Calculators',
    description: 'Risk & position management',
    icon: Calculator,
    color: 'from-teal-500 to-cyan-600',
    tools: [
      {
        id: 'option-calc',
        name: 'Options Calculator',
        description: 'Greeks, premium, breakeven calc',
        icon: Calculator,
        path: '/tools/option-calculator',
        badge: 'Options',
        badgeColor: 'bg-purple-500'
      },
      {
        id: 'position-size',
        name: 'Position Sizer',
        description: 'Calculate optimal position size',
        icon: Scale,
        path: '/tools/position-calculator',
        badge: 'Position',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'pnl-calc',
        name: 'P&L Calculator',
        description: 'Profit/Loss calculation',
        icon: Calculator,
        path: '/tools/pnl-calculator',
        badge: 'P&L',
        badgeColor: 'bg-green-500'
      },
      {
        id: 'payoff',
        name: 'Payoff Analyzer',
        description: 'Strategy payoff visualization',
        icon: LineChart,
        path: '/options/payoff',
        badge: 'Payoff',
        badgeColor: 'bg-orange-500'
      },
      {
        id: 'risk-reward',
        name: 'Risk-Reward',
        description: 'R:R ratio calculator',
        icon: Scale,
        path: '/tools/risk-reward',
        badge: 'R:R',
        badgeColor: 'bg-red-500'
      }
    ]
  },
  {
    id: 'utilities',
    name: 'Utilities',
    description: 'Trading essentials',
    icon: Star,
    color: 'from-amber-500 to-orange-600',
    tools: [
      {
        id: 'journal',
        name: 'Trading Journal',
        description: 'Record & analyze your trades',
        icon: BookOpen,
        path: '/trading-journal',
        badge: 'Journal',
        badgeColor: 'bg-amber-500'
      },
      {
        id: 'fii-dii',
        name: 'FII-DII Data',
        description: 'Institutional activity tracking',
        icon: Users,
        path: '/fii-dii',
        badge: 'FII/DII',
        badgeColor: 'bg-blue-500'
      },
      {
        id: 'watchlist',
        name: 'Watchlist',
        description: 'Custom stock watchlist',
        icon: Star,
        path: '/watchlist',
        badge: 'Watch',
        badgeColor: 'bg-yellow-500'
      },
      {
        id: 'paper-trading',
        name: 'Paper Trading',
        description: 'Practice with virtual money',
        icon: Activity,
        path: '/tools/paper-trading',
        badge: 'Practice',
        badgeColor: 'bg-teal-500'
      },
      {
        id: 'calendar',
        name: 'Market Calendar',
        description: 'Events & earnings calendar',
        icon: Calendar,
        path: '/market-calendar',
        badge: 'Events',
        badgeColor: 'bg-pink-500'
      }
    ]
  }
];

function ToolsHub() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  
  const allTools = toolCategories.flatMap(cat => 
    cat.tools.map(tool => ({ ...tool, category: cat.id, categoryName: cat.name }))
  );
  
  const filteredTools = searchQuery
    ? allTools.filter(tool =>
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  const displayCategories = activeCategory === 'all' 
    ? toolCategories 
    : toolCategories.filter(cat => cat.id === activeCategory);

  return (
    <PageLayout 
      title="Tools Hub" 
      subtitle="Find best trades in live market"
      showBackButton={false}
    >
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search tools... (e.g., 'option chain', 'swing', 'backtest')"
            className="pl-10 h-12 text-lg"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Category Tabs */}
        {!searchQuery && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant={activeCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveCategory('all')}
            >
              All Tools
            </Button>
            {toolCategories.map(cat => (
              <Button
                key={cat.id}
                variant={activeCategory === cat.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveCategory(cat.id)}
                className="gap-2"
              >
                <cat.icon className="w-4 h-4" />
                {cat.name}
              </Button>
            ))}
          </div>
        )}

        {/* Search Results */}
        {filteredTools && (
          <Card>
            <CardHeader>
              <CardTitle>Search Results ({filteredTools.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTools.map(tool => (
                  <Card 
                    key={tool.id}
                    className="cursor-pointer hover:shadow-lg transition-all hover:border-primary"
                    onClick={() => navigate(tool.path)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <tool.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{tool.name}</h4>
                            <Badge variant="secondary" className={`${tool.badgeColor} text-white text-[10px]`}>
                              {tool.badge}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{tool.description}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{tool.categoryName}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Categories */}
        {!searchQuery && displayCategories.map(category => (
          <Card key={category.id} className="overflow-hidden">
            <CardHeader className={`bg-gradient-to-r ${category.color} text-white`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/20">
                  <category.icon className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-white">{category.name}</CardTitle>
                  <CardDescription className="text-white/80">{category.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {category.tools.map(tool => (
                  <Card 
                    key={tool.id}
                    className="cursor-pointer hover:shadow-lg transition-all hover:border-primary group"
                    onClick={() => navigate(tool.path)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <tool.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-sm truncate">{tool.name}</h4>
                            <Badge variant="secondary" className={`${tool.badgeColor} text-white text-[10px] flex-shrink-0`}>
                              {tool.badge}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">{tool.description}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageLayout>
  );
}

export default ToolsHub;
