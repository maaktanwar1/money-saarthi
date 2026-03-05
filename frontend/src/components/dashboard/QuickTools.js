// Dashboard — Quick Tools Navigation Grid
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ScanSearch, LineChart, Brain, Zap, Activity, BarChart3,
  ChevronRight, Target
} from 'lucide-react';
import { Card, Badge } from '../ui';

const QUICK_TOOLS = [
  {
    id: 'scanners',
    title: 'Stock Scanners',
    description: '15+ pre-built scanners for gainers, breakouts, momentum',
    icon: ScanSearch,
    path: '/scanners',
    color: 'success',
  },
  {
    id: 'options',
    title: 'Options Lab',
    description: 'Chain analysis, Greeks, OI analytics, payoff charts',
    icon: LineChart,
    path: '/options',
    color: 'info',
    badge: 'Pro',
  },
  {
    id: 'advisor',
    title: 'AI Agent',
    description: 'Autonomous AI trading agent with OODA cycle',
    icon: Brain,
    path: '/ai-agent',
    color: 'secondary',
    badge: 'AI',
  },
  {
    id: 'signals',
    title: 'Trade Signals',
    description: 'AI-generated buy/sell signals with confidence scores',
    icon: Zap,
    path: '/signals',
    color: 'warning',
  },
  {
    id: 'market',
    title: 'Market Pulse',
    description: 'FII/DII flows, sector performance, market breadth',
    icon: Activity,
    path: '/market',
    color: 'primary',
  },
  {
    id: 'backtest',
    title: 'Backtesting',
    description: 'Test your strategies against historical data',
    icon: BarChart3,
    path: '/backtest',
    color: 'error',
  },
];

// Color mapping for tool icons — bg + text tailwind classes
const TOOL_COLOR_MAP = {
  success: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', hex: '#22c55e' },
  info:    { bg: 'bg-sky-500/15',     text: 'text-sky-400',     hex: '#38bdf8' },
  secondary: { bg: 'bg-violet-500/15', text: 'text-violet-400', hex: '#a78bfa' },
  warning: { bg: 'bg-amber-500/15',   text: 'text-amber-400',   hex: '#f59e0b' },
  primary: { bg: 'bg-indigo-500/15',  text: 'text-indigo-400',  hex: '#6366f1' },
  error:   { bg: 'bg-red-500/15',     text: 'text-red-400',     hex: '#ef4444' },
};

const QuickTools = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {QUICK_TOOLS.map((tool, i) => {
        const colorSet = TOOL_COLOR_MAP[tool.color] || TOOL_COLOR_MAP.primary;

        return (
          <motion.div
            key={tool.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
          >
            <Link to={tool.path} className="block no-underline">
              <Card className="group p-5 h-full transition-all duration-300 hover:border-indigo-500/30 hover:shadow-[0_8px_24px_rgba(99,102,241,0.05)]">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorSet.bg}`}
                  >
                    <tool.icon className={`w-6 h-6 ${colorSet.text}`} />
                  </div>
                  {tool.badge && (
                    <Badge variant={tool.badge === 'AI' ? 'default' : 'warning'}>
                      {tool.badge}
                    </Badge>
                  )}
                </div>

                <p className="text-lg font-semibold mb-1 transition-colors duration-200 text-[#fafafa] group-hover:text-indigo-400">
                  {tool.title}
                </p>
                <p className="text-sm text-[#a1a1aa] mb-3">
                  {tool.description}
                </p>

                {tool.accuracy && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1">
                      <Target className="w-3 h-3 text-indigo-400" />
                      <span className="font-semibold text-indigo-400 font-mono">
                        {tool.accuracy}%
                      </span>
                      <span className="text-[#a1a1aa]">accuracy</span>
                    </span>
                    <span className="text-[#a1a1aa] font-mono">
                      {tool.trades?.toLocaleString()} trades
                    </span>
                  </div>
                )}

                <div className="flex items-center text-sm text-indigo-400 mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <span className="text-sm">Open Tool</span>
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </Card>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
};

export default QuickTools;
