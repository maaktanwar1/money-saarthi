import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Loader2, RefreshCcw } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function CorrelationMatrix() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sector, setSector] = useState('');

  const sectors = [
    { value: '', label: 'Major Stocks (All Sectors)' },
    { value: 'Financial Services', label: 'Financial Services' },
    { value: 'Information Technology', label: 'Information Technology' },
    { value: 'Oil, Gas & Energy', label: 'Oil, Gas & Energy' },
    { value: 'Automobile & Auto Components', label: 'Automobile' },
    { value: 'Healthcare & Pharmaceuticals', label: 'Healthcare' }
  ];

  const fetchCorrelation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const url = sector 
        ? `${API_BASE_URL}/api/tools/correlation-matrix?sector=${encodeURIComponent(sector)}`
        : `${API_BASE_URL}/api/tools/correlation-matrix`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch correlation data');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCorrelation();
  }, [sector]);

  const getCorrelationColor = (value) => {
    if (value >= 0.7) return 'bg-green-600 text-white';
    if (value >= 0.4) return 'bg-green-500/60 text-white';
    if (value >= 0) return 'bg-green-500/20 text-green-300';
    if (value >= -0.4) return 'bg-red-500/20 text-red-300';
    if (value >= -0.7) return 'bg-red-500/60 text-white';
    return 'bg-red-600 text-white';
  };

  return (
    <PageLayout 
      title="Correlation Matrix" 
      subtitle="See how stocks move together for better diversification"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Controls */}
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex-1">
              <Select value={sector} onValueChange={setSector}>
                <SelectTrigger>
                  <SelectValue placeholder="Select sector" />
                </SelectTrigger>
                <SelectContent>
                  {sectors.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={fetchCorrelation} disabled={loading} variant="outline">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
              Refresh
            </Button>
          </CardContent>
        </Card>

        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4 text-red-500">{error}</CardContent>
          </Card>
        )}

        {loading && !data && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Calculating correlations...</span>
          </div>
        )}

        {data && (
          <>
            {/* Matrix */}
            <Card>
              <CardHeader>
                <CardTitle>Correlation Matrix</CardTitle>
                <CardDescription>
                  Based on {data.period} daily returns. Values range from -1 (inverse) to +1 (perfect correlation).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr>
                        <th className="p-2 text-xs font-medium"></th>
                        {data.symbols?.map(sym => (
                          <th key={sym} className="p-2 text-xs font-medium transform -rotate-45 origin-left">
                            {sym}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.symbols?.map((sym, i) => (
                        <tr key={sym}>
                          <td className="p-2 text-xs font-medium whitespace-nowrap">{sym}</td>
                          {data.matrix[i]?.map((val, j) => (
                            <td 
                              key={j} 
                              className={`p-1 text-center text-xs ${getCorrelationColor(val)}`}
                              title={`${data.symbols[i]} vs ${data.symbols[j]}: ${val}`}
                            >
                              {i === j ? '-' : val?.toFixed(2)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Highly Correlated Pairs */}
            {data.highly_correlated_pairs?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>🔗 Highly Correlated Pairs</CardTitle>
                  <CardDescription>
                    Pairs with correlation above 0.7 or below -0.7
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {data.highly_correlated_pairs.map((pair, i) => (
                      <div 
                        key={i}
                        className={`p-3 rounded-lg border ${
                          pair.correlation > 0 ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-semibold">{pair.stock1} ↔ {pair.stock2}</span>
                          <Badge className={pair.correlation > 0 ? 'bg-green-500' : 'bg-red-500'}>
                            {pair.correlation}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{pair.relationship}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Legend & Tips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>📊 Color Legend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-green-600 rounded"></div>
                      <span className="text-sm">0.7 to 1.0 - Very Strong Positive</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-green-400 rounded"></div>
                      <span className="text-sm">0.4 to 0.7 - Moderate Positive</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-green-100 rounded border"></div>
                      <span className="text-sm">0 to 0.4 - Weak Positive</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-red-100 rounded border"></div>
                      <span className="text-sm">-0.4 to 0 - Weak Negative</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-red-400 rounded"></div>
                      <span className="text-sm">-0.7 to -0.4 - Moderate Negative</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-red-600 rounded"></div>
                      <span className="text-sm">-1.0 to -0.7 - Very Strong Negative</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>💡 Portfolio Tips</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    <strong>Diversification:</strong> Choose stocks with low or negative correlation 
                    to reduce portfolio volatility.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Pairs Trading:</strong> Highly correlated stocks can be used for pairs 
                    trading strategies.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Sector Concentration:</strong> Stocks in the same sector tend to be 
                    highly correlated.
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
}

export default CorrelationMatrix;
