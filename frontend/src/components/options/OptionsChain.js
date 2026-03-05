// Options Hub — Real-Time Option Chain Table
import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, WifiOff, Wifi, Clock } from 'lucide-react';
import {
  Card, CardHeader, CardTitle, CardContent, CardDescription,
  Button, Badge
} from '../ui';
import { formatINR, formatNumber, fetchAPI, isMarketHours } from '../../lib/utils';
import { OptionsChainSkeleton } from '../ui/Skeleton';
import { REFRESH_INTERVAL, formatTime } from './constants';

/** Tailwind color class based on value sign */
const changeColorClass = (value) => value > 0 ? 'text-emerald-500' : value < 0 ? 'text-red-500' : 'text-zinc-400';

const OptionsChain = ({ symbol, expiry, onChainLoaded }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [spotPrice, setSpotPrice] = useState(0);
  const [summary, setSummary] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const fetchChain = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try {
      const expiryParam = expiry ? `?expiry=${encodeURIComponent(expiry)}` : '';
      const response = await fetchAPI(`/options/chain/${encodeURIComponent(symbol)}${expiryParam}`);
      if (response?.data) {
        setData(response.data);
        setSpotPrice(response.spotPrice || 0);
        setSummary(response.summary || null);
        setLastUpdated(response.timestamp || new Date().toISOString());
        if (onChainLoaded && response.expiryDates) {
          onChainLoaded(response.expiryDates, response.currentExpiry);
        }
      }
    } catch (err) {
      console.error('Chain fetch error:', err);
      setError('Failed to load option chain. Retrying...');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [symbol, expiry, onChainLoaded]);

  useEffect(() => {
    fetchChain(false);
    intervalRef.current = setInterval(() => {
      if (!document.hidden && isMarketHours()) fetchChain(true);
    }, REFRESH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchChain]);

  if (loading) return <OptionsChainSkeleton />;

  if (error && data.length === 0) {
    return (
      <Card className="p-8">
        <div className="flex flex-col items-center justify-center gap-3">
          <WifiOff className="w-12 h-12 text-zinc-500" />
          <p className="text-sm text-zinc-400">{error}</p>
          <Button onClick={() => fetchChain(false)} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" /> Retry
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Summary Bar */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <Card className="p-3">
            <span className="text-xs text-zinc-500">Spot Price</span>
            <p className="text-lg font-bold text-indigo-400 font-mono">{formatINR(spotPrice)}</p>
          </Card>
          <Card className="p-3">
            <span className="text-xs text-zinc-500">PCR (OI)</span>
            <p className={`text-lg font-bold font-mono ${summary.pcrOI > 1 ? 'text-emerald-500' : summary.pcrOI < 0.7 ? 'text-red-500' : 'text-amber-500'}`}>
              {summary.pcrOI?.toFixed(2)}
            </p>
          </Card>
          <Card className="p-3">
            <span className="text-xs text-zinc-500">Total Call OI</span>
            <p className="text-lg font-bold text-zinc-100 font-mono">{formatNumber(summary.totalCallOI, { compact: true })}</p>
          </Card>
          <Card className="p-3">
            <span className="text-xs text-zinc-500">Total Put OI</span>
            <p className="text-lg font-bold text-zinc-100 font-mono">{formatNumber(summary.totalPutOI, { compact: true })}</p>
          </Card>
          <Card className="p-3">
            <span className="text-xs text-zinc-500">ATM IV</span>
            <p className="text-lg font-bold text-zinc-100 font-mono">{summary.atmIV?.toFixed(1)}%</p>
          </Card>
          <Card className="p-3">
            <span className="text-xs text-zinc-500">PCR (Vol)</span>
            <p className="text-lg font-bold text-zinc-100 font-mono">{summary.pcrVolume?.toFixed(2)}</p>
          </Card>
        </div>
      )}

      {/* Main Chain Table */}
      <Card>
        <CardHeader className="border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Options Chain - {symbol}</CardTitle>
              <CardDescription>
                Spot: {formatINR(spotPrice)} | {data.length} strikes | Updated: {formatTime(lastUpdated)}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {isMarketHours() ? (
                <Badge variant="success">
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> Live
                  </span>
                </Badge>
              ) : (
                <Badge variant="outline">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Closed
                  </span>
                </Badge>
              )}
              <Button variant="outline" size="sm" onClick={() => fetchChain(true)} disabled={refreshing}>
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? 'animate-spin' : 'mr-1'}`}
                />
                {refreshing ? '' : 'Refresh'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[900px]">
              <thead>
                {/* Header row 1: CALLS / Strike / PUTS */}
                <tr className="border-b border-white/[0.06]">
                  <th
                    colSpan={6}
                    className="text-center text-emerald-500 font-bold py-1.5 bg-white/[0.02]"
                  >
                    CALLS
                  </th>
                  <th className="py-1.5 bg-white/[0.02] border-x border-white/[0.06]">
                    Strike
                  </th>
                  <th
                    colSpan={6}
                    className="text-center text-red-500 font-bold py-1.5 bg-white/[0.02]"
                  >
                    PUTS
                  </th>
                </tr>
                {/* Header row 2: column labels */}
                <tr className="border-b border-white/[0.06]">
                  <th className="text-right px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">OI</th>
                  <th className="text-right px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">Chng OI</th>
                  <th className="text-right px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">Volume</th>
                  <th className="text-right px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">IV</th>
                  <th className="text-right px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">LTP</th>
                  <th className="text-right px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">Chng%</th>
                  <th className="px-1.5 py-1 bg-white/[0.02] border-x border-white/[0.06]" />
                  <th className="text-left px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">Chng%</th>
                  <th className="text-left px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">LTP</th>
                  <th className="text-left px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">IV</th>
                  <th className="text-left px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">Volume</th>
                  <th className="text-left px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">Chng OI</th>
                  <th className="text-left px-1.5 py-1 text-[0.7rem] text-zinc-500 font-normal">OI</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => {
                  const isITM_CE = row.CE?.itm;
                  const isITM_PE = row.PE?.itm;
                  const isATM = row.isATM;

                  const itmCeBg = isITM_CE ? 'bg-emerald-500/[0.04]' : '';
                  const itmPeBg = isITM_PE ? 'bg-red-500/[0.04]' : '';
                  const atmRow = isATM ? 'bg-indigo-500/10 border-l-2 border-r-2 border-indigo-500/40' : '';
                  const cellBase = 'px-1.5 py-1 text-[0.8rem] font-mono';

                  return (
                    <tr
                      key={row.strikePrice}
                      className={`border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${atmRow}`}
                    >
                      {/* Call columns */}
                      <td className={`text-right ${cellBase} ${itmCeBg}`}>
                        {formatNumber(row.CE?.openInterest, { compact: true })}
                      </td>
                      <td className={`text-right ${cellBase} ${itmCeBg} ${changeColorClass(row.CE?.oiChange)}`}>
                        {formatNumber(row.CE?.oiChange, { compact: true, showSign: true })}
                      </td>
                      <td className={`text-right ${cellBase} ${itmCeBg}`}>
                        {formatNumber(row.CE?.volume, { compact: true })}
                      </td>
                      <td className={`text-right ${cellBase} ${itmCeBg}`}>
                        {row.CE?.iv?.toFixed(1)}%
                      </td>
                      <td className={`text-right ${cellBase} ${itmCeBg} font-medium ${changeColorClass(row.CE?.change)}`}>
                        {formatINR(row.CE?.ltp)}
                      </td>
                      <td className={`text-right ${cellBase} ${itmCeBg} text-[0.7rem] ${changeColorClass(row.CE?.pctChange)}`}>
                        {row.CE?.pctChange > 0 ? '+' : ''}{row.CE?.pctChange?.toFixed(1)}%
                      </td>

                      {/* Strike column */}
                      <td className={`text-center ${cellBase} font-bold bg-white/[0.02] border-x border-white/[0.06] ${isATM ? 'text-indigo-400' : 'text-zinc-100'}`}>
                        {row.strikePrice}
                        {isATM && (
                          <span className="text-[0.6rem] ml-1 text-indigo-400/70">ATM</span>
                        )}
                      </td>

                      {/* Put columns */}
                      <td className={`text-left ${cellBase} ${itmPeBg} text-[0.7rem] ${changeColorClass(row.PE?.pctChange)}`}>
                        {row.PE?.pctChange > 0 ? '+' : ''}{row.PE?.pctChange?.toFixed(1)}%
                      </td>
                      <td className={`text-left ${cellBase} ${itmPeBg} font-medium ${changeColorClass(row.PE?.change)}`}>
                        {formatINR(row.PE?.ltp)}
                      </td>
                      <td className={`text-left ${cellBase} ${itmPeBg}`}>
                        {row.PE?.iv?.toFixed(1)}%
                      </td>
                      <td className={`text-left ${cellBase} ${itmPeBg}`}>
                        {formatNumber(row.PE?.volume, { compact: true })}
                      </td>
                      <td className={`text-left ${cellBase} ${itmPeBg} ${changeColorClass(row.PE?.oiChange)}`}>
                        {formatNumber(row.PE?.oiChange, { compact: true, showSign: true })}
                      </td>
                      <td className={`text-left ${cellBase} ${itmPeBg}`}>
                        {formatNumber(row.PE?.openInterest, { compact: true })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OptionsChain;
