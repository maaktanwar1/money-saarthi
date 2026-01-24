import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity, TrendingUp, TrendingDown, Target, RefreshCw,
  ChevronDown, Info, Zap, Shield, Clock, BarChart2, Eye,
  ArrowUp, ArrowDown, Minus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Slider } from '../components/ui/slider';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Popular F&O symbols
const SYMBOLS = [
  'NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY',
  'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK',
  'SBIN', 'TATAMOTORS', 'BAJFINANCE', 'AXISBANK', 'KOTAKBANK'
];

export default function OptionChain() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get('symbol') || 'NIFTY');
  const [expiry, setExpiry] = useState(null);
  const [chainData, setChainData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('all'); // all, greeks, oi
  const [strikesVisible, setStrikesVisible] = useState(21);
  const [highlightATM, setHighlightATM] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchOptionChain = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = expiry 
        ? `${BACKEND_URL}/api/options/chain/${symbol}?expiry=${expiry}`
        : `${BACKEND_URL}/api/options/chain/${symbol}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch option chain');
      const data = await response.json();
      setChainData(data);
      if (!expiry && data.currentExpiry) {
        setExpiry(data.currentExpiry);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [symbol, expiry]);

  useEffect(() => {
    fetchOptionChain();
  }, [fetchOptionChain]);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchOptionChain, 30000); // Refresh every 30 seconds
    }
    return () => clearInterval(interval);
  }, [autoRefresh, fetchOptionChain]);

  const handleSymbolChange = (newSymbol) => {
    setSymbol(newSymbol);
    setExpiry(null);
    setSearchParams({ symbol: newSymbol });
  };

  // Get visible data centered around ATM
  const getVisibleData = () => {
    if (!chainData?.data) return [];
    const atmIndex = chainData.data.findIndex(d => d.isATM);
    if (atmIndex === -1) return chainData.data.slice(0, strikesVisible);
    
    const halfVisible = Math.floor(strikesVisible / 2);
    const start = Math.max(0, atmIndex - halfVisible);
    const end = Math.min(chainData.data.length, start + strikesVisible);
    return chainData.data.slice(start, end);
  };

  const formatNumber = (num, decimals = 0) => {
    if (num === undefined || num === null) return '-';
    if (Math.abs(num) >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (Math.abs(num) >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (Math.abs(num) >= 1000) return (num / 1000).toFixed(1) + ' K';
    return num.toFixed(decimals);
  };

  const getOIChangeIcon = (change) => {
    if (change > 0) return <ArrowUp className="h-3 w-3 text-green-500" />;
    if (change < 0) return <ArrowDown className="h-3 w-3 text-red-500" />;
    return <Minus className="h-3 w-3 text-gray-400" />;
  };

  const getGreekColor = (value, type) => {
    if (type === 'delta') {
      if (Math.abs(value) > 0.7) return 'text-green-500';
      if (Math.abs(value) > 0.3) return 'text-yellow-500';
      return 'text-gray-400';
    }
    if (type === 'theta') {
      return value < 0 ? 'text-red-400' : 'text-green-400';
    }
    return 'text-gray-300';
  };

  return (
    <PageLayout 
      title="Option Chain" 
      subtitle="Comprehensive F&O Analysis with Greeks"
      icon={<Activity className="h-7 w-7 text-blue-400" />}
    >
      {/* Header Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Symbol:</span>
          <Select value={symbol} onValueChange={handleSymbolChange}>
            <SelectTrigger className="w-40 bg-gray-800 border-gray-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              {SYMBOLS.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {chainData?.expiryDates && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Expiry:</span>
            <Select value={expiry || ''} onValueChange={setExpiry}>
              <SelectTrigger className="w-36 bg-gray-800 border-gray-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {chainData.expiryDates.map(e => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Strikes:</span>
          <Slider
            value={[strikesVisible]}
            onValueChange={([v]) => setStrikesVisible(v)}
            min={11}
            max={51}
            step={2}
            className="w-24"
          />
          <span className="text-xs text-gray-500">{strikesVisible}</span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant={autoRefresh ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? 'bg-green-600' : ''}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? 'Live' : 'Auto'}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchOptionChain} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {chainData && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Spot Price</div>
                <div className="text-xl font-bold text-white">₹{chainData.spotPrice?.toLocaleString()}</div>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">ATM Strike</div>
                <div className="text-xl font-bold text-yellow-400">{chainData.atmStrike}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">PCR (OI)</div>
                <div className={`text-xl font-bold ${chainData.summary?.pcrOI > 1 ? 'text-green-400' : 'text-red-400'}`}>
                  {chainData.summary?.pcrOI}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Max Pain</div>
                <div className="text-xl font-bold text-purple-400">{chainData.maxPain?.max_pain_strike}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">ATM IV</div>
                <div className="text-xl font-bold text-cyan-400">{chainData.summary?.atmIV}%</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Expected Move</div>
                <div className="text-sm font-bold text-orange-400">
                  ±{chainData.expectedMove?.pct}% (₹{chainData.expectedMove?.value})
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Expected Move Range */}
          <Card className="bg-gray-800/50 border-gray-700 mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Expected Move Range ({chainData.daysToExpiry} days)</span>
                <span className="text-xs text-gray-500">Based on ATM IV</span>
              </div>
              <div className="relative h-8 bg-gray-900 rounded-lg overflow-hidden">
                {/* Range bar */}
                <div 
                  className="absolute h-full bg-gradient-to-r from-red-500/30 via-yellow-500/30 to-green-500/30"
                  style={{
                    left: `${((chainData.expectedMove?.lowerBound - chainData.spotPrice * 0.95) / (chainData.spotPrice * 0.1)) * 100}%`,
                    right: `${100 - ((chainData.expectedMove?.upperBound - chainData.spotPrice * 0.95) / (chainData.spotPrice * 0.1)) * 100}%`
                  }}
                />
                {/* Spot marker */}
                <div 
                  className="absolute h-full w-0.5 bg-white"
                  style={{ left: '50%' }}
                />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="text-xs font-bold text-white bg-gray-700 px-2 py-0.5 rounded">
                    {chainData.spotPrice}
                  </span>
                </div>
              </div>
              <div className="flex justify-between mt-2 text-xs">
                <span className="text-red-400">{chainData.expectedMove?.lowerBound}</span>
                <span className="text-green-400">{chainData.expectedMove?.upperBound}</span>
              </div>
            </CardContent>
          </Card>

          {/* View Mode Tabs */}
          <Tabs value={viewMode} onValueChange={setViewMode} className="mb-4">
            <TabsList className="bg-gray-800">
              <TabsTrigger value="all">All Data</TabsTrigger>
              <TabsTrigger value="greeks">Greeks Focus</TabsTrigger>
              <TabsTrigger value="oi">OI Focus</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Option Chain Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  {/* CALLS Header */}
                  <th colSpan={viewMode === 'greeks' ? 7 : viewMode === 'oi' ? 5 : 9} 
                      className="bg-green-900/20 text-green-400 py-3 px-2 text-center border-r border-gray-700">
                    CALLS
                  </th>
                  {/* Strike Header */}
                  <th className="bg-gray-800 text-yellow-400 py-3 px-4 text-center">
                    STRIKE
                  </th>
                  {/* PUTS Header */}
                  <th colSpan={viewMode === 'greeks' ? 7 : viewMode === 'oi' ? 5 : 9} 
                      className="bg-red-900/20 text-red-400 py-3 px-2 text-center border-l border-gray-700">
                    PUTS
                  </th>
                </tr>
                <tr className="border-b border-gray-700 text-xs text-gray-400">
                  {/* Call columns */}
                  {viewMode !== 'greeks' && <th className="py-2 px-1 text-right">OI</th>}
                  {viewMode !== 'greeks' && <th className="py-2 px-1 text-right">Chg</th>}
                  {viewMode !== 'oi' && <th className="py-2 px-1 text-right">Vol</th>}
                  {viewMode !== 'oi' && <th className="py-2 px-1 text-right">IV</th>}
                  <th className="py-2 px-1 text-right">LTP</th>
                  {viewMode !== 'oi' && (
                    <>
                      <th className="py-2 px-1 text-right">Δ</th>
                      <th className="py-2 px-1 text-right">Γ</th>
                      <th className="py-2 px-1 text-right">Θ</th>
                      <th className="py-2 px-1 text-right border-r border-gray-700">V</th>
                    </>
                  )}
                  {viewMode === 'oi' && <th className="py-2 px-1 text-right border-r border-gray-700">Chg%</th>}
                  
                  {/* Strike column */}
                  <th className="py-2 px-4 text-center bg-gray-800">Strike</th>
                  
                  {/* Put columns */}
                  {viewMode === 'oi' && <th className="py-2 px-1 text-left border-l border-gray-700">Chg%</th>}
                  {viewMode !== 'oi' && (
                    <>
                      <th className="py-2 px-1 text-left border-l border-gray-700">V</th>
                      <th className="py-2 px-1 text-left">Θ</th>
                      <th className="py-2 px-1 text-left">Γ</th>
                      <th className="py-2 px-1 text-left">Δ</th>
                    </>
                  )}
                  <th className="py-2 px-1 text-left">LTP</th>
                  {viewMode !== 'oi' && <th className="py-2 px-1 text-left">IV</th>}
                  {viewMode !== 'oi' && <th className="py-2 px-1 text-left">Vol</th>}
                  {viewMode !== 'greeks' && <th className="py-2 px-1 text-left">Chg</th>}
                  {viewMode !== 'greeks' && <th className="py-2 px-1 text-left">OI</th>}
                </tr>
              </thead>
              <tbody>
                {getVisibleData().map((row, idx) => {
                  const isATM = row.isATM;
                  const callITM = row.CE?.itm;
                  const putITM = row.PE?.itm;
                  
                  return (
                    <tr 
                      key={row.strikePrice}
                      className={`
                        border-b border-gray-800 hover:bg-gray-700/30 transition-colors
                        ${isATM && highlightATM ? 'bg-yellow-500/10 border-yellow-500/30' : ''}
                      `}
                    >
                      {/* Call side */}
                      <td colSpan={viewMode === 'greeks' ? 7 : viewMode === 'oi' ? 5 : 9}
                          className={`
                            ${callITM ? 'bg-green-900/10' : ''}
                            border-r border-gray-700
                          `}>
                        <div className="flex items-center justify-end gap-1 py-2 px-1">
                          {viewMode !== 'greeks' && (
                            <>
                              <span className="w-16 text-right text-gray-300">{formatNumber(row.CE?.openInterest)}</span>
                              <span className={`w-14 text-right flex items-center justify-end gap-0.5 ${row.CE?.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {getOIChangeIcon(row.CE?.oiChange)}
                                {formatNumber(Math.abs(row.CE?.oiChange || 0))}
                              </span>
                            </>
                          )}
                          {viewMode !== 'oi' && (
                            <>
                              <span className="w-12 text-right text-gray-400">{formatNumber(row.CE?.volume)}</span>
                              <span className="w-10 text-right text-cyan-400">{row.CE?.iv}%</span>
                            </>
                          )}
                          <span className={`w-14 text-right font-medium ${row.CE?.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {row.CE?.ltp?.toFixed(2)}
                          </span>
                          {viewMode !== 'oi' && (
                            <>
                              <span className={`w-10 text-right ${getGreekColor(row.CE?.delta, 'delta')}`}>{row.CE?.delta}</span>
                              <span className="w-12 text-right text-gray-400">{row.CE?.gamma}</span>
                              <span className={`w-10 text-right ${getGreekColor(row.CE?.theta, 'theta')}`}>{row.CE?.theta}</span>
                              <span className="w-10 text-right text-purple-400">{row.CE?.vega}</span>
                            </>
                          )}
                          {viewMode === 'oi' && (
                            <span className={`w-12 text-right ${row.CE?.oiChangePct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.CE?.oiChangePct > 0 ? '+' : ''}{row.CE?.oiChangePct}%
                            </span>
                          )}
                        </div>
                      </td>
                      
                      {/* Strike */}
                      <td className={`
                        py-2 px-4 text-center font-bold
                        ${isATM ? 'bg-yellow-500/20 text-yellow-300' : 'bg-gray-800 text-white'}
                      `}>
                        <div className="flex flex-col items-center">
                          <span>{row.strikePrice}</span>
                          {isATM && <Badge className="mt-0.5 text-[10px] bg-yellow-500/30">ATM</Badge>}
                          <span className="text-[10px] text-gray-500">PCR: {row.strikePCR}</span>
                        </div>
                      </td>
                      
                      {/* Put side */}
                      <td colSpan={viewMode === 'greeks' ? 7 : viewMode === 'oi' ? 5 : 9}
                          className={`
                            ${putITM ? 'bg-red-900/10' : ''}
                            border-l border-gray-700
                          `}>
                        <div className="flex items-center gap-1 py-2 px-1">
                          {viewMode === 'oi' && (
                            <span className={`w-12 text-left ${row.PE?.oiChangePct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.PE?.oiChangePct > 0 ? '+' : ''}{row.PE?.oiChangePct}%
                            </span>
                          )}
                          {viewMode !== 'oi' && (
                            <>
                              <span className="w-10 text-left text-purple-400">{row.PE?.vega}</span>
                              <span className={`w-10 text-left ${getGreekColor(row.PE?.theta, 'theta')}`}>{row.PE?.theta}</span>
                              <span className="w-12 text-left text-gray-400">{row.PE?.gamma}</span>
                              <span className={`w-10 text-left ${getGreekColor(row.PE?.delta, 'delta')}`}>{row.PE?.delta}</span>
                            </>
                          )}
                          <span className={`w-14 text-left font-medium ${row.PE?.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {row.PE?.ltp?.toFixed(2)}
                          </span>
                          {viewMode !== 'oi' && (
                            <>
                              <span className="w-10 text-left text-cyan-400">{row.PE?.iv}%</span>
                              <span className="w-12 text-left text-gray-400">{formatNumber(row.PE?.volume)}</span>
                            </>
                          )}
                          {viewMode !== 'greeks' && (
                            <>
                              <span className={`w-14 text-left flex items-center gap-0.5 ${row.PE?.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {getOIChangeIcon(row.PE?.oiChange)}
                                {formatNumber(Math.abs(row.PE?.oiChange || 0))}
                              </span>
                              <span className="w-16 text-left text-gray-300">{formatNumber(row.PE?.openInterest)}</span>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Max Pain Chart */}
          <Card className="bg-gray-800/50 border-gray-700 mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-400" />
                Max Pain Analysis
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-4 w-4 text-gray-500" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>Max Pain is the strike price where option writers would lose the least money. Price tends to gravitate towards this level at expiry.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-gray-400">Max Pain Strike: </span>
                    <span className="text-2xl font-bold text-purple-400">{chainData.maxPain?.max_pain_strike}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Distance from Spot: </span>
                    <span className={`font-bold ${chainData.maxPain?.max_pain_strike > chainData.spotPrice ? 'text-green-400' : 'text-red-400'}`}>
                      {((chainData.maxPain?.max_pain_strike - chainData.spotPrice) / chainData.spotPrice * 100).toFixed(2)}%
                    </span>
                  </div>
                </div>
                
                {/* Pain Chart Visualization */}
                <div className="h-32 flex items-end gap-0.5">
                  {chainData.maxPain?.chart_data?.slice(
                    Math.max(0, chainData.maxPain.chart_data.findIndex(d => d.strike === chainData.maxPain.max_pain_strike) - 10),
                    chainData.maxPain.chart_data.findIndex(d => d.strike === chainData.maxPain.max_pain_strike) + 11
                  ).map((point, idx) => {
                    const maxPain = Math.max(...chainData.maxPain.chart_data.map(d => d.pain));
                    const height = (point.pain / maxPain) * 100;
                    const isMaxPain = point.strike === chainData.maxPain.max_pain_strike;
                    const isSpot = Math.abs(point.strike - chainData.spotPrice) < chainData.strikeStep / 2;
                    
                    return (
                      <div key={point.strike} className="flex-1 flex flex-col items-center">
                        <div 
                          className={`w-full rounded-t transition-all ${
                            isMaxPain ? 'bg-purple-500' : 
                            isSpot ? 'bg-yellow-500' : 
                            'bg-gray-600'
                          }`}
                          style={{ height: `${height}%` }}
                        />
                        <span className={`text-[9px] mt-1 ${isMaxPain ? 'text-purple-400 font-bold' : isSpot ? 'text-yellow-400' : 'text-gray-500'}`}>
                          {point.strike}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-purple-500 rounded" />
                    <span className="text-gray-400">Max Pain</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-500 rounded" />
                    <span className="text-gray-400">Spot Price</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* OI Summary */}
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-400">
                  <TrendingUp className="h-5 w-5" />
                  Call OI Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total OI</span>
                  <span className="font-bold text-white">{formatNumber(chainData.summary?.totalCallOI)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Volume</span>
                  <span className="font-bold text-white">{formatNumber(chainData.summary?.totalCallVolume)}</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-green-400"
                    style={{ width: `${(chainData.summary?.totalCallOI / (chainData.summary?.totalCallOI + chainData.summary?.totalPutOI)) * 100}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-400">
                  <TrendingDown className="h-5 w-5" />
                  Put OI Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total OI</span>
                  <span className="font-bold text-white">{formatNumber(chainData.summary?.totalPutOI)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Volume</span>
                  <span className="font-bold text-white">{formatNumber(chainData.summary?.totalPutVolume)}</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 to-red-400"
                    style={{ width: `${(chainData.summary?.totalPutOI / (chainData.summary?.totalCallOI + chainData.summary?.totalPutOI)) * 100}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {loading && !chainData && (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-400" />
          <span className="ml-3 text-gray-400">Loading option chain...</span>
        </div>
      )}
    </PageLayout>
  );
}
