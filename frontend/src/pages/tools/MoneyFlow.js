import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Loader2, RefreshCcw, TrendingUp, TrendingDown, DollarSign, Activity, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function MoneyFlow() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/money-flow`);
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
  }, []);

  const StockCard = ({ stock }) => (
    <Card 
      className={`hover:shadow-md transition-shadow cursor-pointer ${
      stock.signal === 'Strong Buying' ? 'border-green-500/30' :
      stock.signal === 'Strong Selling' ? 'border-red-500/30' :
      stock.signal === 'Accumulation' ? 'border-emerald-500/30' :
      stock.signal === 'Distribution' ? 'border-orange-500/30' : ''
    }`}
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
              stock.signal === 'Strong Buying' ? 'bg-green-600' :
              stock.signal === 'Strong Selling' ? 'bg-red-600' :
              stock.signal === 'Accumulation' ? 'bg-emerald-500' :
              stock.signal === 'Distribution' ? 'bg-orange-500' : 'bg-gray-500'
            }
          >
            {stock.signal}
          </Badge>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-2 bg-muted rounded">
            <div className="text-xs text-muted-foreground">MFI</div>
            <div className={`font-semibold ${
              stock.mfi > 80 ? 'text-red-500' : stock.mfi < 20 ? 'text-green-500' : ''
            }`}>
              {stock.mfi}
            </div>
          </div>
          <div className="text-center p-2 bg-muted rounded">
            <div className="text-xs text-muted-foreground">5D Change</div>
            <div className={`font-semibold ${stock.change_5d >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {stock.change_5d >= 0 ? '+' : ''}{stock.change_5d}%
            </div>
          </div>
          <div className="text-center p-2 bg-muted rounded">
            <div className="text-xs text-muted-foreground">A/D Trend</div>
            <div className={`font-semibold text-sm ${
              stock.ad_trend === 'Accumulation' ? 'text-green-500' : 'text-red-500'
            }`}>
              {stock.ad_trend}
            </div>
          </div>
          <div className="text-center p-2 bg-muted rounded">
            <div className="text-xs text-muted-foreground">Volume</div>
            <div className={`font-semibold ${stock.volume_ratio > 1.5 ? 'text-yellow-500' : ''}`}>
              {stock.volume_ratio}x
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <PageLayout 
      title="Money Flow Analysis" 
      subtitle="Track smart money using MFI, A/D Line, and volume analysis"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {data && (
              <>
                <Badge className="bg-green-600">
                  <ArrowUpCircle className="h-3 w-3 mr-1" />
                  Strong Buy: {data.strong_buying?.length || 0}
                </Badge>
                <Badge className="bg-red-600">
                  <ArrowDownCircle className="h-3 w-3 mr-1" />
                  Strong Sell: {data.strong_selling?.length || 0}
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
            <span className="ml-2">Analyzing money flow...</span>
          </div>
        )}

        {data && (
          <Tabs defaultValue="strong-buying">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="strong-buying" className="text-xs md:text-sm">
                Strong Buying
              </TabsTrigger>
              <TabsTrigger value="strong-selling" className="text-xs md:text-sm">
                Strong Selling
              </TabsTrigger>
              <TabsTrigger value="accumulation" className="text-xs md:text-sm">
                Accumulation
              </TabsTrigger>
              <TabsTrigger value="distribution" className="text-xs md:text-sm">
                Distribution
              </TabsTrigger>
            </TabsList>

            <TabsContent value="strong-buying" className="mt-4">
              <Card className="mb-4 bg-green-500/5 border-green-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-green-600 mb-2">🚀 Strong Buying Signal</h4>
                  <p className="text-sm text-muted-foreground">
                    MFI &gt; 70 with Accumulation pattern. Indicates strong institutional buying.
                  </p>
                </CardContent>
              </Card>
              {data.strong_buying?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.strong_buying.map((stock, i) => (
                    <StockCard key={i} stock={stock} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No stocks showing strong buying signals currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="strong-selling" className="mt-4">
              <Card className="mb-4 bg-red-500/5 border-red-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-red-600 mb-2">⚠️ Strong Selling Signal</h4>
                  <p className="text-sm text-muted-foreground">
                    MFI &lt; 30 with Distribution pattern. Indicates strong institutional selling.
                  </p>
                </CardContent>
              </Card>
              {data.strong_selling?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.strong_selling.map((stock, i) => (
                    <StockCard key={i} stock={stock} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No stocks showing strong selling signals currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="accumulation" className="mt-4">
              <Card className="mb-4 bg-emerald-500/5 border-emerald-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-emerald-600 mb-2">📈 Accumulation Phase</h4>
                  <p className="text-sm text-muted-foreground">
                    A/D Line rising with positive price action. Smart money may be building positions.
                  </p>
                </CardContent>
              </Card>
              {data.accumulation?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.accumulation.map((stock, i) => (
                    <StockCard key={i} stock={stock} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No stocks in accumulation phase currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="distribution" className="mt-4">
              <Card className="mb-4 bg-orange-500/5 border-orange-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-orange-600 mb-2">📉 Distribution Phase</h4>
                  <p className="text-sm text-muted-foreground">
                    A/D Line falling with negative price action. Smart money may be exiting.
                  </p>
                </CardContent>
              </Card>
              {data.distribution?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.distribution.map((stock, i) => (
                    <StockCard key={i} stock={stock} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No stocks in distribution phase currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Guide */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Money Flow Indicators Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Money Flow Index (MFI)</h4>
                <p className="text-sm text-muted-foreground">
                  Volume-weighted RSI. &gt;80 = Overbought, &lt;20 = Oversold
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">A/D Line</h4>
                <p className="text-sm text-muted-foreground">
                  Accumulation/Distribution. Rising = buying pressure, Falling = selling pressure
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Volume Ratio</h4>
                <p className="text-sm text-muted-foreground">
                  Today's volume vs 20-day average. &gt;1.5x = Significant activity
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

export default MoneyFlow;
