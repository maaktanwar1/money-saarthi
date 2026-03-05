// AI Agent — Active Positions panel
import { STRATEGY_INFO } from './constants';
import { Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui';
import { formatINR } from '../../lib/utils';

const PositionsPanel = ({ positions }) => {
  return (
    <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <Activity size={16} className="text-emerald-400" />
          Active Positions ({positions.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {positions.length === 0 ? (
          <p className="text-xs text-zinc-600 py-4 text-center">
            No active positions
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {positions.map((pos, i) => {
              const stratInfo = STRATEGY_INFO[pos.strategy] || STRATEGY_INFO.no_trade;
              const pnl = pos.current_pnl || 0;
              return (
                <div key={pos.id || i} className="bg-[#09090b]/40 rounded-lg p-3 border border-white/[0.05]">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span>{stratInfo.icon}</span>
                      <span className="text-xs font-medium text-zinc-100">
                        {stratInfo.name}
                      </span>
                      <span className="text-[10px] text-zinc-600">
                        {pos.id}
                      </span>
                    </div>
                    <span className={`text-sm font-bold font-mono ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
                    </span>
                  </div>

                  {/* Legs */}
                  <div className="flex flex-wrap gap-1.5">
                    {(pos.legs || []).map((leg, j) => {
                      const isSell = leg.type?.includes('SELL');
                      return (
                        <span
                          key={j}
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                            isSell
                              ? 'bg-red-500/10 text-red-400'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}
                        >
                          {leg.type} {leg.strike} @ ₹{leg.premium?.toFixed(1)}
                        </span>
                      );
                    })}
                  </div>

                  {/* Progress bar */}
                  <div className="mt-2 flex items-center gap-2 text-[10px] text-zinc-600 font-mono">
                    <span>SL: {formatINR(pos.stoploss_pnl || 0)}</span>
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/[0.08]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${pnl >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                        style={{ width: `${Math.min(100, Math.abs(pnl / (pos.target_pnl || 1)) * 100)}%` }}
                      />
                    </div>
                    <span>Target: {formatINR(pos.target_pnl || 0)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PositionsPanel;
