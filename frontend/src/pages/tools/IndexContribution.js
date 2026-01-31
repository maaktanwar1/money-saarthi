import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Loader2, RefreshCcw, TrendingUp, TrendingDown, Target } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function IndexContribution() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [index, setIndex] = useState('NIFTY50');
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/market/index-contribution/${index}`);
      if (!response.ok) throw new Error('Failed to fetch');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [index]);

  return (
    <PageLayout title="Index Contribution" subtitle="Which stocks are moving the index" showBackButton={true}>
      <div className="space-y-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <Select value={index} onValueChange={setIndex}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NIFTY50">Nifty 50</SelectItem>
                <SelectItem value="BANKNIFTY">Bank Nifty</SelectItem>
              </SelectContent>
            </Select>
            {data && (
              <div className="flex gap-2 flex-1">
                <Badge className="bg-green-500">+{data.total_contribution?.positive_pts} pts</Badge>
                <Badge className="bg-red-500">{data.total_contribution?.negative_pts} pts</Badge>
                <Badge variant="outline">Net: {data.total_contribution?.net_pts} pts</Badge>
              </div>
            )}
            <Button onClick={fetchData} disabled={loading} variant="outline">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
            </Button>
          </CardContent>
        </Card>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-green-500/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <TrendingUp className="h-5 w-5" />
                  Top Positive Contributors
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.top_positive?.map((stock, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground">{i + 1}</span>
                      <div>
                        <div className="font-semibold">{stock.symbol}</div>
                        <div className="text-xs text-muted-foreground">Weight: {stock.weight}%</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-500 font-semibold">+{stock.contribution_pts} pts</div>
                      <div className="text-xs text-green-500">+{stock.change_pct}%</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-red-500/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <TrendingDown className="h-5 w-5" />
                  Top Negative Contributors
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.top_negative?.map((stock, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground">{i + 1}</span>
                      <div>
                        <div className="font-semibold">{stock.symbol}</div>
                        <div className="text-xs text-muted-foreground">Weight: {stock.weight}%</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-red-500 font-semibold">{stock.contribution_pts} pts</div>
                      <div className="text-xs text-red-500">{stock.change_pct}%</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {data && (
          <Card>
            <CardHeader><CardTitle>All Contributions</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full">
                  <thead className="sticky top-0 bg-background">
                    <tr className="border-b">
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-right p-3">Weight</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">Change %</th>
                      <th className="text-right p-3">Contribution</th>
                      <th className="text-center p-3">Impact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.all_contributions?.map((stock, i) => (
                      <tr 
                        key={i} 
                        className="border-b hover:bg-muted/50 cursor-pointer"
                        onClick={() => setSelectedStock(stock.symbol)}
                      >
                        <td className="p-3 font-semibold">{stock.symbol}</td>
                        <td className="p-3 text-right">{stock.weight}%</td>
                        <td className="p-3 text-right">₹{stock.price}</td>
                        <td className={`p-3 text-right ${stock.change_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct}%
                        </td>
                        <td className={`p-3 text-right font-semibold ${stock.contribution_pts >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {stock.contribution_pts >= 0 ? '+' : ''}{stock.contribution_pts} pts
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant={stock.impact === 'Positive' ? 'default' : 'destructive'}>{stock.impact}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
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

export default IndexContribution;
