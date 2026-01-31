import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Progress } from '../../components/ui/progress';
import { Loader2, RefreshCcw, TrendingUp, TrendingDown, Activity, Flame, Snowflake } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function VolatilityDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/volatility-dashboard`);
      if (!response.ok) throw new Error('Failed to fetch volatility data');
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
  }, []);

  const StockCard = ({ stock }) => (
    <Card 
      className="hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => setSelectedStock(stock.symbol)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold">{stock.symbol}</h4>
            <p className="text-sm text-muted-foreground">₹{stock.price}</p>
          </div>
          <Badge 
            className={
              stock.regime === 'High Volatility' ? 'bg-red-500' :
              stock.regime === 'Low Volatility' ? 'bg-blue-500' : 'bg-gray-500'
            }
          >
            {stock.regime === 'High Volatility' && <Flame className="h-3 w-3 mr-1" />}
            {stock.regime === 'Low Volatility' && <Snowflake className="h-3 w-3 mr-1" />}
            {stock.regime}
          </Badge>
        </div>
        
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>HV Percentile</span>
              <span className="font-semibold">{stock.hv_percentile}%</span>
            </div>
            <Progress value={stock.hv_percentile} className="h-2" />
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-muted rounded">
              <div className="text-xs text-muted-foreground">HV 20D</div>
              <div className="font-semibold text-sm">{stock.hv_20}%</div>
            </div>
            <div className="p-2 bg-muted rounded">
              <div className="text-xs text-muted-foreground">HV 50D</div>
              <div className="font-semibold text-sm">{stock.hv_50}%</div>
            </div>
            <div className="p-2 bg-muted rounded">
              <div className="text-xs text-muted-foreground">IV/HV</div>
              <div className={`font-semibold text-sm ${stock.iv_hv_ratio > 1.2 ? 'text-orange-500' : stock.iv_hv_ratio < 0.8 ? 'text-green-500' : ''}`}>
                {stock.iv_hv_ratio}x
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <PageLayout 
      title="Volatility Dashboard" 
      subtitle="IV Rank, IV Percentile, Historical vs Implied Volatility analysis"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {data && (
              <>
                <Badge variant="outline" className="text-red-500 border-red-500">
                  <Flame className="h-3 w-3 mr-1" />
                  High Vol: {data.high_volatility?.length || 0}
                </Badge>
                <Badge variant="outline" className="text-blue-500 border-blue-500">
                  <Snowflake className="h-3 w-3 mr-1" />
                  Low Vol: {data.low_volatility?.length || 0}
                </Badge>
                <Badge variant="outline">
                  Market Avg HV: {data.market_avg_hv}%
                </Badge>
              </>
            )}
          </div>
          <Button onClick={fetchData} disabled={loading} variant="outline">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
            Refresh
          </Button>
        </div>

        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4 text-red-500">{error}</CardContent>
          </Card>
        )}

        {loading && !data && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Calculating volatility metrics...</span>
          </div>
        )}

        {data && (
          <Tabs defaultValue="high">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="high" className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-red-500" />
                High Volatility
              </TabsTrigger>
              <TabsTrigger value="low" className="flex items-center gap-2">
                <Snowflake className="h-4 w-4 text-blue-500" />
                Low Volatility
              </TabsTrigger>
              <TabsTrigger value="all" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                All Stocks
              </TabsTrigger>
            </TabsList>

            <TabsContent value="high" className="mt-4">
              <Card className="mb-4 bg-red-500/5 border-red-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-red-500 mb-2">🔥 High Volatility Regime</h4>
                  <p className="text-sm text-muted-foreground">
                    These stocks have HV percentile above 80%. Options are expensive. 
                    Consider selling premium strategies like Iron Condors.
                  </p>
                </CardContent>
              </Card>
              {data.high_volatility?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.high_volatility.map((stock, i) => (
                    <StockCard key={i} stock={stock} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No stocks in high volatility regime currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="low" className="mt-4">
              <Card className="mb-4 bg-blue-500/5 border-blue-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-blue-500 mb-2">❄️ Low Volatility Regime</h4>
                  <p className="text-sm text-muted-foreground">
                    These stocks have HV percentile below 20%. Options are cheap. 
                    Consider buying strategies like Long Straddles before earnings.
                  </p>
                </CardContent>
              </Card>
              {data.low_volatility?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.low_volatility.map((stock, i) => (
                    <StockCard key={i} stock={stock} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No stocks in low volatility regime currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="all" className="mt-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">HV 20D</th>
                      <th className="text-right p-3">HV 50D</th>
                      <th className="text-right p-3">HV 1Y</th>
                      <th className="text-right p-3">HV %ile</th>
                      <th className="text-right p-3">IV/HV</th>
                      <th className="text-center p-3">Regime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.all_stocks?.map((stock, i) => (
                      <tr key={i} className="border-b hover:bg-muted/50">
                        <td className="p-3 font-semibold">{stock.symbol}</td>
                        <td className="p-3 text-right">₹{stock.price}</td>
                        <td className="p-3 text-right">{stock.hv_20}%</td>
                        <td className="p-3 text-right">{stock.hv_50}%</td>
                        <td className="p-3 text-right">{stock.hv_252}%</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <Progress value={stock.hv_percentile} className="w-16 h-2" />
                            <span>{stock.hv_percentile}%</span>
                          </div>
                        </td>
                        <td className={`p-3 text-right ${stock.iv_hv_ratio > 1.2 ? 'text-orange-500' : stock.iv_hv_ratio < 0.8 ? 'text-green-500' : ''}`}>
                          {stock.iv_hv_ratio}x
                        </td>
                        <td className="p-3 text-center">
                          <Badge 
                            variant="outline"
                            className={
                              stock.regime === 'High Volatility' ? 'text-red-500 border-red-500' :
                              stock.regime === 'Low Volatility' ? 'text-blue-500 border-blue-500' : ''
                            }
                          >
                            {stock.regime}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Volatility Guide */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Understanding Volatility</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Historical Volatility (HV)</h4>
                <p className="text-sm text-muted-foreground">Actual price movement in the past, annualized</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">HV Percentile</h4>
                <p className="text-sm text-muted-foreground">Where current HV sits in 1-year range (0-100)</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">IV/HV Ratio</h4>
                <p className="text-sm text-muted-foreground">&gt;1.2 = IV expensive, &lt;0.8 = IV cheap</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Trading Strategy</h4>
                <p className="text-sm text-muted-foreground">High Vol = Sell options, Low Vol = Buy options</p>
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

export default VolatilityDashboard;
