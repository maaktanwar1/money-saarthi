// AI Agent — Latest Decision card
import {
  Brain, Shield, Target, XCircle, ChevronRight
} from 'lucide-react';
import { Card, CardContent } from '../ui';
import { STRATEGY_INFO, REGIME_COLORS, COLOR_MAP } from './constants';

const ACTION_COLORS = {
  ENTER: '#10b981',
  EXIT: '#ef4444',
  ADJUST: '#f59e0b',
  WAIT: '#64748b',
};
const DEFAULT_ACTION_COLOR = '#3b82f6';

const ACTION_GRADIENTS = {
  ENTER: 'linear-gradient(to right, #10b981, #22c55e)',
  EXIT: 'linear-gradient(to right, #ef4444, #f97316)',
  ADJUST: 'linear-gradient(to right, #f59e0b, #eab308)',
};
const DEFAULT_GRADIENT = 'linear-gradient(to right, #475569, #64748b)';

const LatestDecision = ({ decision, snapshot }) => {
  if (!decision) {
    return (
      <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08]">
        <CardContent className="p-6 text-center">
          <div className="flex justify-center mb-2">
            <Brain size={32} className="text-zinc-500/40" />
          </div>
          <p className="text-zinc-400/60 text-sm">
            Waiting for first decision...
          </p>
          <p className="text-zinc-500/40 text-xs mt-1">
            The agent is analyzing market conditions
          </p>
        </CardContent>
      </Card>
    );
  }

  const stratInfo = STRATEGY_INFO[decision.strategy] || STRATEGY_INFO.no_trade;
  const stratColor = COLOR_MAP[stratInfo.color] || '#9ca3af';
  const regimeColor = REGIME_COLORS[decision.market_regime] || '#94a3b8';
  const actionColor = ACTION_COLORS[decision.action] || DEFAULT_ACTION_COLOR;

  return (
    <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08] overflow-hidden">
      {/* Top accent bar */}
      <div className="h-1" style={{ background: ACTION_GRADIENTS[decision.action] || DEFAULT_GRADIENT }} />

      <CardContent className="p-4">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Brain size={20} color="#c084fc" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-zinc-100">
                  Latest Decision
                </span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ backgroundColor: `${actionColor}33`, color: actionColor }}
                >
                  {decision.action}
                </span>
              </div>
              <span className="text-[11px] text-zinc-500/60">
                {decision.timestamp ? new Date(decision.timestamp).toLocaleTimeString('en-IN') : '--'} · {decision.id}
              </span>
            </div>
          </div>

          {/* Confidence meter */}
          <div className="text-right">
            <span className={`text-lg font-bold font-mono ${
              decision.confidence_score >= 80 ? 'text-emerald-400'
                : decision.confidence_score >= 60 ? 'text-amber-400' : 'text-red-400'
            }`}>
              {decision.confidence_score?.toFixed(0)}%
            </span>
            <p className="text-[10px] text-zinc-500/60">
              confidence
            </p>
          </div>
        </div>

        {/* Strategy & Regime badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border"
            style={{
              backgroundColor: `${stratColor}1a`,
              color: stratColor,
              borderColor: `${stratColor}33`,
            }}
          >
            <span>{stratInfo.icon}</span> {stratInfo.name}
          </span>
          <span
            className="text-xs px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.05]"
            style={{ color: regimeColor }}
          >
            {decision.market_regime?.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Reasoning */}
        <div className="bg-[#09090b]/50 rounded-lg p-3 mb-3">
          <p className="text-sm text-zinc-100/80 leading-relaxed">
            {decision.reasoning || 'No reasoning logged'}
          </p>
        </div>

        {/* Risk Assessment */}
        {decision.risk_assessment && (
          <div className="flex items-start gap-2 bg-amber-500/5 rounded-lg p-2.5 border border-amber-500/10">
            <Shield size={16} color="#f59e0b" className="mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-300/80">
              {decision.risk_assessment}
            </p>
          </div>
        )}

        {/* Scenarios */}
        {decision.scenarios_considered?.length > 0 && (
          <div className="mt-3 flex flex-col gap-1">
            <span className="text-[10px] text-zinc-500/60 uppercase tracking-wider">
              Scenarios Considered
            </span>
            {decision.scenarios_considered.map((s, i) => (
              <div key={i} className="flex items-start gap-1.5">
                <ChevronRight size={12} className="text-zinc-600/40 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-zinc-400">{s}</span>
              </div>
            ))}
          </div>
        )}

        {/* Hedge Plan */}
        {decision.hedge_plan && (decision.hedge_plan.required || decision.hedge_plan.reason) && (
          <div className="mt-3 bg-purple-500/5 rounded-lg p-3 border border-purple-500/10">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} color="#c084fc" />
              <span className="text-xs font-semibold text-purple-200">
                Hedge Plan
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                decision.hedge_plan.required
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                {decision.hedge_plan.required ? 'Required' : 'Not Required'}
              </span>
            </div>
            {decision.hedge_plan.reason && (
              <p className="text-xs text-zinc-400 mb-2">
                {decision.hedge_plan.reason}
              </p>
            )}
            {decision.hedge_plan.legs?.length > 0 && (
              <div className="flex flex-col gap-1">
                {decision.hedge_plan.legs.map((leg, i) => {
                  const isBuy = leg.direction === 'BUY';
                  const legColor = isBuy ? '#22c55e' : '#ef4444';
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-[10px] px-2.5 py-1.5 rounded-lg border"
                      style={{
                        backgroundColor: `${legColor}1a`,
                        borderColor: `${legColor}33`,
                      }}
                    >
                      <span className="font-bold" style={{ color: legColor }}>
                        {leg.action} {leg.direction}
                      </span>
                      <span className="text-zinc-100/80">
                        {leg.instrument}{leg.strike ? ` @ ${leg.strike}` : ''}
                      </span>
                      {leg.quantity_lots && (
                        <span className="text-zinc-500/60">
                          x{leg.quantity_lots}L
                        </span>
                      )}
                      {leg.notes && (
                        <span className="text-zinc-500/60 ml-auto">
                          {leg.notes}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Position Plan */}
        {decision.position_plan && (decision.position_plan.targets || decision.position_plan.exits) && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {decision.position_plan.targets && (
              <div className="bg-emerald-500/5 rounded-lg p-2.5 border border-emerald-500/10">
                <div className="flex items-center gap-1 mb-1 text-[10px] font-semibold text-emerald-400">
                  <Target size={12} /> Targets / SL
                </div>
                <p className="text-[11px] text-zinc-400">
                  {decision.position_plan.targets}
                </p>
              </div>
            )}
            {decision.position_plan.exits && (
              <div className="bg-red-500/5 rounded-lg p-2.5 border border-red-500/10">
                <div className="flex items-center gap-1 mb-1 text-[10px] font-semibold text-red-400">
                  <XCircle size={12} /> Exit Triggers
                </div>
                <p className="text-[11px] text-zinc-400">
                  {decision.position_plan.exits}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LatestDecision;
