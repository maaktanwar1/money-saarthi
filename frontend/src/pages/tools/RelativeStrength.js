import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Progress } from '../../components/ui/progress';
import { Loader2, RefreshCcw, TrendingUp, TrendingDown, Award, Medal, Trophy } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function RelativeStrength() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('3mo');
  const [selectedStock, setSelectedStock] = useState(null);

  const periods = [
    { value: '1mo', label: '1 Month' },
    { value: '3mo', label: '3 Months' },
    { value: '6mo', label: '6 Months' },
    { value: '1y', label: '1 Year' }
  ];

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/relative-strength?period=${period}`);
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  const getRankIcon = (rank) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
    return null;
  };

  return (
    <PageLayout 
      title="Relative Strength Ranking" 
      subtitle="Compare stock performance vs Nifty 50"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Controls */}
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex-1">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {periods.map(p => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {data && (
              <div className="flex gap-2">
                <Badge className="bg-green-500">
                  Outperformers: {data.outperformers}
                </Badge>
                <Badge className="bg-red-500">
                  Underperformers: {data.underperformers}
                </Badge>
              </div>
            )}
            <Button onClick={fetchData} disabled={loading} variant="outline">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
              Refresh
            </Button>
          </CardContent>
        </Card>

        {/* Nifty Benchmark */}
        {data && (
          <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">Nifty 50 Benchmark Return</h4>
                  <p className="text-sm text-muted-foreground">Period: {period}</p>
                </div>
                <div className={`text-2xl font-bold ${data.nifty_return >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {data.nifty_return >= 0 ? '+' : ''}{data.nifty_return}%
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4 text-red-500">{error}</CardContent>
          </Card>
        )}

        {loading && !data && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Calculating relative strength...</span>
          </div>
        )}

        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top 10 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Top 10 Outperformers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.top_10?.map((stock, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <div className="w-8 text-center">
                        {getRankIcon(stock.rank) || <span className="text-muted-foreground">#{stock.rank}</span>}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{stock.symbol}</span>
                          <span className="text-sm">₹{stock.price}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={Math.min(stock.rs_rating, 100)} className="flex-1 h-2" />
                          <span className="text-xs font-semibold text-green-500">RS {stock.rs_rating}</span>
                        </div>
                      </div>
                      <Badge className="bg-green-500 min-w-[60px] justify-center">
                        +{stock.stock_return}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Bottom 10 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-red-500" />
                  Bottom 10 Underperformers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.bottom_10?.map((stock, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <div className="w-8 text-center text-muted-foreground">
                        #{stock.rank}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{stock.symbol}</span>
                          <span className="text-sm">₹{stock.price}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={Math.min(stock.rs_rating, 100)} className="flex-1 h-2" />
                          <span className="text-xs font-semibold text-red-500">RS {stock.rs_rating}</span>
                        </div>
                      </div>
                      <Badge className="bg-red-500 min-w-[60px] justify-center">
                        {stock.stock_return}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Full Rankings Table */}
        {data && (
          <Card>
            <CardHeader>
              <CardTitle>All Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto max-h-[500px]">
                <table className="w-full">
                  <thead className="sticky top-0 bg-background">
                    <tr className="border-b">
                      <th className="text-left p-3">Rank</th>
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">Stock Return</th>
                      <th className="text-right p-3">vs Nifty</th>
                      <th className="text-right p-3">RS Rating</th>
                      <th className="text-center p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rankings?.map((stock, i) => (
                      <tr 
                        key={i} 
                        className="border-b hover:bg-muted/50 cursor-pointer"
                        onClick={() => setSelectedStock(stock.symbol)}
                      >
                        <td className="p-3">{stock.rank}</td>
                        <td className="p-3 font-semibold">{stock.symbol}</td>
                        <td className="p-3 text-right">₹{stock.price}</td>
                        <td className={`p-3 text-right ${stock.stock_return >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {stock.stock_return >= 0 ? '+' : ''}{stock.stock_return}%
                        </td>
                        <td className={`p-3 text-right ${stock.stock_return - data.nifty_return >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {stock.stock_return - data.nifty_return >= 0 ? '+' : ''}{(stock.stock_return - data.nifty_return).toFixed(2)}%
                        </td>
                        <td className="p-3 text-right font-semibold">{stock.rs_rating}</td>
                        <td className="p-3 text-center">
                          <Badge variant={stock.outperforming ? "default" : "destructive"}>
                            {stock.outperforming ? "Outperformer" : "Underperformer"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* RS Guide */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Relative Strength Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">What is RS?</h4>
                <p className="text-sm text-muted-foreground">
                  Relative Strength compares a stock's performance to a benchmark (Nifty 50). 
                  RS &gt; 1 means outperforming the market.
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">RS Rating (0-100)</h4>
                <p className="text-sm text-muted-foreground">
                  A normalized score. RS 80+ means the stock is in top 20% of performers.
                </p>
              </div>
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <h4 className="font-semibold text-green-600 mb-1">Momentum Strategy</h4>
                <p className="text-sm text-muted-foreground">
                  Buy stocks with high RS (top 20%). Strong stocks tend to stay strong.
                </p>
              </div>
              <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <h4 className="font-semibold text-orange-600 mb-1">Mean Reversion</h4>
                <p className="text-sm text-muted-foreground">
                  Oversold stocks (low RS) may bounce. But avoid catching falling knives!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {selectedStock && (
        <AdvancedStockChart
          symbol={selectedStock}
          onClose={() => setSelectedStock(null)}
          darkMode={true}
        />
      )}
    </PageLayout>
  );
}

export default RelativeStrength;
