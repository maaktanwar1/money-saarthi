import React, { useState } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Loader2, Calculator, PlusCircle, Trash2 } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function TaxCalculator() {
  const [trades, setTrades] = useState([
    { symbol: 'RELIANCE', buy_date: '2024-01-15', sell_date: '2024-06-15', buy_price: 2400, sell_price: 2600, quantity: 10 }
  ]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addTrade = () => {
    setTrades([...trades, { symbol: '', buy_date: '', sell_date: '', buy_price: 0, sell_price: 0, quantity: 1 }]);
  };

  const removeTrade = (index) => {
    setTrades(trades.filter((_, i) => i !== index));
  };

  const updateTrade = (index, field, value) => {
    const updated = [...trades];
    if (['buy_price', 'sell_price', 'quantity'].includes(field)) {
      updated[index][field] = parseFloat(value) || 0;
    } else if (field === 'symbol') {
      updated[index][field] = value.toUpperCase();
    } else {
      updated[index][field] = value;
    }
    setTrades(updated);
  };

  const calculateTax = async () => {
    const validTrades = trades.filter(t => t.symbol && t.buy_date && t.buy_price && t.sell_price);
    if (validTrades.length === 0) {
      alert('Please add at least one complete trade');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tools/tax-calculator`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validTrades)
      });

      if (!response.ok) throw new Error('Calculation failed');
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
      title="Tax Calculator" 
      subtitle="Calculate STCG & LTCG tax on your equity trades"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Input Trades */}
        <Card>
          <CardHeader>
            <CardTitle>Enter Your Trades</CardTitle>
            <CardDescription>Add buy/sell transactions to calculate tax liability</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trades.map((trade, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Trade #{index + 1}</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTrade(index)}
                      className="text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    <Input
                      placeholder="Symbol"
                      value={trade.symbol}
                      onChange={(e) => updateTrade(index, 'symbol', e.target.value)}
                    />
                    <Input
                      type="date"
                      value={trade.buy_date}
                      onChange={(e) => updateTrade(index, 'buy_date', e.target.value)}
                    />
                    <Input
                      type="date"
                      value={trade.sell_date}
                      onChange={(e) => updateTrade(index, 'sell_date', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Buy Price"
                      value={trade.buy_price || ''}
                      onChange={(e) => updateTrade(index, 'buy_price', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Sell Price"
                      value={trade.sell_price || ''}
                      onChange={(e) => updateTrade(index, 'sell_price', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={trade.quantity || ''}
                      onChange={(e) => updateTrade(index, 'quantity', e.target.value)}
                    />
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <Button variant="outline" onClick={addTrade}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Trade
                </Button>
                <Button onClick={calculateTax} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Calculating...
                    </>
                  ) : (
                    <>
                      <Calculator className="h-4 w-4 mr-2" />
                      Calculate Tax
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
            {/* P&L Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Short Term (STCG)</CardTitle>
                  <CardDescription>Holding ≤ 1 year</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Profit</span>
                      <span className="text-green-500">₹{results.summary?.stcg_profit?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Loss</span>
                      <span className="text-red-500">₹{results.summary?.stcg_loss?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-2">
                      <span>Net STCG</span>
                      <span className={results.summary?.net_stcg >= 0 ? 'text-green-500' : 'text-red-500'}>
                        ₹{results.summary?.net_stcg?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Long Term (LTCG)</CardTitle>
                  <CardDescription>Holding &gt; 1 year</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Profit</span>
                      <span className="text-green-500">₹{results.summary?.ltcg_profit?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Loss</span>
                      <span className="text-red-500">₹{results.summary?.ltcg_loss?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-2">
                      <span>Net LTCG</span>
                      <span className={results.summary?.net_ltcg >= 0 ? 'text-green-500' : 'text-red-500'}>
                        ₹{results.summary?.net_ltcg?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border-red-500/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base text-red-600">Total Tax Liability</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-500">
                    ₹{results.tax_calculation?.total_tax?.toLocaleString()}
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    Including 4% Cess
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tax Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Tax Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                    <div>
                      <div className="text-sm text-muted-foreground">STCG Tax Rate</div>
                      <div className="font-semibold">{results.tax_calculation?.stcg_tax_rate}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">STCG Tax</div>
                      <div className="font-semibold">₹{results.tax_calculation?.stcg_tax?.toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                    <div>
                      <div className="text-sm text-muted-foreground">LTCG Exemption</div>
                      <div className="font-semibold text-green-500">₹{results.tax_calculation?.ltcg_exemption?.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Taxable LTCG</div>
                      <div className="font-semibold">₹{results.tax_calculation?.taxable_ltcg?.toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                    <div>
                      <div className="text-sm text-muted-foreground">LTCG Tax Rate</div>
                      <div className="font-semibold">{results.tax_calculation?.ltcg_tax_rate}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">LTCG Tax</div>
                      <div className="font-semibold">₹{results.tax_calculation?.ltcg_tax?.toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                    <div>
                      <div className="text-sm text-muted-foreground">Cess Rate</div>
                      <div className="font-semibold">{results.tax_calculation?.cess_rate}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Cess Amount</div>
                      <div className="font-semibold">₹{results.tax_calculation?.cess?.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trade Details */}
            <Card>
              <CardHeader>
                <CardTitle>Trade Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3">Symbol</th>
                        <th className="text-left p-3">Buy Date</th>
                        <th className="text-left p-3">Sell Date</th>
                        <th className="text-right p-3">Days Held</th>
                        <th className="text-right p-3">P&L</th>
                        <th className="text-center p-3">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.trades?.map((trade, i) => (
                        <tr key={i} className="border-b hover:bg-muted/50">
                          <td className="p-3 font-semibold">{trade.symbol}</td>
                          <td className="p-3">{trade.buy_date}</td>
                          <td className="p-3">{trade.sell_date}</td>
                          <td className="p-3 text-right">{trade.holding_days}</td>
                          <td className={`p-3 text-right ${trade.profit_loss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            ₹{trade.profit_loss?.toLocaleString()}
                          </td>
                          <td className="p-3 text-center">
                            <Badge variant={trade.type === 'LTCG' ? 'default' : 'secondary'}>
                              {trade.type}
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

        {/* Tax Info */}
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardHeader>
            <CardTitle>📚 Tax Rates (FY 2024-25)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">STCG (Short Term)</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Holding period: ≤ 12 months</li>
                  <li>• Tax Rate: 20%</li>
                  <li>• No exemption limit</li>
                </ul>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">LTCG (Long Term)</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Holding period: &gt; 12 months</li>
                  <li>• Tax Rate: 12.5%</li>
                  <li>• Exemption: ₹1.25 Lakh</li>
                </ul>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              <strong>⚠️ Disclaimer:</strong> {results?.note || "This is for educational purposes. Consult a Chartered Accountant for actual tax filing."}
            </p>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}

export default TaxCalculator;
