// AI Agent — Market Snapshot sidebar card
import { Waves } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui';

const MarketSnapshotCard = ({ snapshot }) => {
  if (!snapshot) return null;

  const trendColor = snapshot.trend === 'BULLISH' ? 'text-emerald-400'
    : snapshot.trend === 'BEARISH' ? 'text-red-400' : 'text-blue-400';

  return (
    <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <Waves size={16} className="text-blue-400" />
          Market Snapshot
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <span className="text-xs text-zinc-400">
              {snapshot.symbol}
            </span>
            <span className="text-sm font-bold text-zinc-100 font-mono">
              {snapshot.spot_price?.toLocaleString('en-IN')}
            </span>
          </div>

          <p className={`text-right text-xs font-medium font-mono ${snapshot.day_change_pct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {snapshot.day_change_pct >= 0 ? '+' : ''}{snapshot.day_change_pct?.toFixed(2)}%
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">Trend</span>
              <span className={`text-[11px] font-medium ${trendColor}`}>{snapshot.trend}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">VIX</span>
              <span className="text-[11px] font-medium text-zinc-100 font-mono">{snapshot.vix?.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">VWAP</span>
              <span className="text-[11px] text-zinc-100 font-mono">{snapshot.vwap?.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">PCR</span>
              <span className="text-[11px] text-zinc-100 font-mono">{snapshot.pcr?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">IV Rank</span>
              <span className="text-[11px] text-zinc-100 font-mono">{snapshot.iv_rank?.toFixed(0)}/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">Session</span>
              <span className="text-[11px] text-zinc-100">{snapshot.session}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">Support</span>
              <span className="text-[11px] text-emerald-400 font-mono">{snapshot.s1?.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[11px] text-zinc-600">Resistance</span>
              <span className="text-[11px] text-red-400 font-mono">{snapshot.r1?.toFixed(0)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MarketSnapshotCard;
