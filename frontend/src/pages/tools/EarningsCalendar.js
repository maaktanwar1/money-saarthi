import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Loader2, RefreshCcw, Calendar, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function EarningsCalendar() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/earnings-calendar`);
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

  const EarningsCard = ({ item }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-lg">{item.symbol}</h4>
            <p className="text-sm text-muted-foreground">₹{item.current_price}</p>
          </div>
          <Badge variant="outline">
            {item.quarter}
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Result Date</span>
            <span className="font-semibold">{item.date}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Days Away</span>
            <Badge className={item.days_away <= 7 ? 'bg-red-500' : item.days_away <= 14 ? 'bg-yellow-500' : 'bg-blue-500'}>
              {item.days_away} days
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Expected Move</span>
            <span className="font-semibold text-orange-500">±{item.expected_move_pct}%</span>
          </div>
          <div className="mt-2 p-2 bg-muted rounded text-center">
            <div className="text-xs text-muted-foreground mb-1">Expected Range</div>
            <div className="flex justify-between">
              <span className="text-red-500">₹{item.expected_range?.low}</span>
              <span className="text-muted-foreground">-</span>
              <span className="text-green-500">₹{item.expected_range?.high}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <PageLayout 
      title="Earnings Calendar" 
      subtitle="Upcoming corporate results and expected price moves"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {data && (
              <>
                <Badge className="bg-red-500">
                  This Week: {data.this_week?.length || 0}
                </Badge>
                <Badge className="bg-yellow-500">
                  Next Week: {data.next_week?.length || 0}
                </Badge>
                <Badge variant="outline">
                  Total: {data.total || 0}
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
          </div>
        )}

        {data && (
          <>
            {/* This Week */}
            {data.this_week?.length > 0 && (
              <Card className="border-red-500/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-500">
                    <AlertCircle className="h-5 w-5" />
                    This Week
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.this_week.map((item, i) => (
                      <EarningsCard key={i} item={item} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Next Week */}
            {data.next_week?.length > 0 && (
              <Card className="border-yellow-500/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-600">
                    <Calendar className="h-5 w-5" />
                    Next Week
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.next_week.map((item, i) => (
                      <EarningsCard key={i} item={item} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* All Upcoming */}
            <Card>
              <CardHeader>
                <CardTitle>All Upcoming Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3">Symbol</th>
                        <th className="text-left p-3">Date</th>
                        <th className="text-right p-3">Days</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Expected Move</th>
                        <th className="text-left p-3">Quarter</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.upcoming_earnings?.map((item, i) => (
                        <tr key={i} className="border-b hover:bg-muted/50">
                          <td className="p-3 font-semibold">{item.symbol}</td>
                          <td className="p-3">{item.date}</td>
                          <td className="p-3 text-right">
                            <Badge variant={item.days_away <= 7 ? 'destructive' : 'outline'}>
                              {item.days_away}d
                            </Badge>
                          </td>
                          <td className="p-3 text-right">₹{item.current_price}</td>
                          <td className="p-3 text-right text-orange-500">±{item.expected_move_pct}%</td>
                          <td className="p-3">{item.quarter}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Trading Tips */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Earnings Trading Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <h4 className="font-semibold text-green-600 mb-1">Pre-Earnings Play</h4>
                <p className="text-sm text-muted-foreground">
                  IV typically rises before results. Sell premium if you expect stock to stay in range.
                </p>
              </div>
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <h4 className="font-semibold text-blue-600 mb-1">Post-Earnings Play</h4>
                <p className="text-sm text-muted-foreground">
                  IV crush after results. Buy premium if expecting a big move.
                </p>
              </div>
              <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <h4 className="font-semibold text-orange-600 mb-1">Straddle Strategy</h4>
                <p className="text-sm text-muted-foreground">
                  Buy ATM Call + Put if expecting move larger than expected range.
                </p>
              </div>
              <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                <h4 className="font-semibold text-purple-600 mb-1">Iron Condor</h4>
                <p className="text-sm text-muted-foreground">
                  Sell premium outside expected range if expecting stock to stay within bounds.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}

export default EarningsCalendar;
