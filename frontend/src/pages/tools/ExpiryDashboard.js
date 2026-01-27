import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Loader2, RefreshCcw, Calendar, Target, TrendingUp, TrendingDown, Clock, AlertTriangle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

function ExpiryDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/options/expiry-dashboard`);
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
    <PageLayout title="Expiry Dashboard" subtitle="Weekly expiry analysis and max pain levels" showBackButton={true}>
      <div className="space-y-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <Button onClick={fetchData} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
              Refresh
            </Button>
            {data && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span className="text-muted-foreground">Expiry:</span>
                <Badge variant="outline">{data.expiry_date}</Badge>
                <Clock className="h-4 w-4 ml-2" />
                <Badge className={data.days_to_expiry <= 1 ? 'bg-red-500' : data.days_to_expiry <= 3 ? 'bg-yellow-500' : ''}>
                  {data.days_to_expiry} days
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <>
            {/* Key Levels */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Spot Price</div>
                  <div className="text-2xl font-bold">₹{data.spot_price}</div>
                </CardContent>
              </Card>
              <Card className="border-2 border-yellow-500/50 bg-yellow-500/5">
                <CardContent className="p-4 text-center">
                  <Target className="h-5 w-5 mx-auto text-yellow-500 mb-1" />
                  <div className="text-sm text-yellow-500">Max Pain</div>
                  <div className="text-2xl font-bold">{data.max_pain}</div>
                  <div className="text-xs text-muted-foreground">
                    {data.max_pain > data.spot_price ? (
                      <span className="text-green-500">+{((data.max_pain - data.spot_price) / data.spot_price * 100).toFixed(2)}%</span>
                    ) : (
                      <span className="text-red-500">{((data.max_pain - data.spot_price) / data.spot_price * 100).toFixed(2)}%</span>
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card className={data.pcr > 1 ? 'border-green-500/50' : 'border-red-500/50'}>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">PCR</div>
                  <div className={`text-2xl font-bold ${data.pcr > 1 ? 'text-green-500' : 'text-red-500'}`}>
                    {data.pcr}
                  </div>
                  <Badge className={data.pcr > 1.2 ? 'bg-green-500' : data.pcr < 0.8 ? 'bg-red-500' : ''}>
                    {data.pcr > 1.2 ? 'Bullish' : data.pcr < 0.8 ? 'Bearish' : 'Neutral'}
                  </Badge>
                </CardContent>
              </Card>
              <Card className="border-green-500/50">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-5 w-5 mx-auto text-green-500 mb-1" />
                  <div className="text-sm text-green-500">Support</div>
                  <div className="text-2xl font-bold">{data.key_levels?.support}</div>
                </CardContent>
              </Card>
              <Card className="border-red-500/50">
                <CardContent className="p-4 text-center">
                  <TrendingDown className="h-5 w-5 mx-auto text-red-500 mb-1" />
                  <div className="text-sm text-red-500">Resistance</div>
                  <div className="text-2xl font-bold">{data.key_levels?.resistance}</div>
                </CardContent>
              </Card>
            </div>

            {/* OI Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-500 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" /> Top Put OI (Support Levels)
                  </CardTitle>
                  <CardDescription>Strikes with highest put open interest act as support</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.put_oi_buildup?.map((item, i) => (
                      <div key={i} className="relative">
                        <div className="flex justify-between items-center p-3 bg-green-500/5 rounded-lg z-10 relative">
                          <div className="font-semibold">{item.strike}</div>
                          <div className="text-right">
                            <div className="font-semibold">{(item.oi / 100000).toFixed(2)}L</div>
                            <div className={`text-xs ${item.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {item.change > 0 ? '+' : ''}{item.change}%
                            </div>
                          </div>
                        </div>
                        <div 
                          className="absolute inset-0 bg-green-500/10 rounded-lg"
                          style={{ width: `${(item.oi / Math.max(...data.put_oi_buildup.map(p => p.oi))) * 100}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-red-500 flex items-center gap-2">
                    <TrendingDown className="h-5 w-5" /> Top Call OI (Resistance Levels)
                  </CardTitle>
                  <CardDescription>Strikes with highest call open interest act as resistance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.call_oi_buildup?.map((item, i) => (
                      <div key={i} className="relative">
                        <div className="flex justify-between items-center p-3 bg-red-500/5 rounded-lg z-10 relative">
                          <div className="font-semibold">{item.strike}</div>
                          <div className="text-right">
                            <div className="font-semibold">{(item.oi / 100000).toFixed(2)}L</div>
                            <div className={`text-xs ${item.change > 0 ? 'text-red-500' : 'text-green-500'}`}>
                              {item.change > 0 ? '+' : ''}{item.change}%
                            </div>
                          </div>
                        </div>
                        <div 
                          className="absolute inset-0 bg-red-500/10 rounded-lg"
                          style={{ width: `${(item.oi / Math.max(...data.call_oi_buildup.map(c => c.oi))) * 100}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Expiry Strategy Suggestion */}
            <Card className={`border-2 ${data.strategy_suggestion?.bias === 'Bullish' ? 'border-green-500/30' : data.strategy_suggestion?.bias === 'Bearish' ? 'border-red-500/30' : 'border-yellow-500/30'}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Expiry Trading Strategy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <div className="text-sm text-muted-foreground">Market Bias</div>
                    <div className={`text-2xl font-bold ${
                      data.strategy_suggestion?.bias === 'Bullish' ? 'text-green-500' :
                      data.strategy_suggestion?.bias === 'Bearish' ? 'text-red-500' : 'text-yellow-500'
                    }`}>
                      {data.strategy_suggestion?.bias}
                    </div>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <div className="text-sm text-muted-foreground">Expected Range</div>
                    <div className="text-xl font-bold">
                      {data.strategy_suggestion?.expected_range?.low} - {data.strategy_suggestion?.expected_range?.high}
                    </div>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <div className="text-sm text-muted-foreground">Suggested Strategy</div>
                    <div className="text-xl font-bold text-primary">
                      {data.strategy_suggestion?.strategy}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expiry Day Trading Tips */}
            <Card>
              <CardHeader><CardTitle>📚 Expiry Day Trading Tips</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <h4 className="font-semibold text-yellow-600 mb-2">⚠️ Risk Management</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• Reduce position size on expiry day</li>
                      <li>• Avoid holding overnight on Thursday</li>
                      <li>• Time decay accelerates dramatically</li>
                      <li>• IV crush can hurt option buyers</li>
                    </ul>
                  </div>
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <h4 className="font-semibold text-blue-600 mb-2">📊 Key Observations</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• Max Pain acts like a magnet on expiry</li>
                      <li>• High OI strikes are key support/resistance</li>
                      <li>• Morning volatility is usually highest</li>
                      <li>• Last hour can see sharp moves</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* OI Change Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>OI Change Analysis</CardTitle>
                <CardDescription>Recent changes in open interest indicating market positioning</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-3">Strike</th>
                        <th className="text-right p-3">Call OI</th>
                        <th className="text-right p-3">Call Chg</th>
                        <th className="text-right p-3">Put OI</th>
                        <th className="text-right p-3">Put Chg</th>
                        <th className="text-center p-3">Net Position</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.oi_data?.map((row, i) => (
                        <tr key={i} className={`border-b hover:bg-muted/50 ${row.strike === data.max_pain ? 'bg-yellow-500/10' : ''}`}>
                          <td className="p-3 text-right font-semibold">
                            {row.strike}
                            {row.strike === data.max_pain && <Badge className="ml-2 text-xs bg-yellow-500">MAX PAIN</Badge>}
                          </td>
                          <td className="p-3 text-right">{(row.call_oi / 100000).toFixed(2)}L</td>
                          <td className={`p-3 text-right ${row.call_change > 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {row.call_change > 0 ? '+' : ''}{row.call_change}%
                          </td>
                          <td className="p-3 text-right">{(row.put_oi / 100000).toFixed(2)}L</td>
                          <td className={`p-3 text-right ${row.put_change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {row.put_change > 0 ? '+' : ''}{row.put_change}%
                          </td>
                          <td className="p-3 text-center">
                            <Badge className={row.put_oi > row.call_oi ? 'bg-green-500' : 'bg-red-500'}>
                              {row.put_oi > row.call_oi ? 'Support' : 'Resistance'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </PageLayout>
  );
}

export default ExpiryDashboard;
