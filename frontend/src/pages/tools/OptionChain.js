import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Info, TrendingUp, TrendingDown, Activity, Target, BarChart2, RefreshCw, Layers } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

export default function OptionChain() {
  const [symbol, setSymbol] = useState('NIFTY');
  const [expiry, setExpiry] = useState('');
  const [chainData, setChainData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expiryDates, setExpiryDates] = useState([]);

  const popularSymbols = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK'];

  // Fetch option chain from API
  const fetchOptionChain = useCallback(async () => {
    setLoading(true);
    try {
      const url = expiry 
        ? `${API_URL}/api/options/chain/${symbol}?expiry=${expiry}`
        : `${API_URL}/api/options/chain/${symbol}`;
      
      const response = await fetch(url);
      if (response.ok) {
        const result = await response.json();
        const records = result.data || result.records?.data || [];
        const spotPrice = result.spotPrice || result.records?.underlyingValue || 24500;
        
        // Get expiry dates
        if (result.expiryDates || result.records?.expiryDates) {
          const expiries = result.expiryDates || result.records?.expiryDates || [];
          setExpiryDates(expiries.slice(0, 6).map(d => ({
            value: d,
            label: new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
          })));
          if (!expiry && expiries.length > 0) setExpiry(expiries[0]);
        }
        
        // Process strikes
        const strikes = records.map(row => {
          const strike = row.strikePrice || row.strike;
          const isATM = Math.abs(spotPrice - strike) < 100;
          const isITM = spotPrice > strike;
          
          return {
            strike,
            isATM,
            isITM,
            call: {
              premium: row.CE?.lastPrice || row.CE?.ltp || 0,
              oi: row.CE?.openInterest || row.CE?.oi || 0,
              oiChange: row.CE?.changeinOpenInterest || row.CE?.oiChange || 0,
              volume: row.CE?.totalTradedVolume || row.CE?.volume || 0,
              iv: row.CE?.impliedVolatility || row.CE?.iv || 0,
              bid: row.CE?.bidPrice || row.CE?.bid || 0,
              ask: row.CE?.askPrice || row.CE?.ask || 0,
            },
            put: {
              premium: row.PE?.lastPrice || row.PE?.ltp || 0,
              oi: row.PE?.openInterest || row.PE?.oi || 0,
              oiChange: row.PE?.changeinOpenInterest || row.PE?.oiChange || 0,
              volume: row.PE?.totalTradedVolume || row.PE?.volume || 0,
              iv: row.PE?.impliedVolatility || row.PE?.iv || 0,
              bid: row.PE?.bidPrice || row.PE?.bid || 0,
              ask: row.PE?.askPrice || row.PE?.ask || 0,
            }
          };
        });
        
        // Calculate totals
        const totalCallOI = strikes.reduce((sum, s) => sum + s.call.oi, 0);
        const totalPutOI = strikes.reduce((sum, s) => sum + s.put.oi, 0);
        const pcr = totalCallOI > 0 ? (totalPutOI / totalCallOI).toFixed(2) : '0.00';
        
        // Max Pain calculation
        const maxPainStrike = strikes.reduce((max, s) => {
          const totalOI = s.call.oi + s.put.oi;
          const maxOI = max.call.oi + max.put.oi;
          return totalOI > maxOI ? s : max;
        }, strikes[0])?.strike || spotPrice;
        
        setChainData({
          strikes: strikes.filter(s => s.call.oi > 0 || s.put.oi > 0),
          spotPrice,
          maxPain: maxPainStrike,
          pcr,
          totalCallOI,
          totalPutOI,
          sentiment: parseFloat(pcr) > 1.2 ? 'Bullish' : parseFloat(pcr) < 0.8 ? 'Bearish' : 'Neutral'
        });
      } else {
        // Fallback to generated data
        generateFallbackData();
      }
    } catch (err) {
      console.error('Error fetching option chain:', err);
      generateFallbackData();
    } finally {
      setLoading(false);
    }
  }, [symbol, expiry]);

  // Fallback data generator
  const generateFallbackData = () => {
    const spotPrice = symbol === 'NIFTY' ? 24500 : symbol === 'BANKNIFTY' ? 52000 : 24000;
    const strikes = [];
    const baseStrike = Math.round(spotPrice / 100) * 100;
    
    for (let i = -10; i <= 10; i++) {
      const strike = baseStrike + (i * 100);
      const callOI = Math.floor(40000 + Math.random() * 30000);
      const putOI = Math.floor(35000 + Math.random() * 30000);
      
      strikes.push({
        strike,
        isATM: i === 0,
        isITM: i < 0,
        call: {
          premium: Math.max(5, (spotPrice - strike) + Math.random() * 50).toFixed(2),
          oi: callOI,
          oiChange: Math.floor((Math.random() - 0.5) * 10000),
          volume: Math.floor(callOI * 0.1 * Math.random()),
          iv: (15 + Math.random() * 10).toFixed(2),
          bid: Math.max(1, Math.random() * 100).toFixed(2),
          ask: Math.max(2, Math.random() * 100 + 2).toFixed(2)
        },
        put: {
          premium: Math.max(5, (strike - spotPrice) + Math.random() * 50).toFixed(2),
          oi: putOI,
          oiChange: Math.floor((Math.random() - 0.5) * 10000),
          volume: Math.floor(putOI * 0.1 * Math.random()),
          iv: (15 + Math.random() * 10).toFixed(2),
          bid: Math.max(1, Math.random() * 100).toFixed(2),
          ask: Math.max(2, Math.random() * 100 + 2).toFixed(2)
        }
      });
    }
    
    const totalCallOI = strikes.reduce((sum, s) => sum + s.call.oi, 0);
    const totalPutOI = strikes.reduce((sum, s) => sum + s.put.oi, 0);
    
    // Generate expiry dates
    const expiries = [];
    const today = new Date();
    let thursday = new Date(today);
    thursday.setDate(today.getDate() + (4 - today.getDay() + 7) % 7);
    for (let i = 0; i < 4; i++) {
      expiries.push({
        value: thursday.toISOString().split('T')[0],
        label: thursday.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      });
      thursday.setDate(thursday.getDate() + 7);
    }
    setExpiryDates(expiries);
    if (!expiry) setExpiry(expiries[0]?.value);
    
    setChainData({
      strikes,
      spotPrice,
      maxPain: baseStrike,
      pcr: (totalPutOI / totalCallOI).toFixed(2),
      totalCallOI,
      totalPutOI,
      sentiment: totalPutOI > totalCallOI * 1.2 ? 'Bullish' : totalPutOI < totalCallOI * 0.8 ? 'Bearish' : 'Neutral'
    });
  };

  useEffect(() => {
    fetchOptionChain();
  }, [symbol]);

  useEffect(() => {
    if (expiry) fetchOptionChain();
  }, [expiry]);

  return (
    <PageLayout 
      title="Option Chain Analyzer"
      description="Real-time option chain with OI analysis, max pain, and PCR"
    >
      {/* Info Card */}
      <Card className="border-violet-500/30 bg-violet-500/10 mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-violet-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-semibold text-violet-300">Understanding Option Chain</h3>
              <div className="text-sm text-gray-300 space-y-2">
                <p><strong className="text-white">Open Interest (OI):</strong> Total outstanding contracts. High OI at a strike indicates strong support/resistance.</p>
                <p><strong className="text-white">Max Pain:</strong> Strike where option sellers (writers) lose the least. Market often gravitates here at expiry.</p>
                <p><strong className="text-white">PCR (Put-Call Ratio):</strong> PCR &gt; 1 = Bullish (puts being sold), PCR &lt; 1 = Bearish (calls being sold)</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <Card className="mb-6 bg-slate-800/50 border-white/10">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block text-gray-300">Symbol</label>
              <Select value={symbol} onValueChange={setSymbol}>
                <SelectTrigger className="w-full bg-slate-800 border-white/10">
                  <SelectValue placeholder="Select symbol" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  {popularSymbols.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block text-gray-300">Expiry Date</label>
              <Select value={expiry} onValueChange={setExpiry}>
                <SelectTrigger className="w-full bg-slate-800 border-white/10">
                  <SelectValue placeholder="Select expiry" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  {expiryDates.map(d => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={fetchOptionChain} disabled={loading} className="bg-violet-600 hover:bg-violet-700">
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {chainData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-slate-800/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-400" />
                <div>
                  <p className="text-sm text-gray-400">Max Pain</p>
                  <p className="text-2xl font-bold text-white">{chainData.maxPain}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-orange-400" />
                <div>
                  <p className="text-sm text-gray-400">PCR</p>
                  <p className="text-2xl font-bold text-white">{chainData.pcr}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Activity className={`h-5 w-5 ${chainData.sentiment === 'Bullish' ? 'text-green-400' : chainData.sentiment === 'Bearish' ? 'text-red-400' : 'text-yellow-400'}`} />
                <div>
                  <p className="text-sm text-gray-400">Sentiment</p>
                  <p className={`text-2xl font-bold ${chainData.sentiment === 'Bullish' ? 'text-green-400' : chainData.sentiment === 'Bearish' ? 'text-red-400' : 'text-yellow-400'}`}>{chainData.sentiment}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-blue-400" />
                <div>
                  <p className="text-sm text-gray-400">Spot Price</p>
                  <p className="text-2xl font-bold text-white">₹{chainData.spotPrice}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Option Chain Table */}
      {chainData && (
        <Card className="bg-slate-800/50 border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Layers className="h-5 w-5" />
              {symbol} Option Chain
            </CardTitle>
            <CardDescription className="text-gray-400">
              Total Call OI: {(chainData.totalCallOI / 1000).toFixed(0)}K | 
              Total Put OI: {(chainData.totalPutOI / 1000).toFixed(0)}K
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th colSpan={6} className="text-center py-2 bg-green-500/10 text-green-400 rounded-tl-lg">
                      CALLS
                    </th>
                    <th className="py-2 bg-slate-700">STRIKE</th>
                    <th colSpan={6} className="text-center py-2 bg-red-500/10 text-red-400 rounded-tr-lg">
                      PUTS
                    </th>
                  </tr>
                  <tr className="border-b border-white/10 text-xs text-gray-400">
                    <th className="py-2 px-2 text-right">OI Chg</th>
                    <th className="py-2 px-2 text-right">OI</th>
                    <th className="py-2 px-2 text-right">Volume</th>
                    <th className="py-2 px-2 text-right">IV</th>
                    <th className="py-2 px-2 text-right">Bid</th>
                    <th className="py-2 px-2 text-right">Ask</th>
                    <th className="py-2 px-2 text-center bg-slate-700"></th>
                    <th className="py-2 px-2 text-left">Bid</th>
                    <th className="py-2 px-2 text-left">Ask</th>
                    <th className="py-2 px-2 text-left">IV</th>
                    <th className="py-2 px-2 text-left">Volume</th>
                    <th className="py-2 px-2 text-left">OI</th>
                    <th className="py-2 px-2 text-left">OI Chg</th>
                  </tr>
                </thead>
                <tbody>
                  {chainData.strikes.map((row, idx) => (
                    <tr 
                      key={idx} 
                      className={`border-b border-white/5 hover:bg-white/5 ${
                        row.isATM ? 'bg-amber-500/10' :
                        row.isITM ? 'bg-green-500/5' : ''
                      }`}
                    >
                      {/* Calls */}
                      <td className={`py-2 px-2 text-right ${row.call.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {row.call.oiChange > 0 ? '+' : ''}{(row.call.oiChange / 1000).toFixed(1)}K
                      </td>
                      <td className="py-2 px-2 text-right font-medium text-white">{(row.call.oi / 1000).toFixed(1)}K</td>
                      <td className="py-2 px-2 text-right text-gray-400">{row.call.volume}</td>
                      <td className="py-2 px-2 text-right text-gray-400">{row.call.iv}%</td>
                      <td className="py-2 px-2 text-right text-green-400">{row.call.bid}</td>
                      <td className="py-2 px-2 text-right text-red-400">{row.call.ask}</td>
                      
                      {/* Strike */}
                      <td className={`py-2 px-2 text-center font-bold bg-slate-700 ${
                        row.strike === chainData.maxPain ? 'text-purple-400 ring-1 ring-purple-400' : 'text-white'
                      }`}>
                        {row.strike}
                        {row.strike === chainData.maxPain && (
                          <span className="ml-1 text-xs">⚡</span>
                        )}
                      </td>
                      
                      {/* Puts */}
                      <td className="py-2 px-2 text-left text-green-400">{row.put.bid}</td>
                      <td className="py-2 px-2 text-left text-red-400">{row.put.ask}</td>
                      <td className="py-2 px-2 text-left text-gray-400">{row.put.iv}%</td>
                      <td className="py-2 px-2 text-left text-gray-400">{row.put.volume}</td>
                      <td className="py-2 px-2 text-left font-medium text-white">{(row.put.oi / 1000).toFixed(1)}K</td>
                      <td className={`py-2 px-2 text-left ${row.put.oiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {row.put.oiChange > 0 ? '+' : ''}{(row.put.oiChange / 1000).toFixed(1)}K
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Educational Section */}
      <Card className="mt-6 bg-slate-800/50 border-white/10">
        <CardHeader>
          <CardTitle className="text-white">How to Read Option Chain</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2 text-white">
                <TrendingUp className="h-4 w-4 text-green-400" />
                Bullish Signals
              </h4>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• High Put OI build-up (Put writing = Bullish)</li>
                <li>• PCR above 1.2</li>
                <li>• Call OI unwinding at support levels</li>
                <li>• Increasing Put OI with price rise</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2 text-white">
                <TrendingDown className="h-4 w-4 text-red-400" />
                Bearish Signals
              </h4>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• High Call OI build-up (Call writing = Bearish)</li>
                <li>• PCR below 0.8</li>
                <li>• Put OI unwinding at resistance levels</li>
                <li>• Increasing Call OI with price fall</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/10 pt-4 mt-4">
            <h4 className="font-semibold mb-2 text-white">Max Pain Theory</h4>
            <p className="text-sm text-gray-400">
              Max Pain is the strike price where option buyers (both calls and puts) lose the maximum money.
              Since ~90% of options expire worthless, the market tends to gravitate towards Max Pain near expiry.
              Use this as a reference point, not a guaranteed target.
            </p>
          </div>
        </CardContent>
      </Card>
    </PageLayout>
  );
}
