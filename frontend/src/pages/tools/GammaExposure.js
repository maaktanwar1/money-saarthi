import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Loader2, RefreshCcw, Zap, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function GammaExposure() {
  const [symbol, setSymbol] = useState('NIFTY');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/options/gex/${symbol}`);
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

  const formatGex = (value) => {
    if (Math.abs(value) >= 1000000000) return (value / 1000000000).toFixed(2) + 'B';
    if (Math.abs(value) >= 1000000) return (value / 1000000).toFixed(2) + 'M';
    return value.toLocaleString();
  };

  return (
    <PageLayout title="Gamma Exposure (GEX)" subtitle="Market maker hedging pressure analysis" showBackButton={true}>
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
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
              Calculate GEX
            </Button>
          </CardContent>
        </Card>

        {error && <Card className="border-red-500/50 bg-red-500/10"><CardContent className="p-4 text-red-500">{error}</CardContent></Card>}
        {loading && !data && <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>}

        {data && (
          <>
            {/* Key Levels */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Spot Price</div>
                  <div className="text-2xl font-bold">₹{data.spot_price?.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card className="border-green-500/50">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-green-500 flex items-center justify-center gap-1">
                    <TrendingUp className="h-4 w-4" /> Max +GEX
                  </div>
                  <div className="text-2xl font-bold">{data.key_levels?.max_positive_gex_strike}</div>
                  <div className="text-xs text-muted-foreground">Support Level</div>
                </CardContent>
              </Card>
              <Card className="border-yellow-500/50">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-yellow-500 flex items-center justify-center gap-1">
                    <Zap className="h-4 w-4" /> Max -GEX
                  </div>
                  <div className="text-2xl font-bold">{data.key_levels?.max_negative_gex_strike}</div>
                  <div className="text-xs text-muted-foreground">Resistance Level</div>
                </CardContent>
              </Card>
              <Card className={`${data.summary?.net_gex_mn > 0 ? 'border-green-500/50 bg-green-500/5' : 'border-red-500/50 bg-red-500/5'}`}>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Net GEX</div>
                  <div className={`text-2xl font-bold ${data.summary?.net_gex_mn > 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {data.summary?.net_gex_mn?.toFixed(2)}M
                  </div>
                  <Badge className={data.summary?.net_gex_mn > 0 ? 'bg-green-500' : 'bg-red-500'}>
                    {data.summary?.gex_regime}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* Market Implications */}
            <Card className={`border-2 ${data.summary?.net_gex_mn > 0 ? 'border-green-500/30' : 'border-red-500/30'}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Market Implications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-lg ${data.summary?.net_gex_mn > 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                    <h4 className="font-semibold mb-2">Current Regime: {data.summary?.gex_regime}</h4>
                    <p className="text-sm text-muted-foreground">
                      {data.summary?.net_gex_mn > 0 ? (
                        "Positive GEX means market makers are long gamma. They will sell into rallies and buy dips, dampening volatility and keeping prices range-bound."
                      ) : (
                        "Negative GEX means market makers are short gamma. They will buy rallies and sell dips, amplifying moves and increasing volatility."
                      )}
                    </p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold mb-2">Trading Implications</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {data.summary?.net_gex_mn > 0 ? (
                        <>
                          <li>• Mean reversion strategies favored</li>
                          <li>• Sell premium strategies work well</li>
                          <li>• Expect smaller daily ranges</li>
                          <li>• Support/Resistance levels hold better</li>
                        </>
                      ) : (
                        <>
                          <li>• Momentum strategies favored</li>
                          <li>• Buy premium strategies work well</li>
                          <li>• Expect larger daily ranges</li>
                          <li>• Breakouts more likely to follow through</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* GEX by Strike */}
            <Card>
              <CardHeader>
                <CardTitle>GEX Distribution by Strike</CardTitle>
                <CardDescription>Green = Positive GEX (Support), Red = Negative GEX (Resistance)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.gex_data?.map((row, i) => {
                    const maxGex = Math.max(...data.gex_data.map(r => Math.abs(r.net_gex)));
                    const barWidth = (Math.abs(row.net_gex) / maxGex) * 100;
                    const isAtm = row.strike === data.atm_strike;
                    
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-20 text-right font-mono text-sm">
                          {row.strike}
                          {isAtm && <Badge className="ml-1 text-xs">ATM</Badge>}
                        </div>
                        <div className="flex-1 flex items-center">
                          {row.net_gex < 0 && (
                            <div className="flex-1 flex justify-end">
                              <div 
                                className="bg-red-500 h-6 rounded-l"
                                style={{ width: `${barWidth / 2}%` }}
                              />
                            </div>
                          )}
                          <div className="w-px bg-border h-6" />
                          {row.net_gex >= 0 && (
                            <div className="flex-1">
                              <div 
                                className="bg-green-500 h-6 rounded-r"
                                style={{ width: `${barWidth / 2}%` }}
                              />
                            </div>
                          )}
                        </div>
                        <div className={`w-24 text-right text-sm ${row.net_gex >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {row.net_gex?.toFixed(2)}M
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Detailed Table */}
            <Card>
              <CardHeader><CardTitle>Detailed GEX Analysis</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-3">Strike</th>
                        <th className="text-right p-3">Call GEX</th>
                        <th className="text-right p-3">Put GEX</th>
                        <th className="text-right p-3">Net GEX</th>
                        <th className="text-right p-3">Call OI</th>
                        <th className="text-right p-3">Put OI</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.gex_data?.map((row, i) => {
                        const isAtm = row.strike === data.atm_strike;
                        return (
                          <tr key={i} className={`border-b hover:bg-muted/50 ${isAtm ? 'bg-primary/5' : ''}`}>
                            <td className="p-3 text-right font-semibold">{row.strike}</td>
                            <td className="p-3 text-right text-green-500">{row.call_gex?.toFixed(2)}M</td>
                            <td className="p-3 text-right text-red-500">{row.put_gex?.toFixed(2)}M</td>
                            <td className={`p-3 text-right font-semibold ${row.net_gex >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {row.net_gex?.toFixed(2)}M
                            </td>
                            <td className="p-3 text-right">{row.call_oi?.toLocaleString()}</td>
                            <td className="p-3 text-right">{row.put_oi?.toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Guide */}
            <Card>
              <CardHeader><CardTitle>📚 Understanding GEX</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold mb-1">What is GEX?</h4>
                    <p className="text-muted-foreground">
                      Gamma Exposure measures how much market makers need to hedge as price moves, affecting market behavior.
                    </p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <h4 className="font-semibold text-green-600 mb-1">Positive GEX</h4>
                    <p className="text-muted-foreground">
                      Market makers sell rallies, buy dips. Low volatility, mean reversion. Pinning near strikes.
                    </p>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg">
                    <h4 className="font-semibold text-red-600 mb-1">Negative GEX</h4>
                    <p className="text-muted-foreground">
                      Market makers buy rallies, sell dips. High volatility, momentum. Explosive moves possible.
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

export default GammaExposure;
