import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Loader2, RefreshCcw, Percent, TrendingUp, TrendingDown } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function DeliveryData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/market/delivery-data`);
      if (!response.ok) throw new Error('Failed to fetch');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const StockCard = ({ stock }) => (
    <Card 
      className={`hover:shadow-md transition-shadow cursor-pointer ${
      stock.signal.includes('Accumulation') ? 'border-green-500/30' :
      stock.signal.includes('Distribution') ? 'border-red-500/30' : ''
    }`}
      onClick={() => setSelectedStock(stock.symbol)}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h4 className="font-bold">{stock.symbol}</h4>
            <p className="text-sm text-muted-foreground">₹{stock.price}</p>
          </div>
          <Badge className={
            stock.signal.includes('Strong Accumulation') ? 'bg-green-600' :
            stock.signal.includes('Strong Distribution') ? 'bg-red-600' :
            stock.signal.includes('Above') ? 'bg-green-500' : 'bg-gray-500'
          }>
            {stock.signal}
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 text-center">
          <div className="p-2 bg-muted rounded">
            <div className="text-xs text-muted-foreground">Delivery %</div>
            <div className={`font-bold ${stock.delivery_pct > 50 ? 'text-green-500' : 'text-red-500'}`}>
              {stock.delivery_pct}%
            </div>
          </div>
          <div className="p-2 bg-muted rounded">
            <div className="text-xs text-muted-foreground">Change</div>
            <div className={`font-bold ${stock.change_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <PageLayout title="Delivery Percentage" subtitle="Cash market activity analysis" showBackButton={true}>
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button onClick={fetchData} disabled={loading} variant="outline">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
            Refresh
          </Button>
        </div>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <Tabs defaultValue="high">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="high">High Delivery ({data.high_delivery?.length})</TabsTrigger>
              <TabsTrigger value="low">Low Delivery ({data.low_delivery?.length})</TabsTrigger>
              <TabsTrigger value="all">All Stocks</TabsTrigger>
            </TabsList>

            <TabsContent value="high" className="mt-4">
              <Card className="mb-4 bg-green-500/5 border-green-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-green-600">🟢 High Delivery (&gt;50%)</h4>
                  <p className="text-sm text-muted-foreground">Higher delivery indicates genuine buying interest in the cash market.</p>
                </CardContent>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.high_delivery?.map((stock, i) => <StockCard key={i} stock={stock} />)}
              </div>
            </TabsContent>

            <TabsContent value="low" className="mt-4">
              <Card className="mb-4 bg-red-500/5 border-red-500/20">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-red-600">🔴 Low Delivery (&lt;30%)</h4>
                  <p className="text-sm text-muted-foreground">Lower delivery indicates more speculative/intraday trading activity.</p>
                </CardContent>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.low_delivery?.map((stock, i) => <StockCard key={i} stock={stock} />)}
              </div>
            </TabsContent>

            <TabsContent value="all" className="mt-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">Change</th>
                      <th className="text-right p-3">Volume (Cr)</th>
                      <th className="text-right p-3">Delivery %</th>
                      <th className="text-right p-3">Avg Delivery</th>
                      <th className="text-center p-3">Signal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.all_stocks?.map((stock, i) => (
                      <tr key={i} className="border-b hover:bg-muted/50">
                        <td className="p-3 font-semibold">{stock.symbol}</td>
                        <td className="p-3 text-right">₹{stock.price}</td>
                        <td className={`p-3 text-right ${stock.change_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct}%
                        </td>
                        <td className="p-3 text-right">₹{stock.volume_cr}</td>
                        <td className={`p-3 text-right font-semibold ${stock.delivery_pct > 50 ? 'text-green-500' : 'text-red-500'}`}>
                          {stock.delivery_pct}%
                        </td>
                        <td className="p-3 text-right">{stock.avg_delivery_pct}%</td>
                        <td className="p-3 text-center"><Badge variant="outline">{stock.signal}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        )}

        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">{data?.note}</p></CardContent></Card>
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

export default DeliveryData;
