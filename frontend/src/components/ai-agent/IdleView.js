// AI Agent — Idle / Landing view with hero, how-it-works, strategies grid
import {
  Brain, Eye, Lightbulb, Zap, Sparkles, RotateCw,
  Rocket, Network
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button } from '../ui';
import { STRATEGY_INFO } from './constants';

const COLOR_HEX = {
  blue: '#3b82f6',
  purple: '#a855f7',
  amber: '#f59e0b',
  emerald: '#10b981',
  cyan: '#06b6d4',
  pink: '#ec4899',
  green: '#22c55e',
  red: '#ef4444',
  slate: '#64748b',
  gray: '#6b7280',
};

const IdleView = ({ onLaunch }) => {
  return (
    <div className="flex flex-col gap-6">
      {/* Hero */}
      <Card className="bg-gradient-to-br from-purple-900/30 via-[rgba(24,24,27,0.6)] to-pink-900/20 border-purple-500/20 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-[48px]" />
        <CardContent className="p-8 relative">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-[0_10px_25px_rgba(168,85,247,0.2)]">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <div className="text-center md:text-left flex-1">
              <h2 className="text-xl font-bold text-zinc-100 mb-2">
                Autonomous AI Trading Agent
              </h2>
              <p className="text-sm text-zinc-400 max-w-lg mb-4">
                A self-thinking, self-adjusting AI agent that autonomously analyzes markets,
                selects strategies, executes trades, and learns from outcomes. Powered by Claude AI.
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  '\uD83E\uDDE0 Claude AI Brain', '\uD83D\uDCCA Multi-Strategy', '\uD83D\uDD04 Self-Adapting',
                  '\uD83D\uDEE1\uFE0F Risk Management', '\u26A1 Real-Time', '\uD83D\uDCC8 Performance Tracking'
                ].map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-full bg-white/[0.04] text-zinc-400 border border-white/[0.08]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <Button
                onClick={onLaunch}
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white border-0 shadow-[0_10px_25px_rgba(168,85,247,0.2)] hover:from-purple-500 hover:to-pink-500"
              >
                <Rocket className="w-4 h-4 mr-2" /> Launch AI Agent
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* How It Works */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { icon: Eye, title: 'OBSERVE', desc: 'Scans spot, VIX, OI, technicals', color: 'blue' },
          { icon: Brain, title: 'THINK', desc: 'Claude AI reasons through scenarios', color: 'purple' },
          { icon: Lightbulb, title: 'DECIDE', desc: 'Picks optimal strategy & params', color: 'amber' },
          { icon: Zap, title: 'ACT', desc: 'Places/adjusts/exits trades', color: 'emerald' },
          { icon: Sparkles, title: 'REFLECT', desc: 'Analyzes outcomes & learns', color: 'cyan' },
          { icon: RotateCw, title: 'ADAPT', desc: 'Self-modifies for better results', color: 'pink' },
        ].map((step, i) => {
          const hex = COLOR_HEX[step.color];
          return (
            <Card
              key={i}
              className="bg-[rgba(24,24,27,0.4)] border-white/[0.05] transition-all duration-200 hover:border-white/[0.1]"
            >
              <CardContent className="p-4 text-center">
                <div
                  className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
                  style={{ backgroundColor: `${hex}1a` }}
                >
                  <step.icon style={{ width: 20, height: 20, color: hex }} />
                </div>
                <span className="text-xs font-bold text-zinc-100 block mb-1">
                  {step.title}
                </span>
                <span className="text-[10px] text-zinc-600">
                  {step.desc}
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Available Strategies */}
      <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08]">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Network className="w-4 h-4 text-purple-300" />
            Available Strategies (Agent picks autonomously)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(STRATEGY_INFO).filter(([k]) => k !== 'no_trade').map(([key, info]) => {
              const hex = COLOR_HEX[info.color] || COLOR_HEX.gray;
              return (
                <div
                  key={key}
                  className="p-3 rounded-lg border transition-all duration-200"
                  style={{
                    backgroundColor: `${hex}0d`,
                    borderColor: `${hex}1a`,
                  }}
                >
                  <span className="text-lg mr-2">{info.icon}</span>
                  <span className="text-xs font-medium text-zinc-100">
                    {info.name}
                  </span>
                  <p className="text-[10px] text-zinc-600 mt-1">
                    {info.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IdleView;
