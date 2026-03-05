// Options Hub — IV Skew Analysis with charts + table
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, TrendingUp, Info } from 'lucide-react';
import {
  Card, CardHeader, CardTitle, CardContent, CardDescription,
  Button
} from '../ui';
import { TradingAreaChart } from '../ui/Charts';
import { formatINR, fetchAPI } from '../../lib/utils';
import { SkeletonChart } from '../ui/Skeleton';

const IVSkewAnalysis = ({ symbol }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchIVSkew = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const response = await fetchAPI(`/options/iv-skew/${encodeURIComponent(symbol)}`);
      setData(response);
    } catch (err) {
      console.error('IV Skew error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [symbol]);

  useEffect(() => { fetchIVSkew(false); }, [fetchIVSkew]);

  if (loading) return <SkeletonChart />;

  if (!data) {
    return (
      <Card className="p-8 text-center">
        <TrendingUp className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
        <p className="text-sm text-zinc-400">Failed to load IV skew data</p>
        <Button onClick={() => fetchIVSkew(false)} variant="outline" size="sm" className="mt-3">
          <RefreshCw className="w-4 h-4 mr-2" /> Retry
        </Button>
      </Card>
    );
  }

  const metrics = data?.metrics;
  const skewData = data?.skew_data || [];
  const chartData = skewData.map(s => ({
    strike: s.strike,
    'Call IV': s.call_iv,
    'Put IV': s.put_iv,
    'Skew': s.skew,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">IV Skew Analysis - {symbol}</h3>
          <span className="text-xs text-zinc-500">
            Spot: {formatINR(data.spot_price)} | ATM IV: {data.atm_iv?.toFixed(1)}%
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchIVSkew(true)}
          disabled={refreshing}
        >
          <RefreshCw
            className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs text-zinc-500 mb-1 block">ATM IV</span>
          <p className="text-xl font-bold text-indigo-400 font-mono">
            {data.atm_iv?.toFixed(1)}%
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-500 mb-1 block">Put Skew</span>
          <p className="text-xl font-bold text-red-500 font-mono">
            {metrics?.put_skew?.toFixed(2)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-500 mb-1 block">Call Skew</span>
          <p className="text-xl font-bold text-emerald-500 font-mono">
            {metrics?.call_skew?.toFixed(2)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-500 mb-1 block">Direction</span>
          <p className={`text-lg font-bold font-mono ${metrics?.skew_direction === 'Put Skew' ? 'text-red-500' : 'text-emerald-500'}`}>
            {metrics?.skew_direction}
          </p>
          <span className="text-xs text-zinc-500">{metrics?.interpretation}</span>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Implied Volatility Smile</CardTitle>
          <CardDescription>Call IV vs Put IV across strikes</CardDescription>
        </CardHeader>
        <CardContent>
          <TradingAreaChart data={chartData} dataKey="Call IV" xAxisKey="strike" height={300} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>IV Skew Data</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left px-4 py-2 font-semibold text-zinc-300">Strike</th>
                  <th className="text-right px-4 py-2 font-semibold text-zinc-300">Moneyness</th>
                  <th className="text-right px-4 py-2 font-semibold text-zinc-300">Call IV</th>
                  <th className="text-right px-4 py-2 font-semibold text-zinc-300">Put IV</th>
                  <th className="text-right px-4 py-2 font-semibold text-zinc-300">Skew</th>
                </tr>
              </thead>
              <tbody>
                {skewData.map((row) => (
                  <tr
                    key={row.strike}
                    className={`border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${
                      Math.abs(row.moneyness) < 1 ? 'bg-indigo-500/5' : ''
                    }`}
                  >
                    <td className="px-4 py-2 font-medium font-mono text-zinc-100">
                      {row.strike}
                    </td>
                    <td className="text-right px-4 py-2 font-mono text-zinc-300">
                      {row.moneyness?.toFixed(1)}%
                    </td>
                    <td className="text-right px-4 py-2 font-mono text-emerald-500">
                      {row.call_iv?.toFixed(2)}%
                    </td>
                    <td className="text-right px-4 py-2 font-mono text-red-500">
                      {row.put_iv?.toFixed(2)}%
                    </td>
                    <td className={`text-right px-4 py-2 font-mono ${row.skew > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                      {row.skew > 0 ? '+' : ''}{row.skew?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="p-4 bg-indigo-500/5 border-indigo-500/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 mb-1">
              Understanding IV Skew
            </h4>
            <ul className="flex flex-col gap-1">
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Put Skew (OTM Put IV {'>'} OTM Call IV):</strong> Fear of downside, hedging demand
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Call Skew (OTM Call IV {'>'} OTM Put IV):</strong> FOMO on upside, very bullish
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>Vol Smile:</strong> Both OTM puts & calls have higher IV than ATM
              </li>
              <li className="text-sm text-zinc-400">
                {'\u2022'} <strong>High ATM IV:</strong> Market expects large move, good for sellers
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default IVSkewAnalysis;
