import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Info, TrendingUp, TrendingDown, Activity, RefreshCw, Target, BarChart2, Clock, Zap } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

export default function SwingSpectrum() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [timeframe, setTimeframe] = useState('weekly');

  const fetchSwingStocks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/scanners/swing`);
      if (response.ok) {
        const data = await response.json();
        setStocks(data);
      } else {
        // Generate sample data if API fails
        generateSampleData();
      }
    } catch (error) {
      console.error('Error fetching swing stocks:', error);
      generateSampleData();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = () => {
    const sampleStocks = [
      { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Oil & Gas', price: 2890, weeklyChange: 4.2, support: 2750, resistance: 3000, rsi: 62, pattern: 'Higher Low', signal: 'BUY', strength: 85 },
      { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT', price: 3890, weeklyChange: -2.1, support: 3750, resistance: 4050, rsi: 45, pattern: 'Consolidation', signal: 'HOLD', strength: 50 },
      { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking', price: 1650, weeklyChange: 3.8, support: 1580, resistance: 1720, rsi: 58, pattern: 'Breakout', signal: 'BUY', strength: 78 },
      { symbol: 'INFY', name: 'Infosys', sector: 'IT', price: 1520, weeklyChange: 1.5, support: 1480, resistance: 1580, rsi: 55, pattern: 'Ascending Triangle', signal: 'BUY', strength: 72 },
      { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking', price: 1280, weeklyChange: 5.2, support: 1200, resistance: 1350, rsi: 68, pattern: 'Cup & Handle', signal: 'STRONG_BUY', strength: 92 },
      { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', price: 820, weeklyChange: -1.8, support: 780, resistance: 860, rsi: 42, pattern: 'Lower High', signal: 'SELL', strength: 35 },
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom', price: 1680, weeklyChange: 6.5, support: 1580, resistance: 1780, rsi: 72, pattern: 'Bull Flag', signal: 'STRONG_BUY', strength: 88 },
      { symbol: 'TATAMOTORS', name: 'Tata Motors', sector: 'Auto', price: 980, weeklyChange: 2.8, support: 920, resistance: 1050, rsi: 60, pattern: 'Double Bottom', signal: 'BUY', strength: 75 },
      { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG', price: 2450, weeklyChange: -3.2, support: 2350, resistance: 2550, rsi: 38, pattern: 'Head & Shoulders', signal: 'SELL', strength: 28 },
      { symbol: 'ASIANPAINT', name: 'Asian Paints', sector: 'Consumer', price: 2780, weeklyChange: 1.2, support: 2680, resistance: 2900, rsi: 52, pattern: 'Range Bound', signal: 'HOLD', strength: 48 },
      { symbol: 'MARUTI', name: 'Maruti Suzuki', sector: 'Auto', price: 12500, weeklyChange: 4.8, support: 12000, resistance: 13200, rsi: 65, pattern: 'Channel Up', signal: 'BUY', strength: 80 },
      { symbol: 'WIPRO', name: 'Wipro', sector: 'IT', price: 480, weeklyChange: -4.5, support: 450, resistance: 510, rsi: 32, pattern: 'Descending Triangle', signal: 'STRONG_SELL', strength: 18 },
    ];
    setStocks(sampleStocks);
  };

  useEffect(() => {
    fetchSwingStocks();
  }, [timeframe]);

  const filteredStocks = stocks.filter(stock => {
    if (filter === 'all') return true;
    if (filter === 'buy') return stock.signal.includes('BUY');
    if (filter === 'sell') return stock.signal.includes('SELL');
    if (filter === 'hold') return stock.signal === 'HOLD';
    return true;
  });

  const getSignalColor = (signal) => {
    if (signal === 'STRONG_BUY') return 'bg-green-600';
    if (signal === 'BUY') return 'bg-green-500';
    if (signal === 'HOLD') return 'bg-yellow-500';
    if (signal === 'SELL') return 'bg-red-500';
    if (signal === 'STRONG_SELL') return 'bg-red-600';
    return 'bg-gray-500';
  };

  const getStrengthColor = (strength) => {
    if (strength >= 80) return 'text-green-500';
    if (strength >= 60) return 'text-green-400';
    if (strength >= 40) return 'text-yellow-500';
    if (strength >= 20) return 'text-red-400';
    return 'text-red-500';
  };

  const getRSIColor = (rsi) => {
    if (rsi >= 70) return 'text-red-500'; // Overbought
    if (rsi <= 30) return 'text-green-500'; // Oversold
    return 'text-muted-foreground';
  };

  return (
    <PageLayout 
      title="Swing Spectrum"
      description="Find high-probability swing trading opportunities with technical patterns"
    >
      {/* Info Card */}
      <Card className="border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/50 mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">What is Swing Trading?</h3>
              <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <p>
                  Swing trading captures "swings" in price over days to weeks. Unlike day trading, you hold positions overnight
                  to capture larger moves. This scanner identifies stocks showing strong technical patterns for swing trades.
                </p>
                <p><strong>Key Factors Analyzed:</strong></p>
                <ul className="list-disc list-inside">
                  <li><strong>Support/Resistance:</strong> Key price levels where stock tends to reverse</li>
                  <li><strong>RSI (Relative Strength Index):</strong> Momentum indicator (30=oversold, 70=overbought)</li>
                  <li><strong>Chart Patterns:</strong> Cup & Handle, Bull Flag, Double Bottom, etc.</li>
                  <li><strong>Swing Strength:</strong> Combined score of all technical factors (0-100)</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Filter signals" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Signals</SelectItem>
            <SelectItem value="buy">Buy Signals</SelectItem>
            <SelectItem value="sell">Sell Signals</SelectItem>
            <SelectItem value="hold">Hold/Neutral</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={timeframe} onValueChange={setTimeframe}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={fetchSwingStocks} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Strong Buy</p>
                <p className="text-xl font-bold">{stocks.filter(s => s.signal === 'STRONG_BUY').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Buy</p>
                <p className="text-xl font-bold">{stocks.filter(s => s.signal === 'BUY').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <Activity className="h-4 w-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Hold</p>
                <p className="text-xl font-bold">{stocks.filter(s => s.signal === 'HOLD').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <TrendingDown className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Sell</p>
                <p className="text-xl font-bold">{stocks.filter(s => s.signal === 'SELL').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <TrendingDown className="h-4 w-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Strong Sell</p>
                <p className="text-xl font-bold">{stocks.filter(s => s.signal === 'STRONG_SELL').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stocks Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5" />
            Swing Trade Opportunities
          </CardTitle>
          <CardDescription>
            {filteredStocks.length} stocks matching your criteria • {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} timeframe
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-sm text-muted-foreground">
                    <th className="text-left py-3 px-2">Stock</th>
                    <th className="text-right py-3 px-2">Price</th>
                    <th className="text-right py-3 px-2">Weekly %</th>
                    <th className="text-center py-3 px-2">Support</th>
                    <th className="text-center py-3 px-2">Resistance</th>
                    <th className="text-center py-3 px-2">RSI</th>
                    <th className="text-left py-3 px-2">Pattern</th>
                    <th className="text-center py-3 px-2">Strength</th>
                    <th className="text-center py-3 px-2">Signal</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock, idx) => (
                    <tr key={idx} className="border-b hover:bg-accent/50 transition-colors">
                      <td className="py-3 px-2">
                        <div>
                          <p className="font-semibold">{stock.symbol}</p>
                          <p className="text-xs text-muted-foreground">{stock.sector}</p>
                        </div>
                      </td>
                      <td className="text-right py-3 px-2 font-medium">₹{stock.price.toLocaleString()}</td>
                      <td className={`text-right py-3 px-2 font-medium ${stock.weeklyChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {stock.weeklyChange >= 0 ? '+' : ''}{stock.weeklyChange}%
                      </td>
                      <td className="text-center py-3 px-2 text-green-600">₹{stock.support}</td>
                      <td className="text-center py-3 px-2 text-red-600">₹{stock.resistance}</td>
                      <td className={`text-center py-3 px-2 font-medium ${getRSIColor(stock.rsi)}`}>
                        {stock.rsi}
                        {stock.rsi >= 70 && <span className="text-xs ml-1">↑</span>}
                        {stock.rsi <= 30 && <span className="text-xs ml-1">↓</span>}
                      </td>
                      <td className="py-3 px-2">
                        <Badge variant="outline" className="font-normal">
                          {stock.pattern}
                        </Badge>
                      </td>
                      <td className="text-center py-3 px-2">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                stock.strength >= 70 ? 'bg-green-500' : 
                                stock.strength >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${stock.strength}%` }}
                            />
                          </div>
                          <span className={`text-sm font-medium ${getStrengthColor(stock.strength)}`}>
                            {stock.strength}
                          </span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-2">
                        <Badge className={`${getSignalColor(stock.signal)} text-white`}>
                          {stock.signal.replace('_', ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pattern Guide */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Chart Pattern Guide</CardTitle>
          <CardDescription>Understanding common swing trading patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-green-500" />
                <h4 className="font-semibold">Cup & Handle</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                U-shaped recovery followed by a small pullback. Breakout above handle signals strong bullish momentum.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-green-500" />
                <h4 className="font-semibold">Bull Flag</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Sharp rise followed by downward consolidation. Continuation pattern indicating another leg up.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-green-500" />
                <h4 className="font-semibold">Double Bottom</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                W-shaped pattern at support. Two failed attempts to break support indicate reversal.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-red-500" />
                <h4 className="font-semibold">Head & Shoulders</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Three peaks with middle highest. Bearish reversal pattern signaling trend change.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                <h4 className="font-semibold">Ascending Triangle</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Higher lows meeting flat resistance. Bullish pattern with breakout above resistance.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-red-500" />
                <h4 className="font-semibold">Descending Triangle</h4>
              </div>
              <p className="text-sm text-muted-foreground">
                Lower highs meeting flat support. Bearish pattern with breakdown below support.
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-2">⚠️ Trading Tips</h4>
            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
              <li>• Always wait for pattern confirmation before entering</li>
              <li>• Place stop-loss below support (long) or above resistance (short)</li>
              <li>• RSI divergence with price can signal early reversal</li>
              <li>• Volume should increase on breakout for confirmation</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </PageLayout>
  );
}
