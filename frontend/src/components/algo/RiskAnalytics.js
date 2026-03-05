/**
 * Risk Analytics Panel for Algo Trading Page
 * Shows Greeks exposure, risk metrics, and open positions
 */
import React, { useMemo, useState } from 'react';
import { Shield, Activity, BarChart3, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, Tabs } from '../ui';
import { formatINR } from '../../lib/utils';

// ─── Greeks Display ──────────────────────────────────────────────────────────

const GreekGauge = ({ label, value, safeRange, unit = '' }) => {
  const absVal = Math.abs(value);
  const max = safeRange * 2;
  const pct = Math.min((absVal / max) * 100, 100);
  const isBreached = absVal > safeRange;

  return (
    <div className="flex-1 min-w-[120px]">
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-xs text-[#a1a1aa]">{label}</span>
        <span
          className={`text-sm font-mono font-bold ${isBreached ? 'text-red-500' : 'text-emerald-500'}`}
        >
          {value >= 0 ? '+' : ''}{typeof value === 'number' ? value.toFixed(2) : value}{unit}
        </span>
      </div>
      <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isBreached ? 'bg-red-500' : 'bg-emerald-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-0.5">
        <span className="text-[0.6rem] text-[#a1a1aa]">0</span>
        <span className="text-[0.6rem] text-[#a1a1aa]">
          Safe: {'\u00B1'}{safeRange}
        </span>
      </div>
    </div>
  );
};

const GreeksTab = ({ greeks }) => (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
    <GreekGauge label="Delta (\u0394)" value={greeks.delta} safeRange={0.3} />
    <GreekGauge label="Gamma (\u0393)" value={greeks.gamma} safeRange={0.05} />
    <GreekGauge label="Theta (\u0398)" value={greeks.theta} safeRange={2000} unit="\u20B9" />
    <GreekGauge label="Vega (\u03BD)" value={greeks.vega} safeRange={500} unit="\u20B9" />
  </div>
);

// ─── Risk Metrics Display ────────────────────────────────────────────────────

const MetricCard = ({ label, value, suffix = '', good }) => {
  return (
    <div className="rounded-lg bg-white/[0.04] p-3">
      <span className="text-xs text-[#a1a1aa] mb-0.5 block">
        {label}
      </span>
      <p
        className={`text-lg font-bold ${
          good === true ? 'text-emerald-500' : good === false ? 'text-red-500' : 'text-[#fafafa]'
        }`}
      >
        {value}{suffix}
      </p>
    </div>
  );
};

const RiskMetricsTab = ({ tradeHistory = [] }) => {
  const metrics = useMemo(() => {
    if (!tradeHistory.length) return null;

    const wins = tradeHistory.filter(t => (t.pnl || 0) > 0);
    const losses = tradeHistory.filter(t => (t.pnl || 0) < 0);
    const winRate = (wins.length / tradeHistory.length * 100);
    const avgWin = wins.length > 0 ? wins.reduce((s, t) => s + (t.pnl || 0), 0) / wins.length : 0;
    const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((s, t) => s + (t.pnl || 0), 0) / losses.length) : 0;
    const profitFactor = avgLoss > 0 ? (avgWin * wins.length) / (avgLoss * losses.length) : 0;

    // Calculate max drawdown
    let peak = 0, maxDrawdown = 0, cumPnl = 0;
    tradeHistory.forEach(t => {
      cumPnl += (t.pnl || 0);
      if (cumPnl > peak) peak = cumPnl;
      const dd = peak - cumPnl;
      if (dd > maxDrawdown) maxDrawdown = dd;
    });

    // Sharpe-like ratio (simplified)
    const returns = tradeHistory.map(t => t.pnl || 0);
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const stdDev = Math.sqrt(returns.reduce((s, r) => s + (r - mean) ** 2, 0) / returns.length);
    const sharpe = stdDev > 0 ? (mean / stdDev) * Math.sqrt(252) : 0;

    return { winRate, avgWin, avgLoss, profitFactor, maxDrawdown, sharpe, totalTrades: tradeHistory.length };
  }, [tradeHistory]);

  if (!metrics) {
    return (
      <div className="h-32 flex items-center justify-center mt-4">
        <p className="text-sm text-[#a1a1aa]">No trade data available yet</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
      <MetricCard label="Win Rate" value={metrics.winRate.toFixed(1)} suffix="%" good={metrics.winRate > 50} />
      <MetricCard label="Avg Win" value={formatINR(metrics.avgWin)} good={true} />
      <MetricCard label="Avg Loss" value={formatINR(metrics.avgLoss)} good={false} />
      <MetricCard label="Profit Factor" value={metrics.profitFactor.toFixed(2)} good={metrics.profitFactor > 1} />
      <MetricCard label="Max Drawdown" value={formatINR(metrics.maxDrawdown)} good={false} />
      <MetricCard label="Sharpe Ratio" value={metrics.sharpe.toFixed(2)} good={metrics.sharpe > 1} />
    </div>
  );
};

// ─── Positions Table ─────────────────────────────────────────────────────────

const PositionsTab = ({ botStates }) => {
  const positions = useMemo(() => {
    const all = [];
    const bots = [
      { name: 'VWAP', state: botStates.vwap },
      { name: 'Strangle', state: botStates.strangle },
      { name: 'Delta', state: botStates.delta },
    ];

    bots.forEach(({ name, state }) => {
      if (state?.status?.positions) {
        state.status.positions.forEach(pos => {
          all.push({ bot: name, ...pos });
        });
      }
    });
    return all;
  }, [botStates]);

  if (!positions.length) {
    return (
      <div className="h-32 flex items-center justify-center mt-4">
        <p className="text-sm text-[#a1a1aa]">No open positions</p>
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-800">
            <th className="text-left py-2 px-2 text-xs font-semibold text-[#a1a1aa]">Bot</th>
            <th className="text-left py-2 px-2 text-xs font-semibold text-[#a1a1aa]">Symbol</th>
            <th className="text-left py-2 px-2 text-xs font-semibold text-[#a1a1aa]">Type</th>
            <th className="text-right py-2 px-2 text-xs font-semibold text-[#a1a1aa]">Qty</th>
            <th className="text-right py-2 px-2 text-xs font-semibold text-[#a1a1aa]">Avg Price</th>
            <th className="text-right py-2 px-2 text-xs font-semibold text-[#a1a1aa]">LTP</th>
            <th className="text-right py-2 px-2 text-xs font-semibold text-[#a1a1aa]">P&L</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((pos, i) => {
            const pnl = pos.pnl || ((pos.ltp || 0) - (pos.avg_price || 0)) * (pos.qty || 0);
            return (
              <tr
                key={i}
                className={`border-b border-zinc-800/50 transition-colors duration-200 hover:bg-white/[0.04] ${
                  pnl >= 0 ? 'bg-emerald-500/[0.04]' : 'bg-red-500/[0.04]'
                }`}
              >
                <td className="py-2 px-2 font-medium text-[#fafafa]">{pos.bot}</td>
                <td className="py-2 px-2 text-[#fafafa]">{pos.symbol || pos.tradingsymbol || 'N/A'}</td>
                <td className="py-2 px-2">
                  <Badge variant="outline">{pos.type || pos.transaction_type || 'N/A'}</Badge>
                </td>
                <td className="py-2 px-2 text-right font-mono text-[#fafafa]">{pos.qty || pos.quantity || 0}</td>
                <td className="py-2 px-2 text-right font-mono text-[#fafafa]">{formatINR(pos.avg_price || pos.entry_price || 0)}</td>
                <td className="py-2 px-2 text-right font-mono text-[#fafafa]">{formatINR(pos.ltp || pos.current_price || 0)}</td>
                <td
                  className={`py-2 px-2 text-right font-mono font-medium ${
                    pnl >= 0 ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const RiskAnalytics = ({ botStates = {}, tradeHistory = [], className }) => {
  const [activeTab, setActiveTab] = useState('greeks');

  // Aggregate greeks from all bots
  const greeks = useMemo(() => {
    const defaults = { delta: 0, gamma: 0, theta: 0, vega: 0 };
    const bots = [botStates.vwap, botStates.strangle, botStates.delta];

    bots.forEach(bot => {
      if (bot?.status?.greeks) {
        defaults.delta += bot.status.greeks.delta || 0;
        defaults.gamma += bot.status.greeks.gamma || 0;
        defaults.theta += bot.status.greeks.theta || 0;
        defaults.vega += bot.status.greeks.vega || 0;
      }
    });
    return defaults;
  }, [botStates]);

  const tabs = [
    { id: 'greeks', label: 'Greeks', icon: Activity },
    { id: 'metrics', label: 'Risk Metrics', icon: BarChart3 },
    { id: 'positions', label: 'Positions', icon: Shield },
  ];

  return (
    <Card className={className}>
      <CardHeader className="pb-1">
        <CardTitle>
          <div className="flex items-center gap-2 text-base">
            <Shield className="w-5 h-5 text-indigo-500" />
            Risk Analytics
            {greeks.delta !== 0 && Math.abs(greeks.delta) > 0.3 && (
              <Badge variant="destructive" className="ml-auto">
                <span className="flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Delta Breach
                </span>
              </Badge>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === 'greeks' && <GreeksTab greeks={greeks} />}
        {activeTab === 'metrics' && <RiskMetricsTab tradeHistory={tradeHistory} />}
        {activeTab === 'positions' && <PositionsTab botStates={botStates} />}
      </CardContent>
    </Card>
  );
};

export default React.memo(RiskAnalytics);
