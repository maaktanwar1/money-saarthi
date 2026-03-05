// AI Agent — Self-Evolved Parameters + Strategy Performance
import { RotateCw } from 'lucide-react';
import { STRATEGY_INFO } from './constants';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../ui';
import { formatINR } from '../../lib/utils';

const EvolvedParamsCard = ({ params, performance }) => {
  if (!params) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <RotateCw className="w-4 h-4 text-cyan-400" />
          Self-Evolved Parameters
          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-[10px]">
            ADAPTIVE
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-900/40 rounded-lg p-2.5">
            <p className="text-[10px] text-zinc-600 mb-1">Confidence Threshold</p>
            <p className="text-lg font-bold text-purple-300 font-mono">
              {params.confidence_threshold?.toFixed(0)}%
            </p>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-2.5">
            <p className="text-[10px] text-zinc-600 mb-1">Vol Comfort</p>
            <p className="text-lg font-bold text-amber-300 capitalize">
              {params.volatility_comfort || 'medium'}
            </p>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-2.5">
            <p className="text-[10px] text-zinc-600 mb-1">Time Preference</p>
            <p className="text-lg font-bold text-blue-400 capitalize">
              {params.time_preference || 'any'}
            </p>
          </div>
          <div className="bg-slate-900/40 rounded-lg p-2.5">
            <p className="text-[10px] text-zinc-600 mb-1">Drawdown</p>
            <p className="text-lg font-bold text-red-400 font-mono">
              {formatINR(performance?.drawdown || 0)}
            </p>
          </div>
        </div>

        {/* Strategy Performance */}
        {performance?.strategy_stats && Object.keys(performance.strategy_stats).length > 0 && (
          <div className="mt-3">
            <span className="text-[10px] text-zinc-600 uppercase tracking-wider block mb-2">
              Strategy Performance
            </span>
            <div className="flex flex-col gap-1.5">
              {Object.entries(performance.strategy_stats).map(([strat, stats]) => {
                const wr = stats.trades > 0 ? (stats.wins / stats.trades * 100) : 0;
                const info = STRATEGY_INFO[strat] || { icon: '\uD83D\uDCCA', name: strat };
                return (
                  <div key={strat} className="flex items-center gap-3 text-xs">
                    <span className="w-5 text-center">{info.icon}</span>
                    <span className="text-zinc-400 flex-1">{info.name}</span>
                    <span className="text-zinc-600 font-mono">{stats.trades} trades</span>
                    <span className={`font-medium w-12 text-right font-mono ${wr >= 50 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {wr.toFixed(0)}% WR
                    </span>
                    <span className={`font-medium w-16 text-right font-mono ${stats.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatINR(stats.pnl)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EvolvedParamsCard;
