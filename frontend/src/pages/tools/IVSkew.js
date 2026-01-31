import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Loader2, RefreshCcw, LineChart, TrendingUp, TrendingDown } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function IVSkew() {
  const [symbol, setSymbol] = useState('NIFTY');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/options/iv-skew/${symbol}`);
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

  const getSkewColor = (skew) => {
    if (skew > 2) return 'text-red-500';
    if (skew < -2) return 'text-green-500';
    return '';
  };

  return (
    <PageLayout title="IV Skew Chart" subtitle="Visualize Put-Call IV skew across strikes" showBackButton={true}>
      <div className="space-y-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <Input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="Symbol"
              className="w-[150px]"
            />
            <Button onClick={fetchData} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
              Analyze
            </Button>
            {data && (
              <div className="flex gap-2 flex-1">
                <Badge variant="outline">Spot: ₹{data.spot_price}</Badge>
                <Badge variant="outline">ATM IV: {data.atm_iv}%</Badge>
                <Badge className={data.metrics?.skew_direction === 'Put Skew' ? 'bg-red-500' : 'bg-green-500'}>
                  {data.metrics?.skew_direction}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <>
            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Put Skew</div>
                  <div className={`text-2xl font-bold ${data.metrics?.put_skew > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {data.metrics?.put_skew > 0 ? '+' : ''}{data.metrics?.put_skew}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Call Skew</div>
                  <div className={`text-2xl font-bold ${data.metrics?.call_skew > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {data.metrics?.call_skew > 0 ? '+' : ''}{data.metrics?.call_skew}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Market Sentiment</div>
                  <div className={`text-xl font-bold ${
                    data.metrics?.interpretation === 'Bearish sentiment' ? 'text-red-500' :
                    data.metrics?.interpretation === 'Bullish sentiment' ? 'text-green-500' : ''
                  }`}>
                    {data.metrics?.interpretation}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Skew Visualization */}
            <Card>
              <CardHeader>
                <CardTitle>IV Skew by Strike</CardTitle>
                <CardDescription>Put IV vs Call IV across different strikes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-3">Strike</th>
                        <th className="text-right p-3">Moneyness</th>
                        <th className="text-right p-3">Call IV</th>
                        <th className="text-right p-3">Put IV</th>
                        <th className="text-right p-3">Skew</th>
                        <th className="p-3">Visual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.skew_data?.map((row, i) => (
                        <tr key={i} className={`border-b hover:bg-muted/50 ${row.is_atm ? 'bg-primary/5' : ''}`}>
                          <td className="p-3 text-right font-semibold">
                            {row.strike}
                            {row.is_atm && <Badge className="ml-2 text-xs">ATM</Badge>}
                          </td>
                          <td className={`p-3 text-right ${row.moneyness < 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {row.moneyness}%
                          </td>
                          <td className="p-3 text-right text-blue-500">{row.call_iv}%</td>
                          <td className="p-3 text-right text-orange-500">{row.put_iv}%</td>
                          <td className={`p-3 text-right font-semibold ${getSkewColor(row.skew)}`}>
                            {row.skew > 0 ? '+' : ''}{row.skew}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1 h-4">
                              <div 
                                className="bg-blue-500 h-full rounded-l"
                                style={{ width: `${Math.min(row.call_iv, 100)}px` }}
                              />
                              <div 
                                className="bg-orange-500 h-full rounded-r"
                                style={{ width: `${Math.min(row.put_iv, 100)}px` }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Guide */}
            <Card>
              <CardHeader><CardTitle>📚 Understanding IV Skew</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <h4 className="font-semibold text-red-600 mb-1">Put Skew (Higher Put IV)</h4>
                    <p className="text-sm text-muted-foreground">
                      Indicates bearish sentiment. Traders paying more for downside protection.
                    </p>
                  </div>
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <h4 className="font-semibold text-green-600 mb-1">Call Skew (Higher Call IV)</h4>
                    <p className="text-sm text-muted-foreground">
                      Indicates bullish sentiment. Traders paying more for upside participation.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </PageLayout>
  );
}

export default IVSkew;
