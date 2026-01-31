import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Loader2, TrendingUp, TrendingDown, Eye, RefreshCcw } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function PatternScanner() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const fetchPatterns = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/pattern-scanner`);
      if (!response.ok) throw new Error('Failed to fetch patterns');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatterns();
  }, []);

  const PatternCard = ({ pattern }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-bold text-lg">{pattern.symbol}</h4>
            <p className="text-sm text-muted-foreground">₹{pattern.price}</p>
          </div>
          <Badge 
            className={
              pattern.pattern.includes('Bullish') || pattern.pattern.includes('Uptrend') 
                ? 'bg-green-500' 
                : pattern.pattern.includes('Bearish') || pattern.pattern.includes('Downtrend')
                ? 'bg-red-500'
                : 'bg-gray-500'
            }
          >
            {pattern.pattern}
          </Badge>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className={`flex items-center gap-1 ${pattern.change_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {pattern.change_pct >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            {pattern.change_pct?.toFixed(2)}%
          </span>
          <span className="text-sm text-muted-foreground">
            Confidence: {pattern.confidence}%
          </span>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <PageLayout 
      title="Pattern Recognition" 
      subtitle="Automatically detect chart patterns in F&O stocks"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Badge variant="outline" className="text-green-500 border-green-500">
              Bullish: {data?.total_bullish || 0}
            </Badge>
            <Badge variant="outline" className="text-red-500 border-red-500">
              Bearish: {data?.total_bearish || 0}
            </Badge>
            <Badge variant="outline">
              Neutral: {data?.total_neutral || 0}
            </Badge>
          </div>
          <Button onClick={fetchPatterns} disabled={loading} variant="outline">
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
            <span className="ml-2">Scanning for patterns...</span>
          </div>
        )}

        {data && (
          <Tabs defaultValue="bullish">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="bullish" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Bullish ({data.patterns.bullish?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="bearish" className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-500" />
                Bearish ({data.patterns.bearish?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="neutral" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Neutral ({data.patterns.neutral?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bullish" className="mt-4">
              {data.patterns.bullish?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.patterns.bullish.map((p, i) => (
                    <PatternCard key={i} pattern={p} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No bullish patterns detected currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="bearish" className="mt-4">
              {data.patterns.bearish?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.patterns.bearish.map((p, i) => (
                    <PatternCard key={i} pattern={p} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No bearish patterns detected currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="neutral" className="mt-4">
              {data.patterns.neutral?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.patterns.neutral.map((p, i) => (
                    <PatternCard key={i} pattern={p} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No neutral patterns detected currently
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Pattern Guide */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Pattern Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <h4 className="font-semibold text-green-600 mb-1">Double Bottom</h4>
                <p className="text-sm text-muted-foreground">W-shaped reversal pattern indicating potential upside</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <h4 className="font-semibold text-green-600 mb-1">Bullish Engulfing</h4>
                <p className="text-sm text-muted-foreground">Green candle completely engulfs previous red candle</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <h4 className="font-semibold text-green-600 mb-1">Uptrend (HH-HL)</h4>
                <p className="text-sm text-muted-foreground">Higher Highs and Higher Lows - trend continuation</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                <h4 className="font-semibold text-red-600 mb-1">Double Top</h4>
                <p className="text-sm text-muted-foreground">M-shaped reversal pattern indicating potential downside</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                <h4 className="font-semibold text-red-600 mb-1">Bearish Engulfing</h4>
                <p className="text-sm text-muted-foreground">Red candle completely engulfs previous green candle</p>
              </div>
              <div className="p-3 bg-gray-500/10 rounded-lg border border-gray-500/20">
                <h4 className="font-semibold mb-1">Consolidation</h4>
                <p className="text-sm text-muted-foreground">Price trading in a tight range - breakout expected</p>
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

export default PatternScanner;
