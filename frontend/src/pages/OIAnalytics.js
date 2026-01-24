import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity, TrendingUp, TrendingDown, Target, RefreshCw,
  ChevronDown, Info, Zap, Shield, Clock, BarChart2, Eye,
  ArrowUp, ArrowDown, Minus, AlertTriangle, Layers
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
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
import { Progress } from '../components/ui/progress';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const SYMBOLS = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY'];

export default function OIAnalytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get('symbol') || 'NIFTY');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BACKEND_URL}/api/options/oi-analytics/${symbol}`);
      if (!response.ok) throw new Error('Failed to fetch OI analytics');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchData, 60000); // Refresh every minute
    }
    return () => clearInterval(interval);
  }, [autoRefresh, fetchData]);

  const handleSymbolChange = (newSymbol) => {
    setSymbol(newSymbol);
    setSearchParams({ symbol: newSymbol });
  };

  const formatNumber = (num, decimals = 0) => {
    if (num === undefined || num === null) return '-';
    if (Math.abs(num) >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (Math.abs(num) >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (Math.abs(num) >= 1000) return (num / 1000).toFixed(1) + ' K';
    return num.toFixed(decimals);
  };

  const getBuildupColor = (buildup) => {
    switch (buildup) {
      case 'Long Buildup': return 'text-green-400 bg-green-500/10';
      case 'Short Buildup': return 'text-red-400 bg-red-500/10';
      case 'Long Unwinding': return 'text-orange-400 bg-orange-500/10';
      case 'Short Covering': return 'text-blue-400 bg-blue-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  const getBuildupIcon = (buildup) => {
    switch (buildup) {
      case 'Long Buildup': return <TrendingUp className="h-3 w-3" />;
      case 'Short Buildup': return <TrendingDown className="h-3 w-3" />;
      case 'Long Unwinding': return <ArrowDown className="h-3 w-3" />;
      case 'Short Covering': return <ArrowUp className="h-3 w-3" />;
      default: return <Minus className="h-3 w-3" />;
    }
  };

  // Chart dimensions
  const chartWidth = 700;
  const chartHeight = 200;
  const padding = { top: 20, right: 30, bottom: 30, left: 50 };

  return (
    <PageLayout 
      title="OI Analytics" 
      subtitle="Advanced Open Interest Analysis Dashboard"
      icon={<BarChart2 className="h-7 w-7 text-cyan-400" />}
    >
      {/* Header Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Index:</span>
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
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {data && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Spot Price</div>
                <div className="text-xl font-bold text-white">₹{data.spotPrice?.toLocaleString()}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">PCR (OI)</div>
                <div className={`text-xl font-bold ${data.summary?.pcrOI > 1 ? 'text-green-400' : 'text-red-400'}`}>
                  {data.summary?.pcrOI}
                </div>
                <div className="text-[10px] text-gray-500">{data.summary?.pcrOI > 1 ? 'Bullish' : 'Bearish'}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Immediate Support</div>
                <div className="text-xl font-bold text-green-400">{data.supportResistance?.immediateSupport}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Immediate Resistance</div>
                <div className="text-xl font-bold text-red-400">{data.supportResistance?.immediateResistance}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">Max Pain</div>
                <div className="text-xl font-bold text-purple-400">{data.maxPain?.max_pain_strike}</div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-4">
                <div className="text-xs text-gray-400 mb-1">ATM IV</div>
                <div className="text-xl font-bold text-cyan-400">{data.summary?.atmIV}%</div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="bg-gray-800">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="buildup">OI Buildup</TabsTrigger>
              <TabsTrigger value="spurts">OI Spurts</TabsTrigger>
              <TabsTrigger value="iv">IV Analysis</TabsTrigger>
              <TabsTrigger value="pcr">PCR Trend</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Support/Resistance Visualization */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-yellow-400" />
                    Support & Resistance Levels
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative h-20 bg-gray-900 rounded-lg overflow-hidden">
                    {/* Price range visualization */}
                    <div className="absolute inset-0 flex items-center">
                      {/* Support levels */}
                      {data.supportResistance?.supportLevels?.map((level, idx) => {
                        const pos = ((level.strike - data.spotPrice * 0.95) / (data.spotPrice * 0.1)) * 100;
                        return (
                          <div
                            key={`support-${idx}`}
                            className="absolute bottom-0 h-full flex flex-col justify-end items-center"
                            style={{ left: `${Math.max(0, Math.min(100, pos))}%` }}
                          >
                            <div 
                              className="w-1 bg-green-500 rounded-t"
                              style={{ height: `${Math.min(100, (level.putOI / data.summary.totalPutOI) * 500)}%` }}
                            />
                            <span className="text-[9px] text-green-400 mt-1">{level.strike}</span>
                          </div>
                        );
                      })}
                      
                      {/* Resistance levels */}
                      {data.supportResistance?.resistanceLevels?.map((level, idx) => {
                        const pos = ((level.strike - data.spotPrice * 0.95) / (data.spotPrice * 0.1)) * 100;
                        return (
                          <div
                            key={`resistance-${idx}`}
                            className="absolute top-0 h-full flex flex-col items-center"
                            style={{ left: `${Math.max(0, Math.min(100, pos))}%` }}
                          >
                            <div 
                              className="w-1 bg-red-500 rounded-b"
                              style={{ height: `${Math.min(100, (level.callOI / data.summary.totalCallOI) * 500)}%` }}
                            />
                            <span className="text-[9px] text-red-400">{level.strike}</span>
                          </div>
                        );
                      })}
                      
                      {/* Spot price */}
                      <div
                        className="absolute h-full w-0.5 bg-yellow-400"
                        style={{ left: '50%' }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-gray-500">
                    <span>Support Zone</span>
                    <span className="text-yellow-400">Spot: {data.spotPrice}</span>
                    <span>Resistance Zone</span>
                  </div>
                </CardContent>
              </Card>

              {/* Cumulative OI Chart */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart2 className="h-5 w-5 text-blue-400" />
                    Cumulative OI Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
                      return (
                        <line 
                          key={i}
                          x1={padding.left} 
                          y1={y} 
                          x2={chartWidth - padding.right} 
                          y2={y}
                          stroke="#374151" 
                          strokeDasharray="4"
                        />
                      );
                    })}
                    
                    {/* Call OI bars */}
                    {data.cumulativeOI?.map((d, idx) => {
                      const maxOI = Math.max(...data.cumulativeOI.map(x => Math.max(x.cumulativeCallOI, x.cumulativePutOI)));
                      const barWidth = (chartWidth - padding.left - padding.right) / data.cumulativeOI.length - 2;
                      const x = padding.left + idx * ((chartWidth - padding.left - padding.right) / data.cumulativeOI.length);
                      const callHeight = (d.cumulativeCallOI / maxOI) * (chartHeight - padding.top - padding.bottom);
                      const putHeight = (d.cumulativePutOI / maxOI) * (chartHeight - padding.top - padding.bottom);
                      const isATM = d.strike === data.atmStrike;
                      
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y={chartHeight - padding.bottom - callHeight}
                            width={barWidth / 2 - 1}
                            height={callHeight}
                            fill={isATM ? '#fbbf24' : '#22c55e'}
                            opacity={0.7}
                          />
                          <rect
                            x={x + barWidth / 2}
                            y={chartHeight - padding.bottom - putHeight}
                            width={barWidth / 2 - 1}
                            height={putHeight}
                            fill={isATM ? '#f97316' : '#ef4444'}
                            opacity={0.7}
                          />
                          {idx % 5 === 0 && (
                            <text
                              x={x + barWidth / 2}
                              y={chartHeight - 5}
                              textAnchor="middle"
                              className="text-[9px] fill-gray-400"
                            >
                              {d.strike}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex items-center justify-center gap-6 mt-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded" />
                      <span className="text-gray-400">Call OI</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded" />
                      <span className="text-gray-400">Put OI</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* OI Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-green-400">Call OI Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Call OI</span>
                      <span className="font-bold">{formatNumber(data.summary?.totalCallOI)}</span>
                    </div>
                    <Progress 
                      value={(data.summary?.totalCallOI / (data.summary?.totalCallOI + data.summary?.totalPutOI)) * 100}
                      className="h-2"
                    />
                    <div className="text-sm text-gray-400">
                      <span className="text-green-400 font-medium">Max Call OI at {data.supportResistance?.immediateResistance}</span>
                      <p className="text-xs mt-1">Strong resistance - writers don't expect price to cross</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-red-400">Put OI Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Put OI</span>
                      <span className="font-bold">{formatNumber(data.summary?.totalPutOI)}</span>
                    </div>
                    <Progress 
                      value={(data.summary?.totalPutOI / (data.summary?.totalCallOI + data.summary?.totalPutOI)) * 100}
                      className="h-2 [&>div]:bg-red-500"
                    />
                    <div className="text-sm text-gray-400">
                      <span className="text-red-400 font-medium">Max Put OI at {data.supportResistance?.immediateSupport}</span>
                      <p className="text-xs mt-1">Strong support - writers don't expect price to fall below</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* OI Buildup Tab */}
            <TabsContent value="buildup" className="space-y-4">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>OI Buildup / Unwinding Analysis</CardTitle>
                  <CardDescription>Identify long/short buildup and unwinding at each strike</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="py-2 px-3 text-left text-gray-400">Strike</th>
                          <th className="py-2 px-3 text-center text-green-400" colSpan={4}>CALLS</th>
                          <th className="py-2 px-3 text-center text-red-400" colSpan={4}>PUTS</th>
                          <th className="py-2 px-3 text-right text-gray-400">PCR</th>
                        </tr>
                        <tr className="border-b border-gray-700 text-xs">
                          <th className="py-2 px-3"></th>
                          <th className="py-2 px-3 text-right">OI</th>
                          <th className="py-2 px-3 text-right">Change</th>
                          <th className="py-2 px-3 text-right">LTP</th>
                          <th className="py-2 px-3 text-center">Buildup</th>
                          <th className="py-2 px-3 text-center">Buildup</th>
                          <th className="py-2 px-3 text-left">LTP</th>
                          <th className="py-2 px-3 text-left">Change</th>
                          <th className="py-2 px-3 text-left">OI</th>
                          <th className="py-2 px-3"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.oiAnalysis?.slice(
                          Math.max(0, data.oiAnalysis.findIndex(d => d.isATM) - 10),
                          data.oiAnalysis.findIndex(d => d.isATM) + 11
                        ).map((row, idx) => (
                          <tr 
                            key={row.strike}
                            className={`border-b border-gray-800 ${row.isATM ? 'bg-yellow-500/10' : ''}`}
                          >
                            <td className={`py-2 px-3 font-bold ${row.isATM ? 'text-yellow-400' : 'text-white'}`}>
                              {row.strike}
                              {row.isATM && <Badge className="ml-2 text-[10px]">ATM</Badge>}
                            </td>
                            <td className="py-2 px-3 text-right text-gray-300">{formatNumber(row.call.oi)}</td>
                            <td className={`py-2 px-3 text-right ${row.call.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.call.oiChange > 0 ? '+' : ''}{formatNumber(row.call.oiChange)}
                            </td>
                            <td className="py-2 px-3 text-right text-gray-300">₹{row.call.ltp}</td>
                            <td className="py-2 px-3 text-center">
                              <Badge className={`text-[10px] ${getBuildupColor(row.call.buildup)}`}>
                                {getBuildupIcon(row.call.buildup)}
                                <span className="ml-1">{row.call.buildup}</span>
                              </Badge>
                            </td>
                            <td className="py-2 px-3 text-center">
                              <Badge className={`text-[10px] ${getBuildupColor(row.put.buildup)}`}>
                                {getBuildupIcon(row.put.buildup)}
                                <span className="ml-1">{row.put.buildup}</span>
                              </Badge>
                            </td>
                            <td className="py-2 px-3 text-left text-gray-300">₹{row.put.ltp}</td>
                            <td className={`py-2 px-3 text-left ${row.put.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.put.oiChange > 0 ? '+' : ''}{formatNumber(row.put.oiChange)}
                            </td>
                            <td className="py-2 px-3 text-left text-gray-300">{formatNumber(row.put.oi)}</td>
                            <td className={`py-2 px-3 text-right font-medium ${row.strikePCR > 1 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.strikePCR}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Buildup Legend */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                      <div className="flex items-center gap-2 text-green-400 font-medium mb-1">
                        <TrendingUp className="h-4 w-4" /> Long Buildup
                      </div>
                      <p className="text-xs text-gray-400">OI ↑ + Price ↑ = Bullish</p>
                    </div>
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                      <div className="flex items-center gap-2 text-red-400 font-medium mb-1">
                        <TrendingDown className="h-4 w-4" /> Short Buildup
                      </div>
                      <p className="text-xs text-gray-400">OI ↑ + Price ↓ = Bearish</p>
                    </div>
                    <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                      <div className="flex items-center gap-2 text-orange-400 font-medium mb-1">
                        <ArrowDown className="h-4 w-4" /> Long Unwinding
                      </div>
                      <p className="text-xs text-gray-400">OI ↓ + Price ↓ = Weak</p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <div className="flex items-center gap-2 text-blue-400 font-medium mb-1">
                        <ArrowUp className="h-4 w-4" /> Short Covering
                      </div>
                      <p className="text-xs text-gray-400">OI ↓ + Price ↑ = Rally</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* OI Spurts Tab */}
            <TabsContent value="spurts" className="space-y-4">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    OI Spurts Scanner
                  </CardTitle>
                  <CardDescription>Strikes with unusual OI changes ({">"} 10%)</CardDescription>
                </CardHeader>
                <CardContent>
                  {data.oiSpurts?.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-4">
                      {data.oiSpurts.map((spurt, idx) => (
                        <div 
                          key={idx}
                          className={`p-4 rounded-lg border ${
                            spurt.signal === 'Resistance' ? 'border-red-500/30 bg-red-500/5' :
                            spurt.signal === 'Support' ? 'border-green-500/30 bg-green-500/5' :
                            'border-gray-700 bg-gray-800/50'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant={spurt.type === 'Call' ? 'default' : 'destructive'}>
                              {spurt.type}
                            </Badge>
                            <Badge className={spurt.signal === 'Resistance' ? 'bg-red-500/20 text-red-400' : spurt.signal === 'Support' ? 'bg-green-500/20 text-green-400' : ''}>
                              {spurt.signal}
                            </Badge>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-white">{spurt.strike}</span>
                            <span className={`text-sm font-medium ${spurt.oiChangePct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {spurt.oiChangePct > 0 ? '+' : ''}{spurt.oiChangePct}%
                            </span>
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            OI Change: {formatNumber(spurt.oiChange)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No significant OI spurts detected</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* IV Analysis Tab */}
            <TabsContent value="iv" className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardContent className="p-4">
                    <div className="text-xs text-gray-400 mb-1">Avg Call IV (OTM)</div>
                    <div className="text-2xl font-bold text-green-400">{data.ivAnalysis?.avgCallIV}%</div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardContent className="p-4">
                    <div className="text-xs text-gray-400 mb-1">Avg Put IV (OTM)</div>
                    <div className="text-2xl font-bold text-red-400">{data.ivAnalysis?.avgPutIV}%</div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardContent className="p-4">
                    <div className="text-xs text-gray-400 mb-1">IV Skew</div>
                    <div className={`text-xl font-bold ${
                      data.ivAnalysis?.skewDirection === 'Put Skew' ? 'text-red-400' : 
                      data.ivAnalysis?.skewDirection === 'Call Skew' ? 'text-green-400' : 
                      'text-gray-400'
                    }`}>
                      {data.ivAnalysis?.skewDirection}
                    </div>
                    <div className="text-xs text-gray-500">Magnitude: {data.ivAnalysis?.skewMagnitude}%</div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>IV Smile / Skew Chart</CardTitle>
                </CardHeader>
                <CardContent>
                  <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
                      return (
                        <line 
                          key={i}
                          x1={padding.left} 
                          y1={y} 
                          x2={chartWidth - padding.right} 
                          y2={y}
                          stroke="#374151" 
                          strokeDasharray="4"
                        />
                      );
                    })}
                    
                    {/* ATM line */}
                    {(() => {
                      const atmIdx = data.ivAnalysis?.data?.findIndex(d => d.strike === data.atmStrike);
                      if (atmIdx === undefined || atmIdx === -1) return null;
                      const x = padding.left + (atmIdx / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                      return (
                        <line
                          x1={x}
                          y1={padding.top}
                          x2={x}
                          y2={chartHeight - padding.bottom}
                          stroke="#fbbf24"
                          strokeDasharray="4"
                        />
                      );
                    })()}
                    
                    {/* Call IV line */}
                    <path
                      d={data.ivAnalysis?.data?.map((d, i) => {
                        const x = padding.left + (i / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                        const maxIV = Math.max(...data.ivAnalysis.data.map(x => Math.max(x.callIV, x.putIV)));
                        const minIV = Math.min(...data.ivAnalysis.data.map(x => Math.min(x.callIV, x.putIV)));
                        const y = padding.top + ((maxIV - d.callIV) / (maxIV - minIV || 1)) * (chartHeight - padding.top - padding.bottom);
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="2"
                    />
                    
                    {/* Put IV line */}
                    <path
                      d={data.ivAnalysis?.data?.map((d, i) => {
                        const x = padding.left + (i / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                        const maxIV = Math.max(...data.ivAnalysis.data.map(x => Math.max(x.callIV, x.putIV)));
                        const minIV = Math.min(...data.ivAnalysis.data.map(x => Math.min(x.callIV, x.putIV)));
                        const y = padding.top + ((maxIV - d.putIV) / (maxIV - minIV || 1)) * (chartHeight - padding.top - padding.bottom);
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                    />
                    
                    {/* X-axis labels */}
                    {data.ivAnalysis?.data?.filter((_, i) => i % 5 === 0).map((d, i) => {
                      const idx = data.ivAnalysis.data.indexOf(d);
                      const x = padding.left + (idx / (data.ivAnalysis.data.length - 1)) * (chartWidth - padding.left - padding.right);
                      return (
                        <text
                          key={i}
                          x={x}
                          y={chartHeight - 5}
                          textAnchor="middle"
                          className="text-[9px] fill-gray-400"
                        >
                          {d.strike}
                        </text>
                      );
                    })}
                  </svg>
                  <div className="flex items-center justify-center gap-6 mt-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-0.5 bg-green-500" />
                      <span className="text-gray-400">Call IV</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-0.5 bg-red-500" />
                      <span className="text-gray-400">Put IV</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-0.5 h-4 bg-yellow-400" />
                      <span className="text-gray-400">ATM</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* PCR Trend Tab */}
            <TabsContent value="pcr" className="space-y-4">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>PCR Trend (Hourly)</CardTitle>
                </CardHeader>
                <CardContent>
                  <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                      const y = padding.top + ratio * (chartHeight - padding.top - padding.bottom);
                      return (
                        <g key={i}>
                          <line 
                            x1={padding.left} 
                            y1={y} 
                            x2={chartWidth - padding.right} 
                            y2={y}
                            stroke="#374151" 
                            strokeDasharray="4"
                          />
                        </g>
                      );
                    })}
                    
                    {/* PCR = 1 line */}
                    {(() => {
                      const pcrValues = data.pcrTrend?.map(d => d.pcr) || [1];
                      const maxPCR = Math.max(...pcrValues, 1.5);
                      const minPCR = Math.min(...pcrValues, 0.5);
                      const y = padding.top + ((maxPCR - 1) / (maxPCR - minPCR)) * (chartHeight - padding.top - padding.bottom);
                      return (
                        <line
                          x1={padding.left}
                          y1={y}
                          x2={chartWidth - padding.right}
                          y2={y}
                          stroke="#6b7280"
                          strokeWidth="2"
                        />
                      );
                    })()}
                    
                    {/* PCR line */}
                    <path
                      d={data.pcrTrend?.map((d, i) => {
                        const x = padding.left + (i / (data.pcrTrend.length - 1)) * (chartWidth - padding.left - padding.right);
                        const pcrValues = data.pcrTrend.map(d => d.pcr);
                        const maxPCR = Math.max(...pcrValues, 1.5);
                        const minPCR = Math.min(...pcrValues, 0.5);
                        const y = padding.top + ((maxPCR - d.pcr) / (maxPCR - minPCR)) * (chartHeight - padding.top - padding.bottom);
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="2"
                    />
                    
                    {/* Data points */}
                    {data.pcrTrend?.map((d, i) => {
                      const x = padding.left + (i / (data.pcrTrend.length - 1)) * (chartWidth - padding.left - padding.right);
                      const pcrValues = data.pcrTrend.map(d => d.pcr);
                      const maxPCR = Math.max(...pcrValues, 1.5);
                      const minPCR = Math.min(...pcrValues, 0.5);
                      const y = padding.top + ((maxPCR - d.pcr) / (maxPCR - minPCR)) * (chartHeight - padding.top - padding.bottom);
                      return (
                        <g key={i}>
                          <circle cx={x} cy={y} r="4" fill={d.pcr > 1 ? '#22c55e' : '#ef4444'} />
                          <text x={x} y={chartHeight - 5} textAnchor="middle" className="text-[9px] fill-gray-400">
                            {d.time}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full" />
                      <span className="text-gray-400">PCR {">"} 1 (Bullish)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full" />
                      <span className="text-gray-400">PCR {"<"} 1 (Bearish)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* PCR Table */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle>Hourly PCR Data</CardTitle>
                </CardHeader>
                <CardContent>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="py-2 px-3 text-left text-gray-400">Time</th>
                        <th className="py-2 px-3 text-right text-gray-400">PCR</th>
                        <th className="py-2 px-3 text-right text-gray-400">Call OI</th>
                        <th className="py-2 px-3 text-right text-gray-400">Put OI</th>
                        <th className="py-2 px-3 text-center text-gray-400">Sentiment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.pcrTrend?.map((row, idx) => (
                        <tr key={idx} className="border-b border-gray-800">
                          <td className="py-2 px-3 text-white">{row.time}</td>
                          <td className={`py-2 px-3 text-right font-bold ${row.pcr > 1 ? 'text-green-400' : 'text-red-400'}`}>
                            {row.pcr}
                          </td>
                          <td className="py-2 px-3 text-right text-gray-300">{formatNumber(row.callOI)}</td>
                          <td className="py-2 px-3 text-right text-gray-300">{formatNumber(row.putOI)}</td>
                          <td className="py-2 px-3 text-center">
                            <Badge className={row.pcr > 1 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                              {row.pcr > 1 ? 'Bullish' : 'Bearish'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}

      {loading && !data && (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-400" />
          <span className="ml-3 text-gray-400">Loading OI analytics...</span>
        </div>
      )}
    </PageLayout>
  );
}
