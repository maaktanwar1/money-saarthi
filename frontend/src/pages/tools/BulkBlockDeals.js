import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Loader2, RefreshCcw, Building2, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function BulkBlockDeals() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/market/bulk-block-deals`);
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

  return (
    <PageLayout title="Bulk & Block Deals" subtitle="Track institutional buying and selling" showBackButton={true}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {data && (
              <>
                <Badge className="bg-green-500">Buy: ₹{data.summary?.total_buy_value_cr} Cr</Badge>
                <Badge className="bg-red-500">Sell: ₹{data.summary?.total_sell_value_cr} Cr</Badge>
                <Badge variant="outline">Net: ₹{data.summary?.net_flow_cr} Cr</Badge>
              </>
            )}
          </div>
          <Button onClick={fetchData} disabled={loading} variant="outline">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
            Refresh
          </Button>
        </div>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <Card>
            <CardHeader><CardTitle>Recent Deals</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Date</th>
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-left p-3">Client</th>
                      <th className="text-center p-3">Type</th>
                      <th className="text-center p-3">Action</th>
                      <th className="text-right p-3">Qty</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">Value (Cr)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.all_deals?.map((deal, i) => (
                      <tr key={i} className="border-b hover:bg-muted/50">
                        <td className="p-3">{deal.date}</td>
                        <td className="p-3 font-semibold">{deal.symbol}</td>
                        <td className="p-3">{deal.client}</td>
                        <td className="p-3 text-center"><Badge variant="outline">{deal.deal_type}</Badge></td>
                        <td className="p-3 text-center">
                          <Badge className={deal.action === 'BUY' ? 'bg-green-500' : 'bg-red-500'}>
                            {deal.action === 'BUY' ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                            {deal.action}
                          </Badge>
                        </td>
                        <td className="p-3 text-right">{deal.quantity?.toLocaleString()}</td>
                        <td className="p-3 text-right">₹{deal.price}</td>
                        <td className="p-3 text-right font-semibold">₹{deal.value_cr}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2">📚 Understanding Bulk & Block Deals</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
              <div><strong>Block Deal:</strong> Single trade ≥ 5 lakh shares or ₹10 Cr value. Executed through special window.</div>
              <div><strong>Bulk Deal:</strong> Total traded qty &gt; 0.5% of total shares. Can be multiple trades.</div>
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

export default BulkBlockDeals;
