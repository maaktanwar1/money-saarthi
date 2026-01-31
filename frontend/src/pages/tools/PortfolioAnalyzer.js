import React, { useState } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Loader2, Calculator, PlusCircle, Trash2, PieChart } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function PortfolioAnalyzer() {
  const [holdings, setHoldings] = useState([
    { symbol: 'RELIANCE', quantity: 10 },
    { symbol: 'TCS', quantity: 5 },
    { symbol: 'HDFCBANK', quantity: 15 }
  ]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addHolding = () => {
    setHoldings([...holdings, { symbol: '', quantity: 1 }]);
  };

  const removeHolding = (index) => {
    setHoldings(holdings.filter((_, i) => i !== index));
  };

  const updateHolding = (index, field, value) => {
    const updated = [...holdings];
    updated[index][field] = field === 'quantity' ? parseInt(value) || 0 : value.toUpperCase();
    setHoldings(updated);
  };

  const analyzePortfolio = async () => {
    const validHoldings = holdings.filter(h => h.symbol && h.quantity > 0);
    if (validHoldings.length === 0) {
      alert('Please add at least one holding');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/portfolio-analyzer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validHoldings)
      });

      if (!response.ok) throw new Error('Analysis failed');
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
      title="Portfolio Analyzer" 
      subtitle="Calculate Beta, Sharpe Ratio, Drawdown & CAGR"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Input Holdings */}
        <Card>
          <CardHeader>
            <CardTitle>Enter Your Holdings</CardTitle>
            <CardDescription>Add stocks and quantities to analyze</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {holdings.map((holding, index) => (
                <div key={index} className="flex gap-3 items-center">
                  <Input
                    placeholder="Symbol (e.g., RELIANCE)"
                    value={holding.symbol}
                    onChange={(e) => updateHolding(index, 'symbol', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={holding.quantity}
                    onChange={(e) => updateHolding(index, 'quantity', e.target.value)}
                    className="w-24"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeHolding(index)}
                    className="text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Button variant="outline" onClick={addHolding}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Stock
                </Button>
                <Button onClick={analyzePortfolio} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Calculator className="h-4 w-4 mr-2" />
                      Analyze Portfolio
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4 text-red-500">{error}</CardContent>
          </Card>
        )}

        {results && (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Total Value</div>
                  <div className="text-2xl font-bold">₹{results.total_value?.toLocaleString()}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Portfolio Beta</div>
                  <div className={`text-2xl font-bold ${
                    results.metrics?.portfolio_beta > 1.2 ? 'text-red-500' :
                    results.metrics?.portfolio_beta < 0.8 ? 'text-green-500' : ''
                  }`}>
                    {results.metrics?.portfolio_beta}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Sharpe Ratio</div>
                  <div className={`text-2xl font-bold ${
                    results.metrics?.sharpe_ratio > 1 ? 'text-green-500' :
                    results.metrics?.sharpe_ratio < 0 ? 'text-red-500' : ''
                  }`}>
                    {results.metrics?.sharpe_ratio}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">Max Drawdown</div>
                  <div className="text-2xl font-bold text-red-500">
                    {results.metrics?.max_drawdown_pct}%
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-muted-foreground">CAGR</div>
                  <div className={`text-2xl font-bold ${results.metrics?.cagr_pct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {results.metrics?.cagr_pct}%
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Risk Assessment */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Badge className={`text-lg py-2 px-4 ${
                    results.risk_level === 'High' ? 'bg-red-500' :
                    results.risk_level === 'Low' ? 'bg-green-500' : 'bg-yellow-500'
                  }`}>
                    {results.risk_level} Risk
                  </Badge>
                  <p className="text-muted-foreground">
                    {results.risk_level === 'High' && 'Portfolio is more volatile than the market. Consider adding defensive stocks.'}
                    {results.risk_level === 'Low' && 'Portfolio is less volatile than the market. May underperform in bull markets.'}
                    {results.risk_level === 'Moderate' && 'Portfolio has balanced risk similar to the market.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Holdings Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Holdings Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3">Symbol</th>
                        <th className="text-right p-3">Qty</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Value</th>
                        <th className="text-right p-3">Weight</th>
                        <th className="text-right p-3">Beta</th>
                        <th className="text-right p-3">Volatility</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.holdings?.map((h, i) => (
                        <tr key={i} className="border-b hover:bg-muted/50">
                          <td className="p-3 font-semibold">{h.symbol}</td>
                          <td className="p-3 text-right">{h.quantity}</td>
                          <td className="p-3 text-right">₹{h.current_price}</td>
                          <td className="p-3 text-right">₹{h.value?.toLocaleString()}</td>
                          <td className="p-3 text-right">{h.weight}%</td>
                          <td className={`p-3 text-right ${h.beta > 1.2 ? 'text-red-500' : h.beta < 0.8 ? 'text-green-500' : ''}`}>
                            {h.beta}
                          </td>
                          <td className="p-3 text-right">{h.volatility}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Sector Allocation */}
            {results.sector_allocation && Object.keys(results.sector_allocation).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Sector Allocation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {Object.entries(results.sector_allocation).map(([sector, weight]) => (
                      <div key={sector} className="p-3 bg-muted rounded-lg">
                        <div className="text-sm text-muted-foreground truncate">{sector}</div>
                        <div className="text-lg font-bold">{weight.toFixed(1)}%</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Guide */}
        <Card>
          <CardHeader>
            <CardTitle>📚 Metrics Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Beta</h4>
                <p className="text-sm text-muted-foreground">
                  Measures volatility vs Nifty. β &gt; 1 = more volatile, β &lt; 1 = less volatile
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Sharpe Ratio</h4>
                <p className="text-sm text-muted-foreground">
                  Risk-adjusted returns. &gt; 1 = good, &gt; 2 = excellent
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">Max Drawdown</h4>
                <p className="text-sm text-muted-foreground">
                  Largest peak-to-trough decline. Lower is better.
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-1">CAGR</h4>
                <p className="text-sm text-muted-foreground">
                  Compound Annual Growth Rate. Compare with Nifty's ~12% CAGR.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}

export default PortfolioAnalyzer;
