// Options Hub — OI Analysis with charts, PCR, max pain, spurts
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  RefreshCw, WifiOff, Zap, Eye, Percent, Target,
  ArrowUpRight, ArrowDownRight, Shield, AlertTriangle, Info
} from 'lucide-react';
import {
  Card, CardHeader, CardTitle, CardContent, CardDescription,
  Button, Badge
} from '../ui';
import { TradingBarChart } from '../ui/Charts';
import { formatINR, formatNumber, fetchAPI, isMarketHours } from '../../lib/utils';
import { SkeletonChart, SkeletonTable } from '../ui/Skeleton';
import { REFRESH_INTERVAL, formatTime } from './constants';

/** Tailwind color class based on value sign */
const changeColorClass = (value) => value > 0 ? 'text-emerald-500' : value < 0 ? 'text-red-500' : 'text-zinc-400';

const OIAnalysis = ({ symbol }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const fetchOI = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const response = await fetchAPI(`/options/oi-analytics/${encodeURIComponent(symbol)}`);
      setData(response);
      setLastUpdated(response?.timestamp || new Date().toISOString());
    } catch (err) {
      console.error('OI analytics error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchOI(false);
    intervalRef.current = setInterval(() => {
      if (!document.hidden && isMarketHours()) fetchOI(true);
    }, REFRESH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchOI]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <SkeletonChart />
        <SkeletonTable rows={6} cols={5} />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center">
        <WifiOff className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
        <p className="text-sm text-zinc-400">Failed to load OI data</p>
        <Button onClick={() => fetchOI(false)} variant="outline" size="sm" className="mt-3">
          <RefreshCw className="w-4 h-4 mr-2" /> Retry
        </Button>
      </Card>
    );
  }

  const pcr = data?.summary?.pcrOI;
  const maxPain = data?.maxPain;
  const support = data?.supportResistance?.immediateSupport;
  const resistance = data?.supportResistance?.immediateResistance;
  const spotPrice = data?.spotPrice;
  const pcrSignal = data?.summary?.pcrSignal;
  const overallView = data?.summary?.overallView;
  const tradeSuggestion = data?.summary?.tradeSuggestion;
  const oiSpurts = data?.oiSpurts || [];
  const expectedMove = data?.expectedMove;

  const oiChartData = (data?.oiAnalysis || [])
    .filter(s => Math.abs(s.distanceFromSpot) < 3)
    .map(s => ({
      strike: s.strike,
      'Call OI': s.call?.oi || 0,
      'Put OI': s.put?.oi || 0,
    }));

  const viewColorMap = {
    BULLISH: { border: 'border-emerald-500', bg: 'bg-emerald-500/5', text: 'text-emerald-500', icon: 'text-emerald-500' },
    BEARISH: { border: 'border-red-500', bg: 'bg-red-500/5', text: 'text-red-500', icon: 'text-red-500' },
  };
  const viewColors = viewColorMap[overallView] || { border: 'border-amber-500', bg: 'bg-amber-500/5', text: 'text-amber-500', icon: 'text-amber-500' };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">OI Analytics - {symbol}</h3>
          <span className="text-xs text-zinc-500">Updated: {formatTime(lastUpdated)}</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => fetchOI(true)} disabled={refreshing}>
          <RefreshCw
            className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      {/* Overall View Banner */}
      {overallView && (
        <Card className={`p-4 border-l-4 ${viewColors.border} ${viewColors.bg}`}>
          <div className="flex items-center gap-3 mb-2">
            <Zap className={`w-5 h-5 ${viewColors.icon}`} />
            <h3 className={`text-lg font-bold ${viewColors.text}`}>{overallView}</h3>
            <Badge variant={overallView === 'BULLISH' ? 'success' : overallView === 'BEARISH' ? 'destructive' : 'secondary'}>
              {pcrSignal}
            </Badge>
          </div>
          <p className="text-sm text-zinc-400">{data?.summary?.pcrInterpretation}</p>
          {tradeSuggestion && (
            <p className="text-sm font-medium text-indigo-400 mt-1">{tradeSuggestion}</p>
          )}
        </Card>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-500">Spot Price</span>
            <Eye className="w-4 h-4 text-zinc-500" />
          </div>
          <p className="text-xl font-bold text-indigo-400 font-mono">{formatINR(spotPrice)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-500">Put-Call Ratio</span>
            <Percent className="w-4 h-4 text-zinc-500" />
          </div>
          <p className={`text-xl font-bold font-mono ${pcr > 1 ? 'text-emerald-500' : pcr < 0.7 ? 'text-red-500' : 'text-amber-500'}`}>
            {pcr?.toFixed(2)}
          </p>
          <span className="text-xs text-zinc-500">
            {pcr > 1 ? 'Bullish bias' : pcr < 0.7 ? 'Bearish bias' : 'Neutral'}
          </span>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-500">Max Pain</span>
            <Target className="w-4 h-4 text-zinc-500" />
          </div>
          <p className="text-xl font-bold text-indigo-400 font-mono">{formatNumber(maxPain)}</p>
          {data?.maxPainAnalysis && (
            <span className="text-xs text-zinc-500">{data.maxPainAnalysis.interpretation}</span>
          )}
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-500">Support</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl font-bold text-emerald-500 font-mono">{formatNumber(support)}</p>
          <span className="text-xs text-zinc-500">Highest PE OI</span>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-500">Resistance</span>
            <ArrowDownRight className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-xl font-bold text-red-500 font-mono">{formatNumber(resistance)}</p>
          <span className="text-xs text-zinc-500">Highest CE OI</span>
        </Card>
      </div>

      {/* Expected Move */}
      {expectedMove && (
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-semibold text-zinc-100">Expected Move (1{'\u03C3'})</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-zinc-400">Lower Bound</p>
              <p className="text-lg font-bold text-red-500 font-mono">
                {formatINR(expectedMove.lowerBound)}
              </p>
            </div>
            <div>
              <p className="text-sm text-zinc-400">Expected Range</p>
              <p className="text-lg font-bold text-zinc-100 font-mono">
                {'\u00B1'}{expectedMove.pct?.toFixed(2)}%
              </p>
              <span className="text-xs text-zinc-500 font-mono">
                {'\u00B1'}{formatINR(expectedMove.value)}
              </span>
            </div>
            <div>
              <p className="text-sm text-zinc-400">Upper Bound</p>
              <p className="text-lg font-bold text-emerald-500 font-mono">
                {formatINR(expectedMove.upperBound)}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* OI Distribution Chart */}
      {oiChartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>OI Distribution by Strike</CardTitle>
            <CardDescription>Call OI vs Put OI near ATM strikes</CardDescription>
          </CardHeader>
          <CardContent>
            <TradingBarChart data={oiChartData} dataKey="Call OI" xAxisKey="strike" height={250} />
          </CardContent>
        </Card>
      )}

      {/* OI Spurts */}
      {oiSpurts.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <CardTitle>OI Spurts - Unusual Activity</CardTitle>
            </div>
            <CardDescription>Strikes with significant OI changes ({'>'}10%)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {oiSpurts.slice(0, 8).map((spurt, i) => {
                const spurtColorMap = {
                  SUPPORT: { bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' },
                  RESISTANCE: { bg: 'bg-red-500/5', border: 'border-red-500/20' },
                };
                const sc = spurtColorMap[spurt.signal] || { bg: 'bg-amber-500/5', border: 'border-amber-500/20' };
                return (
                  <div
                    key={i}
                    className={`flex items-center justify-between p-3 rounded-lg border ${sc.bg} ${sc.border}`}
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={spurt.type === 'Call' ? 'default' : 'secondary'}>{spurt.type}</Badge>
                      <span className="font-bold font-mono text-zinc-100">{spurt.strike}</span>
                      <Badge variant={spurt.signal.includes('SUPPORT') ? 'success' : 'destructive'}>{spurt.signal}</Badge>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium font-mono ${changeColorClass(spurt.oiChange)}`}>
                        {spurt.oiChange > 0 ? '+' : ''}{formatNumber(spurt.oiChange, { compact: true })}
                      </p>
                      <span className="text-xs text-zinc-500">
                        {spurt.oiChangePct?.toFixed(1)}% change
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 mb-1">
              Understanding OI Analysis
            </h4>
            <ul className="flex flex-col gap-1">
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>PCR {'>'} 1:</strong> More puts sold = Bullish sentiment (support expected)
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>PCR {'<'} 0.7:</strong> More calls sold = Bearish sentiment (resistance expected)
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Max Pain:</strong> Strike where option buyers lose maximum premium
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>High PE OI:</strong> Acts as support (put writers defend this level)
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>High CE OI:</strong> Acts as resistance (call writers defend this level)
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default OIAnalysis;
