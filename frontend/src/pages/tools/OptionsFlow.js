import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Loader2, RefreshCcw, Activity, TrendingUp, TrendingDown, Zap, AlertTriangle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function OptionsFlow() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/options/unusual-activity`);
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

  const formatCr = (value) => {
    if (value === undefined || value === null) return '₹0';
    return '₹' + Number(value).toFixed(2) + ' Cr';
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '-';
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return timestamp;
    }
  };

  const getSignalColor = (signal) => {
    if (signal === 'Bullish') return 'bg-green-500';
    if (signal === 'Bearish') return 'bg-red-500';
    return 'bg-yellow-500';
  };

  const filteredData = data?.unusual_activity?.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'bullish') return item.signal === 'Bullish';
    if (filter === 'bearish') return item.signal === 'Bearish';
    if (filter === 'neutral') return item.signal !== 'Bullish' && item.signal !== 'Bearish';
    return true;
  }) || [];

  const bullishCount = data?.bullish_flow?.length || 0;
  const bearishCount = data?.bearish_flow?.length || 0;
  const neutralCount = data?.neutral_flow?.length || 0;

  return (
    <PageLayout title="Options Flow" subtitle="Track unusual options activity and smart money" showBackButton={true}>
      <div className="space-y-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4 flex-wrap">
            <Button onClick={fetchData} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
              Refresh
            </Button>
            <div className="flex gap-2">
              <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>
                All ({data?.unusual_activity?.length || 0})
              </Button>
              <Button variant={filter === 'bullish' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('bullish')}>
                <TrendingUp className="h-3 w-3 mr-1" /> Bullish ({bullishCount})
              </Button>
              <Button variant={filter === 'bearish' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('bearish')}>
                <TrendingDown className="h-3 w-3 mr-1" /> Bearish ({bearishCount})
              </Button>
              <Button variant={filter === 'neutral' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('neutral')}>
                <AlertTriangle className="h-3 w-3 mr-1" /> Neutral ({neutralCount})
              </Button>
            </div>
          </CardContent>
        </Card>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-6 w-6 mx-auto text-green-500 mb-1" />
                  <div className="text-2xl font-bold text-green-500">{bullishCount}</div>
                  <div className="text-sm text-muted-foreground">Bullish Flow</div>
                  <div className="text-xs text-green-500">{formatCr(data.total_bullish_premium_cr)}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10">
                <CardContent className="p-4 text-center">
                  <TrendingDown className="h-6 w-6 mx-auto text-red-500 mb-1" />
                  <div className="text-2xl font-bold text-red-500">{bearishCount}</div>
                  <div className="text-sm text-muted-foreground">Bearish Flow</div>
                  <div className="text-xs text-red-500">{formatCr(data.total_bearish_premium_cr)}</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10">
                <CardContent className="p-4 text-center">
                  <AlertTriangle className="h-6 w-6 mx-auto text-yellow-500 mb-1" />
                  <div className="text-2xl font-bold text-yellow-500">{neutralCount}</div>
                  <div className="text-sm text-muted-foreground">Neutral/Volatility</div>
                </CardContent>
              </Card>
              <Card className={`border-2 ${bullishCount > bearishCount ? 'border-green-500/50' : bearishCount > bullishCount ? 'border-red-500/50' : 'border-yellow-500/50'}`}>
                <CardContent className="p-4 text-center">
                  <Zap className="h-6 w-6 mx-auto text-yellow-500 mb-1" />
                  <div className={`text-xl font-bold ${bullishCount > bearishCount ? 'text-green-500' : bearishCount > bullishCount ? 'text-red-500' : 'text-yellow-500'}`}>
                    {bullishCount > bearishCount ? 'BULLISH' : bearishCount > bullishCount ? 'BEARISH' : 'NEUTRAL'}
                  </div>
                  <div className="text-sm text-muted-foreground">Net Sentiment</div>
                </CardContent>
              </Card>
            </div>

            {/* Options Flow Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Unusual Options Activity
                  <Badge variant="outline">{filteredData.length} signals</Badge>
                </CardTitle>
                <CardDescription>Large orders that may indicate institutional positioning</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3">Time</th>
                        <th className="text-left p-3">Symbol</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Strike</th>
                        <th className="text-center p-3">Activity</th>
                        <th className="text-right p-3">Premium</th>
                        <th className="text-center p-3">Expiry</th>
                        <th className="text-center p-3">Signal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="p-6 text-center text-muted-foreground">
                            No unusual activity detected at this time
                          </td>
                        </tr>
                      ) : (
                        filteredData.map((item, i) => (
                          <tr key={i} className="border-b hover:bg-muted/50">
                            <td className="p-3 text-muted-foreground">{formatTime(item.timestamp)}</td>
                            <td className="p-3 font-semibold">{item.symbol}</td>
                            <td className="p-3 text-right">₹{item.price?.toLocaleString() || '-'}</td>
                            <td className="p-3 text-right font-mono">{item.strike || '-'}</td>
                            <td className="p-3 text-center">
                              <Badge variant="outline">{item.activity_type || '-'}</Badge>
                            </td>
                            <td className="p-3 text-right font-semibold">{formatCr(item.premium_cr)}</td>
                            <td className="p-3 text-center">
                              <Badge variant="secondary">{item.expiry || '-'}</Badge>
                            </td>
                            <td className="p-3 text-center">
                              <Badge className={getSignalColor(item.signal)}>
                                {item.signal === 'Bullish' && <TrendingUp className="h-3 w-3 mr-1" />}
                                {item.signal === 'Bearish' && <TrendingDown className="h-3 w-3 mr-1" />}
                                {item.signal}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Top Symbols by Category */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-500 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" /> Bullish Flow
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(data.bullish_flow || []).slice(0, 5).map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-2 bg-green-500/5 rounded-lg">
                        <div>
                          <span className="font-semibold">{item.symbol}</span>
                          <div className="text-xs text-muted-foreground">{item.activity_type}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-green-500">{formatCr(item.premium_cr)}</div>
                          <div className="text-xs text-muted-foreground">Strike: {item.strike}</div>
                        </div>
                      </div>
                    ))}
                    {(!data.bullish_flow || data.bullish_flow.length === 0) && (
                      <div className="text-center text-muted-foreground py-4">No bullish flow detected</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-red-500 flex items-center gap-2">
                    <TrendingDown className="h-5 w-5" /> Bearish Flow
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(data.bearish_flow || []).slice(0, 5).map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-2 bg-red-500/5 rounded-lg">
                        <div>
                          <span className="font-semibold">{item.symbol}</span>
                          <div className="text-xs text-muted-foreground">{item.activity_type}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-red-500">{formatCr(item.premium_cr)}</div>
                          <div className="text-xs text-muted-foreground">Strike: {item.strike}</div>
                        </div>
                      </div>
                    ))}
                    {(!data.bearish_flow || data.bearish_flow.length === 0) && (
                      <div className="text-center text-muted-foreground py-4">No bearish flow detected</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-yellow-500 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" /> Volatility/Neutral
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(data.neutral_flow || []).slice(0, 5).map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-2 bg-yellow-500/5 rounded-lg">
                        <div>
                          <span className="font-semibold">{item.symbol}</span>
                          <div className="text-xs text-muted-foreground">{item.activity_type}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-yellow-500">{formatCr(item.premium_cr)}</div>
                          <div className="text-xs text-muted-foreground">Strike: {item.strike}</div>
                        </div>
                      </div>
                    ))}
                    {(!data.neutral_flow || data.neutral_flow.length === 0) && (
                      <div className="text-center text-muted-foreground py-4">No neutral flow detected</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Guide */}
            <Card>
              <CardHeader><CardTitle>📚 Reading Options Flow</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold mb-1">What is Unusual Activity?</h4>
                    <p className="text-muted-foreground">
                      Large volume trades, high premium orders, or unusual patterns can indicate smart money positioning.
                    </p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <h4 className="font-semibold text-green-600 mb-1">Bullish Signals</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• Large Call buying</li>
                      <li>• Put selling (aggressive)</li>
                      <li>• OTM call sweeps</li>
                    </ul>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg">
                    <h4 className="font-semibold text-red-600 mb-1">Bearish Signals</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• Large Put buying</li>
                      <li>• Call selling (aggressive)</li>
                      <li>• OTM put sweeps</li>
                    </ul>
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

export default OptionsFlow;
