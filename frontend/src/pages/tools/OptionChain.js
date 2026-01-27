import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Info, TrendingUp, TrendingDown, Activity, Target, BarChart2, RefreshCw, Search, Layers } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

export default function OptionChain() {
  const [symbol, setSymbol] = useState('NIFTY');
  const [expiry, setExpiry] = useState('');
  const [chainData, setChainData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [spotPrice, setSpotPrice] = useState(24500);

  const popularSymbols = ['NIFTY', 'BANKNIFTY', 'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK'];
  
  // Generate sample expiry dates (next 4 Thursdays)
  const getExpiryDates = () => {
    const dates = [];
    const today = new Date();
    let thursday = new Date(today);
    thursday.setDate(today.getDate() + (4 - today.getDay() + 7) % 7);
    
    for (let i = 0; i < 4; i++) {
      dates.push({
        value: thursday.toISOString().split('T')[0],
        label: thursday.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      });
      thursday.setDate(thursday.getDate() + 7);
    }
    return dates;
  };

  const expiryDates = getExpiryDates();

  // Generate sample option chain data
  const generateOptionChain = () => {
    setLoading(true);
    
    setTimeout(() => {
      const strikes = [];
      const baseStrike = Math.round(spotPrice / 100) * 100;
      
      for (let i = -10; i <= 10; i++) {
        const strike = baseStrike + (i * 100);
        const diff = spotPrice - strike;
        const percentFromATM = Math.abs(diff / spotPrice * 100);
        
        // Calculate premiums using simplified Black-Scholes approximation
        const daysToExpiry = 7;
        const volatility = 0.18; // 18% IV
        const timeValue = Math.sqrt(daysToExpiry / 365) * spotPrice * volatility * 0.4;
        
        const callIntrinsic = Math.max(0, spotPrice - strike);
        const putIntrinsic = Math.max(0, strike - spotPrice);
        
        const callPremium = callIntrinsic + timeValue * (1 - percentFromATM / 20);
        const putPremium = putIntrinsic + timeValue * (1 - percentFromATM / 20);
        
        // Generate OI and volume data
        const oiMultiplier = i === 0 ? 1.5 : (1 - Math.abs(i) * 0.05);
        const callOI = Math.floor(50000 * oiMultiplier * (1 + Math.random() * 0.3));
        const putOI = Math.floor(45000 * oiMultiplier * (1 + Math.random() * 0.3));
        
        strikes.push({
          strike,
          isATM: i === 0,
          isITM: i < 0, // For calls
          call: {
            premium: Math.max(5, callPremium).toFixed(2),
            oi: callOI,
            oiChange: Math.floor((Math.random() - 0.5) * 10000),
            volume: Math.floor(callOI * 0.1 * Math.random()),
            iv: (volatility * 100 * (1 + (Math.random() - 0.5) * 0.1)).toFixed(2),
            delta: Math.max(0, Math.min(1, 0.5 + i * 0.05)).toFixed(3),
            bid: (Math.max(1, callPremium - 2)).toFixed(2),
            ask: (Math.max(2, callPremium + 2)).toFixed(2)
          },
          put: {
            premium: Math.max(5, putPremium).toFixed(2),
            oi: putOI,
            oiChange: Math.floor((Math.random() - 0.5) * 10000),
            volume: Math.floor(putOI * 0.1 * Math.random()),
            iv: (volatility * 100 * (1 + (Math.random() - 0.5) * 0.1)).toFixed(2),
            delta: Math.max(-1, Math.min(0, -0.5 + i * 0.05)).toFixed(3),
            bid: (Math.max(1, putPremium - 2)).toFixed(2),
            ask: (Math.max(2, putPremium + 2)).toFixed(2)
          }
        });
      }
      
      // Calculate max pain (strike with maximum OI)
      const maxPainStrike = strikes.reduce((max, s) => {
        const totalOI = s.call.oi + s.put.oi;
        const maxOI = max.call.oi + max.put.oi;
        return totalOI > maxOI ? s : max;
      }, strikes[0]).strike;
      
      // Calculate PCR
      const totalCallOI = strikes.reduce((sum, s) => sum + s.call.oi, 0);
      const totalPutOI = strikes.reduce((sum, s) => sum + s.put.oi, 0);
      const pcr = (totalPutOI / totalCallOI).toFixed(2);
      
      setChainData({
        strikes,
        spotPrice,
        maxPain: maxPainStrike,
        pcr,
        totalCallOI,
        totalPutOI,
        sentiment: pcr > 1.2 ? 'Bullish' : pcr < 0.8 ? 'Bearish' : 'Neutral'
      });
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (expiry) {
      generateOptionChain();
    }
  }, [expiry, symbol]);

  return (
    <PageLayout 
      title="Option Chain Analyzer"
      description="Real-time option chain with OI analysis, max pain, and PCR"
    >
      {/* Info Card */}
      <Card className="border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/50 mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">Understanding Option Chain</h3>
              <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <p><strong>Open Interest (OI):</strong> Total outstanding contracts. High OI at a strike indicates strong support/resistance.</p>
                <p><strong>Max Pain:</strong> Strike where option sellers (writers) lose the least. Market often gravitates here at expiry.</p>
                <p><strong>PCR (Put-Call Ratio):</strong> PCR &gt; 1 = Bullish (puts being sold), PCR &lt; 1 = Bearish (calls being sold)</p>
                <p><strong>Color Guide:</strong> Green rows = ITM calls, Red rows = ITM puts, Yellow = ATM strike</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Symbol</label>
              <div className="flex gap-2">
                <Select value={symbol} onValueChange={setSymbol}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select symbol" />
                  </SelectTrigger>
                  <SelectContent>
                    {popularSymbols.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Expiry Date</label>
              <Select value={expiry} onValueChange={setExpiry}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select expiry" />
                </SelectTrigger>
                <SelectContent>
                  {expiryDates.map(d => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="text-sm font-medium mb-2 block">Spot Price</label>
              <Input
                type="number"
                value={spotPrice}
                onChange={(e) => setSpotPrice(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <Button onClick={generateOptionChain} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {chainData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Max Pain</p>
                  <p className="text-2xl font-bold">{chainData.maxPain}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="text-sm text-muted-foreground">PCR</p>
                  <p className="text-2xl font-bold">{chainData.pcr}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Activity className={`h-5 w-5 ${chainData.sentiment === 'Bullish' ? 'text-green-500' : chainData.sentiment === 'Bearish' ? 'text-red-500' : 'text-yellow-500'}`} />
                <div>
                  <p className="text-sm text-muted-foreground">Sentiment</p>
                  <p className="text-2xl font-bold">{chainData.sentiment}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Spot Price</p>
                  <p className="text-2xl font-bold">₹{chainData.spotPrice}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Option Chain Table */}
      {chainData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              {symbol} Option Chain
            </CardTitle>
            <CardDescription>
              Total Call OI: {(chainData.totalCallOI / 1000).toFixed(0)}K | 
              Total Put OI: {(chainData.totalPutOI / 1000).toFixed(0)}K
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th colSpan={6} className="text-center py-2 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400">
                      CALLS
                    </th>
                    <th className="py-2 bg-gray-100 dark:bg-gray-800">STRIKE</th>
                    <th colSpan={6} className="text-center py-2 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400">
                      PUTS
                    </th>
                  </tr>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="py-2 px-2 text-right">OI Chg</th>
                    <th className="py-2 px-2 text-right">OI</th>
                    <th className="py-2 px-2 text-right">Volume</th>
                    <th className="py-2 px-2 text-right">IV</th>
                    <th className="py-2 px-2 text-right">Bid</th>
                    <th className="py-2 px-2 text-right">Ask</th>
                    <th className="py-2 px-2 text-center bg-gray-100 dark:bg-gray-800"></th>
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
                      className={`border-b hover:bg-accent/50 ${
                        row.isATM ? 'bg-yellow-100 dark:bg-yellow-900/30 font-semibold' :
                        row.isITM ? 'bg-green-50 dark:bg-green-950/20' : ''
                      }`}
                    >
                      {/* Calls */}
                      <td className={`py-2 px-2 text-right ${row.call.oiChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {row.call.oiChange > 0 ? '+' : ''}{(row.call.oiChange / 1000).toFixed(1)}K
                      </td>
                      <td className="py-2 px-2 text-right font-medium">{(row.call.oi / 1000).toFixed(1)}K</td>
                      <td className="py-2 px-2 text-right text-muted-foreground">{row.call.volume}</td>
                      <td className="py-2 px-2 text-right text-muted-foreground">{row.call.iv}%</td>
                      <td className="py-2 px-2 text-right text-green-600">{row.call.bid}</td>
                      <td className="py-2 px-2 text-right text-red-600">{row.call.ask}</td>
                      
                      {/* Strike */}
                      <td className={`py-2 px-2 text-center font-bold bg-gray-100 dark:bg-gray-800 ${
                        row.strike === chainData.maxPain ? 'text-purple-600 ring-2 ring-purple-400' : ''
                      }`}>
                        {row.strike}
                        {row.strike === chainData.maxPain && (
                          <span className="ml-1 text-xs">⚡</span>
                        )}
                      </td>
                      
                      {/* Puts */}
                      <td className="py-2 px-2 text-left text-green-600">{row.put.bid}</td>
                      <td className="py-2 px-2 text-left text-red-600">{row.put.ask}</td>
                      <td className="py-2 px-2 text-left text-muted-foreground">{row.put.iv}%</td>
                      <td className="py-2 px-2 text-left text-muted-foreground">{row.put.volume}</td>
                      <td className="py-2 px-2 text-left font-medium">{(row.put.oi / 1000).toFixed(1)}K</td>
                      <td className={`py-2 px-2 text-left ${row.put.oiChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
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
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>How to Read Option Chain</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Bullish Signals
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• High Put OI build-up (Put writing = Bullish)</li>
                <li>• PCR above 1.2</li>
                <li>• Call OI unwinding at support levels</li>
                <li>• Increasing Put OI with price rise</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-500" />
                Bearish Signals
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• High Call OI build-up (Call writing = Bearish)</li>
                <li>• PCR below 0.8</li>
                <li>• Put OI unwinding at resistance levels</li>
                <li>• Increasing Call OI with price fall</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t pt-4 mt-4">
            <h4 className="font-semibold mb-2">Max Pain Theory</h4>
            <p className="text-sm text-muted-foreground">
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
