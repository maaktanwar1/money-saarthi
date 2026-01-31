import React, { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Loader2, Wallet, TrendingUp, TrendingDown, ShoppingCart, Tag, RefreshCcw, RotateCcw, PlusCircle, MinusCircle } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

function PaperTrading() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tradeDialog, setTradeDialog] = useState(false);
  const [tradeForm, setTradeForm] = useState({
    symbol: '',
    action: 'BUY',
    quantity: 1
  });
  const [tradeLoading, setTradeLoading] = useState(false);
  
  // For demo, use a fixed user ID (in production, use auth)
  const userId = 'demo_user_001';

  const fetchPortfolio = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/paper-trading/portfolio/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      const data = await response.json();
      setPortfolio(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const executeTrade = async () => {
    if (!tradeForm.symbol || tradeForm.quantity < 1) return;
    
    setTradeLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/paper-trading/trade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          symbol: tradeForm.symbol.toUpperCase(),
          action: tradeForm.action,
          quantity: tradeForm.quantity
        })
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Trade failed');
      }
      
      setTradeDialog(false);
      setTradeForm({ symbol: '', action: 'BUY', quantity: 1 });
      fetchPortfolio();
    } catch (err) {
      alert(err.message);
    } finally {
      setTradeLoading(false);
    }
  };

  const resetPortfolio = async () => {
    if (!window.confirm('Are you sure you want to reset your portfolio? All trades will be lost.')) return;
    
    try {
      await fetch(`${API_BASE_URL}/api/paper-trading/reset/${userId}`, { method: 'POST' });
      fetchPortfolio();
    } catch (err) {
      alert('Failed to reset portfolio');
    }
  };

  const quickTrade = (symbol, action) => {
    setTradeForm({ symbol, action, quantity: 1 });
    setTradeDialog(true);
  };

  return (
    <PageLayout 
      title="Paper Trading" 
      subtitle="Practice trading with ₹10,00,000 virtual money"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                  <p className="text-2xl font-bold">₹{portfolio?.total_value?.toLocaleString() || '10,00,000'}</p>
                </div>
                <Wallet className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Cash Available</p>
                  <p className="text-xl font-bold">₹{portfolio?.cash?.toLocaleString() || '10,00,000'}</p>
                </div>
                <Tag className="h-6 w-6 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Invested</p>
                  <p className="text-xl font-bold">₹{portfolio?.total_invested?.toLocaleString() || '0'}</p>
                </div>
                <ShoppingCart className="h-6 w-6 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card className={portfolio?.total_pnl >= 0 ? 'border-green-500/30' : 'border-red-500/30'}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total P&L</p>
                  <p className={`text-xl font-bold ${portfolio?.total_pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {portfolio?.total_pnl >= 0 ? '+' : ''}₹{portfolio?.total_pnl?.toLocaleString() || '0'}
                    <span className="text-sm ml-1">({portfolio?.total_pnl_pct || 0}%)</span>
                  </p>
                </div>
                {portfolio?.total_pnl >= 0 ? 
                  <TrendingUp className="h-6 w-6 text-green-500" /> : 
                  <TrendingDown className="h-6 w-6 text-red-500" />
                }
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Dialog open={tradeDialog} onOpenChange={setTradeDialog}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="h-4 w-4 mr-2" />
                New Trade
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Execute Trade</DialogTitle>
                <DialogDescription>
                  Place a paper trade with virtual money
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Symbol</label>
                  <Input
                    placeholder="e.g., RELIANCE"
                    value={tradeForm.symbol}
                    onChange={(e) => setTradeForm({...tradeForm, symbol: e.target.value.toUpperCase()})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Action</label>
                  <div className="flex gap-2">
                    <Button
                      variant={tradeForm.action === 'BUY' ? 'default' : 'outline'}
                      className={tradeForm.action === 'BUY' ? 'bg-green-500 hover:bg-green-600' : ''}
                      onClick={() => setTradeForm({...tradeForm, action: 'BUY'})}
                    >
                      Buy
                    </Button>
                    <Button
                      variant={tradeForm.action === 'SELL' ? 'default' : 'outline'}
                      className={tradeForm.action === 'SELL' ? 'bg-red-500 hover:bg-red-600' : ''}
                      onClick={() => setTradeForm({...tradeForm, action: 'SELL'})}
                    >
                      Sell
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Quantity</label>
                  <Input
                    type="number"
                    min="1"
                    value={tradeForm.quantity}
                    onChange={(e) => setTradeForm({...tradeForm, quantity: parseInt(e.target.value) || 1})}
                  />
                </div>
                <Button 
                  onClick={executeTrade} 
                  disabled={tradeLoading || !tradeForm.symbol}
                  className="w-full"
                >
                  {tradeLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Executing...
                    </>
                  ) : (
                    `${tradeForm.action} ${tradeForm.quantity} ${tradeForm.symbol || 'shares'}`
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline" onClick={fetchPortfolio} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCcw className="h-4 w-4 mr-2" />}
            Refresh
          </Button>
          
          <Button variant="outline" onClick={resetPortfolio} className="text-red-500 hover:text-red-600">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset Portfolio
          </Button>
        </div>

        {error && (
          <Card className="border-red-500/50 bg-red-500/10">
            <CardContent className="p-4 text-red-500">{error}</CardContent>
          </Card>
        )}

        {/* Holdings */}
        <Card>
          <CardHeader>
            <CardTitle>Holdings</CardTitle>
            <CardDescription>
              {portfolio?.holdings?.length || 0} stocks in portfolio
            </CardDescription>
          </CardHeader>
          <CardContent>
            {portfolio?.holdings?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-right p-3">Qty</th>
                      <th className="text-right p-3">Avg Price</th>
                      <th className="text-right p-3">Current</th>
                      <th className="text-right p-3">Invested</th>
                      <th className="text-right p-3">Current Value</th>
                      <th className="text-right p-3">P&L</th>
                      <th className="text-center p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.holdings.map((holding, i) => (
                      <tr key={i} className="border-b hover:bg-muted/50">
                        <td className="p-3 font-semibold">{holding.symbol}</td>
                        <td className="p-3 text-right">{holding.quantity}</td>
                        <td className="p-3 text-right">₹{holding.avg_price}</td>
                        <td className="p-3 text-right">₹{holding.current_price}</td>
                        <td className="p-3 text-right">₹{holding.invested?.toLocaleString()}</td>
                        <td className="p-3 text-right">₹{holding.current_value?.toLocaleString()}</td>
                        <td className={`p-3 text-right ${holding.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {holding.pnl >= 0 ? '+' : ''}₹{holding.pnl?.toLocaleString()}
                          <span className="text-xs ml-1">({holding.pnl_pct}%)</span>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs text-green-500"
                              onClick={() => quickTrade(holding.symbol, 'BUY')}
                            >
                              <PlusCircle className="h-3 w-3 mr-1" />
                              Add
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs text-red-500"
                              onClick={() => quickTrade(holding.symbol, 'SELL')}
                            >
                              <MinusCircle className="h-3 w-3 mr-1" />
                              Sell
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No holdings yet. Start trading to build your portfolio!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Trades */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Trades</CardTitle>
          </CardHeader>
          <CardContent>
            {portfolio?.trades?.length > 0 ? (
              <div className="overflow-x-auto max-h-[300px]">
                <table className="w-full">
                  <thead className="sticky top-0 bg-background">
                    <tr className="border-b">
                      <th className="text-left p-3">Time</th>
                      <th className="text-left p-3">Symbol</th>
                      <th className="text-center p-3">Action</th>
                      <th className="text-right p-3">Qty</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.trades.slice().reverse().map((trade, i) => (
                      <tr key={i} className="border-b hover:bg-muted/50">
                        <td className="p-3 text-sm">{new Date(trade.timestamp).toLocaleString()}</td>
                        <td className="p-3 font-semibold">{trade.symbol}</td>
                        <td className="p-3 text-center">
                          <Badge className={trade.action === 'BUY' ? 'bg-green-500' : 'bg-red-500'}>
                            {trade.action}
                          </Badge>
                        </td>
                        <td className="p-3 text-right">{trade.quantity}</td>
                        <td className="p-3 text-right">₹{trade.price}</td>
                        <td className="p-3 text-right">₹{trade.value?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-4 text-muted-foreground">No trades yet</p>
            )}
          </CardContent>
        </Card>

        {/* Info */}
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2">📝 Paper Trading Tips</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Trades execute at current market prices</li>
              <li>• Starting capital is ₹10,00,000 - reset anytime</li>
              <li>• Practice different strategies without real money</li>
              <li>• Track your performance over time</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}

export default PaperTrading;
