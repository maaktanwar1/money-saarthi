import React, { useState } from 'react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Loader2, Search, Sparkles, TrendingUp, TrendingDown, ArrowRight, Lightbulb } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function AIScreener() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  const exampleQueries = [
    "IT stocks with RSI below 30",
    "Banking stocks above 200 DMA",
    "Pharma stocks with high volume",
    "Metal stocks down 5%",
    "Auto stocks below 50 DMA",
    "FMCG stocks RSI above 70"
  ];

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/ai-screener`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout 
      title="AI Stock Screener" 
      subtitle="Natural language stock screening powered by AI"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Search Box */}
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Ask in Plain English
            </CardTitle>
            <CardDescription>
              Describe what stocks you're looking for. Our AI will understand and filter for you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., 'IT stocks with RSI below 30 and above 200 DMA'"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="text-lg h-12"
              />
              <Button onClick={handleSearch} disabled={loading} className="h-12 px-6">
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
              </Button>
            </div>
            
            {/* Example Queries */}
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-2 flex items-center gap-1">
                <Lightbulb className="h-4 w-4" /> Try these examples:
              </p>
              <div className="flex flex-wrap gap-2">
                {exampleQueries.map((eq, i) => (
                  <Badge 
                    key={i}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                    onClick={() => {
                      setQuery(eq);
                      setTimeout(handleSearch, 100);
                    }}
                  >
                    {eq}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parsed Query */}
        {results?.parsed && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Query Understood</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {results.parsed.sector && (
                  <Badge className="bg-blue-500">Sector: {results.parsed.sector}</Badge>
                )}
                {results.parsed.conditions?.map((cond, i) => (
                  <Badge key={i} variant="outline">
                    {cond.field} {cond.op} {String(cond.value)}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error */}
        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4">
              <p className="text-red-500">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {results && (
          <Card>
            <CardHeader>
              <CardTitle>
                Found {results.count} Stocks
              </CardTitle>
              <CardDescription>
                Matching your criteria: "{results.query}"
              </CardDescription>
            </CardHeader>
            <CardContent>
              {results.results?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3">Symbol</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Change %</th>
                        <th className="text-right p-3">RSI</th>
                        <th className="text-center p-3">200 DMA</th>
                        <th className="text-center p-3">50 DMA</th>
                        <th className="text-right p-3">Vol Ratio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.results.map((stock, i) => (
                        <tr 
                          key={i} 
                          className="border-b hover:bg-muted/50 cursor-pointer"
                          onClick={() => setSelectedStock(stock.symbol)}
                        >
                          <td className="p-3 font-semibold">{stock.symbol}</td>
                          <td className="p-3 text-right">₹{stock.price?.toLocaleString()}</td>
                          <td className={`p-3 text-right ${stock.change_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            <span className="flex items-center justify-end gap-1">
                              {stock.change_pct >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                              {stock.change_pct?.toFixed(2)}%
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <span className={
                              stock.rsi < 30 ? 'text-green-500 font-semibold' :
                              stock.rsi > 70 ? 'text-red-500 font-semibold' : ''
                            }>
                              {stock.rsi}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            {stock.above_200dma !== null && (
                              <Badge variant={stock.above_200dma ? "default" : "destructive"}>
                                {stock.above_200dma ? "Above" : "Below"}
                              </Badge>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            {stock.above_50dma !== null && (
                              <Badge variant={stock.above_50dma ? "default" : "destructive"}>
                                {stock.above_50dma ? "Above" : "Below"}
                              </Badge>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <span className={stock.volume_ratio > 1.5 ? 'text-yellow-500 font-semibold' : ''}>
                              {stock.volume_ratio}x
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No stocks found matching your criteria. Try a different query.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Screener Tips */}
        <Card>
          <CardHeader>
            <CardTitle>💡 Screening Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Oversold Stocks</h4>
                <p className="text-muted-foreground">Look for RSI below 30 - potential bounce candidates</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Trend Following</h4>
                <p className="text-muted-foreground">Stocks above 200 DMA are in long-term uptrend</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Volume Confirmation</h4>
                <p className="text-muted-foreground">High volume moves have more conviction</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Sector Rotation</h4>
                <p className="text-muted-foreground">Different sectors outperform at different times</p>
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

export default AIScreener;
