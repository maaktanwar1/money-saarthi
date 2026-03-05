/**
 * Strategy Showcase - Interactive strategy comparison cards
 * Shows payoff diagrams, metrics, and strategy explanations
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { Shield, Brain, TrendingUp, Zap, ChevronDown } from 'lucide-react';
import { Card, CardContent, Badge } from '../ui';
import { CHART_COLORS } from '../../lib/chartTheme';

const COLOR_MAP = {
  success: { stroke: '#22c55e', bg: 'bg-emerald-500/20' },
  secondary: { stroke: '#a855f7', bg: 'bg-purple-500/20' },
  info: { stroke: '#3b82f6', bg: 'bg-blue-500/20' },
  primary: { stroke: '#6366f1', bg: 'bg-indigo-500/20' },
};

const STRATEGIES = [
  {
    id: 'iron_condor',
    name: 'Iron Condor',
    icon: Shield,
    color: 'success',
    risk: 'Low-Medium',
    expectedReturn: '2-4% weekly',
    capitalRequired: '\u20B91.5-2L margin',
    bestFor: 'Range-bound, Low IV',
    description: 'Sell OTM options on both sides with protective wings. Max loss is capped at wing width. Best for sideways markets with low implied volatility.',
    payoffPoints: [
      { x: -300, y: -80 }, { x: -200, y: -80 }, { x: -150, y: -30 },
      { x: -100, y: 40 }, { x: 0, y: 40 }, { x: 100, y: 40 },
      { x: 150, y: -30 }, { x: 200, y: -80 }, { x: 300, y: -80 }
    ]
  },
  {
    id: 'iron_butterfly',
    name: 'Iron Butterfly',
    icon: Zap,
    color: 'secondary',
    risk: 'Medium',
    expectedReturn: '3-6% weekly',
    capitalRequired: '\u20B91.5-2L margin',
    bestFor: 'Low volatility, Pinning',
    description: 'Sell ATM straddle + buy OTM wings for protection. Maximum profit when underlying stays at the strike. Higher premium collected than Iron Condor.',
    payoffPoints: [
      { x: -300, y: -60 }, { x: -200, y: -60 }, { x: -100, y: 10 },
      { x: 0, y: 80 }, { x: 100, y: 10 },
      { x: 200, y: -60 }, { x: 300, y: -60 }
    ]
  },
  {
    id: 'short_strangle',
    name: 'Short Strangle',
    icon: Brain,
    color: 'info',
    risk: 'Medium-High',
    expectedReturn: '2-5% weekly',
    capitalRequired: '\u20B92-3L margin',
    bestFor: 'Range-bound, High IV',
    description: 'Sell OTM Call and OTM Put without protection. Higher premium than condor but unlimited risk. Best with AI-powered adjustments for risk management.',
    payoffPoints: [
      { x: -300, y: -100 }, { x: -200, y: -40 }, { x: -100, y: 30 },
      { x: 0, y: 50 }, { x: 100, y: 30 },
      { x: 200, y: -40 }, { x: 300, y: -100 }
    ]
  },
  {
    id: 'vwap_momentum',
    name: 'VWAP Momentum',
    icon: TrendingUp,
    color: 'primary',
    risk: 'Medium',
    expectedReturn: '1-3% daily',
    capitalRequired: '\u20B950K-1L',
    bestFor: 'Trending, High volume',
    description: 'Buy stocks showing strong momentum above VWAP or short below VWAP. Uses trailing stops and position sizing for risk management. Best for intraday trending days.',
    payoffPoints: [
      { x: -300, y: -60 }, { x: -200, y: -40 }, { x: -100, y: -20 },
      { x: 0, y: 0 }, { x: 100, y: 30 },
      { x: 200, y: 60 }, { x: 300, y: 90 }
    ]
  },
];

const StrategyCard = ({ strategy, isSelected, onClick }) => {
  const [showDetail, setShowDetail] = useState(false);
  const Icon = strategy.icon;
  const colors = COLOR_MAP[strategy.color] || COLOR_MAP.primary;
  const strokeColor = colors.stroke;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={`cursor-pointer transition-all duration-300 h-full ${
          isSelected
            ? 'outline outline-2 outline-indigo-500 shadow-[0_4px_20px_rgba(99,102,241,0.1)]'
            : 'hover:outline hover:outline-1 hover:outline-indigo-500/30'
        }`}
        onClick={() => onClick(strategy.id)}
      >
        <CardContent className="p-2.5">
          {/* Header */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors.bg}`}>
              <Icon style={{ width: 20, height: 20, color: strokeColor }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#fafafa] truncate">{strategy.name}</p>
              <Badge variant="outline" className="mt-0.5 text-[0.625rem]">{strategy.risk}</Badge>
            </div>
          </div>

          {/* Mini Payoff Diagram */}
          <div className="h-20 mb-1.5 -mx-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={strategy.payoffPoints} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
                <Area
                  type="monotone"
                  dataKey="y"
                  stroke={strokeColor}
                  fill={strokeColor}
                  fillOpacity={0.1}
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Metrics */}
          <div className="flex flex-col gap-[3px]">
            <div className="flex justify-between">
              <span className="text-xs text-[#a1a1aa]">Return</span>
              <span className="text-xs font-medium text-emerald-500">
                {strategy.expectedReturn}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-[#a1a1aa]">Capital</span>
              <span className="text-xs font-medium text-[#fafafa]">{strategy.capitalRequired}</span>
            </div>
          </div>

          {/* Best For Tag */}
          <div className="mt-1.5 flex justify-center">
            <Badge variant="secondary" className="w-full justify-center text-[0.625rem]">
              {strategy.bestFor}
            </Badge>
          </div>

          {/* Learn More Toggle */}
          <button
            onClick={(e) => { e.stopPropagation(); setShowDetail(!showDetail); }}
            className="flex items-center gap-0.5 justify-center w-full mt-1.5 py-0.5 rounded text-[#a1a1aa] text-xs transition-colors duration-200 hover:text-[#fafafa] focus:outline-none"
          >
            Learn More
            <ChevronDown
              style={{
                width: 12,
                height: 12,
                transition: 'transform 0.2s',
                transform: showDetail ? 'rotate(180deg)' : 'none',
              }}
            />
          </button>

          <AnimatePresence>
            {showDetail && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <p className="mt-1 text-xs text-[#a1a1aa] block">
                  {strategy.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const StrategyShowcase = ({ onSelectStrategy, className }) => {
  const [selected, setSelected] = useState(null);

  const handleSelect = (id) => {
    setSelected(id);
    onSelectStrategy?.(id);
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#fafafa] flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-500" />
            Strategy Comparison
          </h3>
          <p className="mt-0.5 text-xs text-[#a1a1aa]">
            Compare strategies and their risk-return profiles
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STRATEGIES.map(strategy => (
          <StrategyCard
            key={strategy.id}
            strategy={strategy}
            isSelected={selected === strategy.id}
            onClick={handleSelect}
          />
        ))}
      </div>
    </div>
  );
};

export default React.memo(StrategyShowcase);
