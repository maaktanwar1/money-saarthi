import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Loader2, Play, TrendingUp, TrendingDown, LineChart, ArrowRight, AlertCircle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function Backtesting() {
  const [symbol, setSymbol] = useState('RELIANCE');
  const [strategy, setStrategy] = useState('ma_crossover');
  const [capital, setCapital] = useState(100000);
  const [params, setParams] = useState({ fast: 10, slow: 20 });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const strategies = [
    { value: 'ma_crossover', label: 'Moving Average Crossover', params: ['fast', 'slow'] },
    { value: 'rsi', label: 'RSI Strategy', params: ['oversold', 'overbought'] },
    { value: 'breakout', label: 'Breakout Strategy', params: ['period'] }
  ];

  const runBacktest = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/backtest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol,
          strategy,
          capital,
          params
        })
      });
      
      if (!response.ok) throw new Error('Backtest failed');
      
      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStrategyChange = (value) => {
    setStrategy(value);
    if (value === 'ma_crossover') {
      setParams({ fast: 10, slow: 20 });
    } else if (value === 'rsi') {
      setParams({ oversold: 30, overbought: 70 });
    } else if (value === 'breakout') {
      setParams({ period: 20 });
    }
  };

  return (
    <PageLayout 
      title="Backtesting Engine" 
      subtitle="Test trading strategies on historical data"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configure Backtest</CardTitle>
            <CardDescription>
              Select a stock, strategy, and parameters to test
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Symbol</Label>
                <Input
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder="RELIANCE"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Strategy</Label>
                <Select value={strategy} onValueChange={handleStrategyChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select strategy" />
                  </SelectTrigger>
                  <SelectContent>
                    {strategies.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Initial Capital (₹)</Label>
                <Input
                  type="number"
                  value={capital}
                  onChange={(e) => setCapital(parseInt(e.target.value) || 100000)}
                />
              </div>
              
              {/* Strategy Parameters */}
              {strategy === 'ma_crossover' && (
                <>
                  <div className="space-y-2">
                    <Label>Fast MA Period</Label>
                    <Input
                      type="number"
                      value={params.fast}
                      onChange={(e) => setParams({...params, fast: parseInt(e.target.value) || 10})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Slow MA Period</Label>
                    <Input
                      type="number"
                      value={params.slow}
                      onChange={(e) => setParams({...params, slow: parseInt(e.target.value) || 20})}
                    />
                  </div>
                </>
              )}
              
              {strategy === 'rsi' && (
                <>
                  <div className="space-y-2">
                    <Label>RSI Oversold</Label>
                    <Input
                      type="number"
                      value={params.oversold}
                      onChange={(e) => setParams({...params, oversold: parseInt(e.target.value) || 30})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>RSI Overbought</Label>
                    <Input
                      type="number"
                      value={params.overbought}
                      onChange={(e) => setParams({...params, overbought: parseInt(e.target.value) || 70})}
                    />
                  </div>
                </>
              )}
              
              {strategy === 'breakout' && (
                <div className="space-y-2">
                  <Label>Breakout Period</Label>
                  <Input
                    type="number"
                    value={params.period}
                    onChange={(e) => setParams({...params, period: parseInt(e.target.value) || 20})}
                  />
                </div>
              )}
            </div>
            
            <Button onClick={runBacktest} disabled={loading} className="mt-4">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Running Backtest...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Backtest
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4 flex items-center gap-2 text-red-500">
              <AlertCircle className="h-5 w-5" />
              {error}
            </CardContent>
          </Card>
        )}

        {results && (
          <>
            {/* Results Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className={results.total_return_pct >= 0 ? 'border-green-500/30' : 'border-red-500/30'}>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Strategy Return</div>
                  <div className={`text-2xl font-bold ${results.total_return_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {results.total_return_pct >= 0 ? '+' : ''}{results.total_return_pct}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    ₹{results.initial_capital?.toLocaleString()} → ₹{results.final_equity?.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              
              <Card className={results.buy_hold_return_pct >= 0 ? 'border-blue-500/30' : 'border-orange-500/30'}>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Buy & Hold Return</div>
                  <div className={`text-2xl font-bold ${results.buy_hold_return_pct >= 0 ? 'text-blue-500' : 'text-orange-500'}`}>
                    {results.buy_hold_return_pct >= 0 ? '+' : ''}{results.buy_hold_return_pct}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Benchmark comparison
                  </div>
                </CardContent>
              </Card>
              
              <Card className={results.outperformance >= 0 ? 'border-green-500/30' : 'border-red-500/30'}>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Outperformance</div>
                  <div className={`text-2xl font-bold ${results.outperformance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {results.outperformance >= 0 ? '+' : ''}{results.outperformance}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    vs Buy & Hold
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">Max Drawdown</div>
                  <div className="text-2xl font-bold text-red-500">
                    -{results.max_drawdown_pct}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Largest peak-to-trough decline
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Additional Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">Total Trades</div>
                    <div className="text-xl font-bold">{results.total_trades}</div>
                  </div>
                  <LineChart className="h-8 w-8 text-muted-foreground" />
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">Win Rate</div>
                    <div className={`text-xl font-bold ${results.win_rate_pct >= 50 ? 'text-green-500' : 'text-red-500'}`}>
                      {results.win_rate_pct}%
                    </div>
                  </div>
                  <TrendingUp className={`h-8 w-8 ${results.win_rate_pct >= 50 ? 'text-green-500' : 'text-red-500'}`} />
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">Period</div>
                    <div className="text-sm font-semibold">{results.period}</div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Trade History */}
            <Card>
              <CardHeader>
                <CardTitle>Trade History</CardTitle>
                <CardDescription>
                  {results.trades?.length} trades executed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-[400px]">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-background">
                      <tr className="border-b">
                        <th className="text-left p-3">Date</th>
                        <th className="text-center p-3">Action</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Shares</th>
                        {strategy === 'rsi' && <th className="text-right p-3">RSI</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {results.trades?.map((trade, i) => (
                        <tr key={i} className="border-b hover:bg-muted/50">
                          <td className="p-3">{trade.date}</td>
                          <td className="p-3 text-center">
                            <Badge className={trade.action === 'BUY' ? 'bg-green-500' : 'bg-red-500'}>
                              {trade.action}
                            </Badge>
                          </td>
                          <td className="p-3 text-right">₹{trade.price}</td>
                          <td className="p-3 text-right">{trade.shares}</td>
                          {strategy === 'rsi' && <td className="p-3 text-right">{trade.rsi}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Strategy Descriptions */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Strategy Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">MA Crossover</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Buy when fast MA crosses above slow MA. Sell when fast MA crosses below slow MA.
                </p>
                <Badge variant="outline">Trend Following</Badge>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">RSI Strategy</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Buy when RSI &lt; oversold level. Sell when RSI &gt; overbought level.
                </p>
                <Badge variant="outline">Mean Reversion</Badge>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Breakout</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Buy when price breaks above N-day high. Sell when price breaks below N-day low.
                </p>
                <Badge variant="outline">Momentum</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Disclaimer */}
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong>⚠️ Disclaimer:</strong> Past performance does not guarantee future results. 
              Backtests may not account for slippage, fees, or market impact. 
              Use this tool for educational purposes only.
            </p>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}

export default Backtesting;
