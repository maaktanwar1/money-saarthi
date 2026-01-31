import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity, TrendingUp, TrendingDown, Target, RefreshCw,
  Plus, Minus, Trash2, Save, Share2, Copy, Download,
  ChevronDown, Info, Zap, Calculator, LineChart, BarChart2,
  ArrowRight, DollarSign, Percent, Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Switch } from '../components/ui/switch';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

const SYMBOLS = [
  'NIFTY', 'BANKNIFTY', 'FINNIFTY',
  'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK'
];

export default function PayoffAnalyzer() {
  const [searchParams] = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get('symbol') || 'NIFTY');
  const [spotPrice, setSpotPrice] = useState(24500);
  const [legs, setLegs] = useState([]);
  const [payoffData, setPayoffData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [presets, setPresets] = useState(null);
  const [iv, setIv] = useState(20);
  const [daysToExpiry, setDaysToExpiry] = useState(7);
  const [whatIfSpot, setWhatIfSpot] = useState(null);
  const [whatIfIV, setWhatIfIV] = useState(null);
  const [showWhatIf, setShowWhatIf] = useState(false);

  // Fetch presets and spot price
  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/options/strategies/presets?symbol=${symbol}`);
        const data = await response.json();
        setPresets(data);
        setSpotPrice(data.spotPrice || 24500);
      } catch (err) {
        console.error('Error fetching presets:', err);
      }
    };
    fetchPresets();
  }, [symbol]);

  // Calculate payoff when legs change
  const calculatePayoff = useCallback(async () => {
    if (legs.length === 0) {
      setPayoffData(null);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/options/payoff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol,
          spot_price: spotPrice,
          legs: legs.map(l => ({
            type: l.type,
            strike: l.strike,
            premium: l.premium,
            quantity: l.quantity
          })),
          iv: iv / 100,
          days_to_expiry: daysToExpiry
        })
      });
      const data = await response.json();
      setPayoffData(data);
    } catch (err) {
      console.error('Error calculating payoff:', err);
    } finally {
      setLoading(false);
    }
  }, [symbol, spotPrice, legs, iv, daysToExpiry]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      calculatePayoff();
    }, 500);
    return () => clearTimeout(debounce);
  }, [calculatePayoff]);

  // Add a new leg
  const addLeg = (type = 'call', isBuy = true) => {
    if (legs.length >= 8) return;
    
    const strikeStep = presets?.strikeStep || 50;
    const atm = presets?.atmStrike || Math.round(spotPrice / strikeStep) * strikeStep;
    
    setLegs([...legs, {
      id: Date.now(),
      type,
      strike: atm,
      premium: 100,
      quantity: isBuy ? 1 : -1
    }]);
  };

  // Remove a leg
  const removeLeg = (id) => {
    setLegs(legs.filter(l => l.id !== id));
  };

  // Update a leg
  const updateLeg = (id, field, value) => {
    setLegs(legs.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  // Load preset strategy
  const loadPreset = (preset) => {
    const newLegs = preset.legs.map((leg, idx) => ({
      id: Date.now() + idx,
      type: leg.type,
      strike: leg.strike,
      premium: leg.premium,
      quantity: leg.quantity
    }));
    setLegs(newLegs);
  };

  // Clear all legs
  const clearAll = () => {
    setLegs([]);
    setPayoffData(null);
  };

  // Get chart dimensions
  const chartWidth = 600;
  const chartHeight = 300;
  const padding = useMemo(() => ({ top: 20, right: 30, bottom: 40, left: 60 }), []);

  // Memoized chart calculations
  const chartData = useMemo(() => {
    if (!payoffData?.payoffDiagram) return null;

    const data = payoffData.payoffDiagram;
    const prices = data.map(d => d.price);
    const payoffs = data.map(d => d.payoff);
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const minPayoff = Math.min(...payoffs);
    const maxPayoff = Math.max(...payoffs);
    
    const xScale = (price) => 
      padding.left + ((price - minPrice) / (maxPrice - minPrice)) * (chartWidth - padding.left - padding.right);
    const yScale = (payoff) => 
      chartHeight - padding.bottom - ((payoff - minPayoff) / (maxPayoff - minPayoff || 1)) * (chartHeight - padding.top - padding.bottom);
    
    // Create path
    const pathD = data.map((d, i) => 
      `${i === 0 ? 'M' : 'L'} ${xScale(d.price)} ${yScale(d.payoff)}`
    ).join(' ');

    // Area fill
    const areaD = pathD + ` L ${xScale(maxPrice)} ${yScale(0)} L ${xScale(minPrice)} ${yScale(0)} Z`;

    // Zero line
    const zeroY = yScale(0);

    return {
      data,
      minPrice,
      maxPrice,
      minPayoff,
      maxPayoff,
      xScale,
      yScale,
      pathD,
      areaD,
      zeroY
    };
  }, [payoffData, padding, chartWidth, chartHeight]);

  // Copy strategy to clipboard
  const copyStrategy = () => {
    const strategyText = legs.map(l => 
      `${l.quantity > 0 ? 'BUY' : 'SELL'} ${Math.abs(l.quantity)} ${l.type.toUpperCase()} @ ${l.strike} for ₹${l.premium}`
    ).join('\n');
    navigator.clipboard.writeText(strategyText);
  };

  return (
    <PageLayout 
      title="Payoff Analyzer" 
      subtitle="Visual Strategy Builder with Multi-Leg Support"
      icon={<Calculator className="h-7 w-7 text-purple-400" />}
    >
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Strategy Builder Panel */}
        <div className="lg:col-span-1 space-y-4">
          {/* Symbol & Settings */}
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Strategy Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-gray-400">Symbol</Label>
                <Select value={symbol} onValueChange={setSymbol}>
                  <SelectTrigger className="bg-gray-900 border-gray-700 mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {SYMBOLS.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-gray-400">Spot Price</Label>
                <Input
                  type="number"
                  value={spotPrice}
                  onChange={e => setSpotPrice(parseFloat(e.target.value) || 0)}
                  className="bg-gray-900 border-gray-700 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <Label className="text-gray-400">IV (%)</Label>
                  <span className="text-sm text-cyan-400">{iv}%</span>
                </div>
                <Slider
                  value={[iv]}
                  onValueChange={([v]) => setIv(v)}
                  min={5}
                  max={100}
                  step={1}
                  className="mt-2"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <Label className="text-gray-400">Days to Expiry</Label>
                  <span className="text-sm text-orange-400">{daysToExpiry} days</span>
                </div>
                <Slider
                  value={[daysToExpiry]}
                  onValueChange={([v]) => setDaysToExpiry(v)}
                  min={1}
                  max={60}
                  step={1}
                  className="mt-2"
                />
              </div>
            </CardContent>
          </Card>

          {/* Preset Strategies */}
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Preset Strategies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {presets?.presets?.map(preset => (
                  <Button
                    key={preset.name}
                    variant="outline"
                    size="sm"
                    onClick={() => loadPreset(preset)}
                    className="justify-start text-xs h-auto py-2"
                  >
                    <div className="text-left">
                      <div className="font-medium">{preset.name}</div>
                      <div className={`text-[10px] ${
                        preset.sentiment === 'Bullish' ? 'text-green-400' :
                        preset.sentiment === 'Bearish' ? 'text-red-400' :
                        preset.sentiment === 'Volatile' ? 'text-purple-400' :
                        'text-gray-400'
                      }`}>
                        {preset.sentiment}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Strategy Legs */}
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Strategy Legs ({legs.length}/8)</CardTitle>
                <Button variant="ghost" size="sm" onClick={clearAll}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {legs.map((leg, idx) => (
                <div key={leg.id} className="p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={leg.quantity > 0 ? 'default' : 'destructive'} className="text-xs">
                      {leg.quantity > 0 ? 'BUY' : 'SELL'} {leg.type.toUpperCase()}
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => removeLeg(leg.id)}>
                      <Trash2 className="h-3 w-3 text-gray-500" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label className="text-xs text-gray-500">Strike</Label>
                      <Input
                        type="number"
                        value={leg.strike}
                        onChange={e => updateLeg(leg.id, 'strike', parseFloat(e.target.value) || 0)}
                        className="h-8 text-sm bg-gray-800 border-gray-600"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Premium</Label>
                      <Input
                        type="number"
                        value={leg.premium}
                        onChange={e => updateLeg(leg.id, 'premium', parseFloat(e.target.value) || 0)}
                        className="h-8 text-sm bg-gray-800 border-gray-600"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Qty</Label>
                      <Input
                        type="number"
                        value={leg.quantity}
                        onChange={e => updateLeg(leg.id, 'quantity', parseInt(e.target.value) || 0)}
                        className="h-8 text-sm bg-gray-800 border-gray-600"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {legs.length < 8 && (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => addLeg('call', true)} className="border-green-600 text-green-400">
                    <Plus className="h-4 w-4 mr-1" /> Buy Call
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => addLeg('put', true)} className="border-green-600 text-green-400">
                    <Plus className="h-4 w-4 mr-1" /> Buy Put
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => addLeg('call', false)} className="border-red-600 text-red-400">
                    <Minus className="h-4 w-4 mr-1" /> Sell Call
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => addLeg('put', false)} className="border-red-600 text-red-400">
                    <Minus className="h-4 w-4 mr-1" /> Sell Put
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payoff Diagram & Analysis */}
        <div className="lg:col-span-2 space-y-4">
          {/* Key Metrics */}
          {payoffData && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4">
                  <div className="text-xs text-gray-400 mb-1">Max Profit</div>
                  <div className="text-lg font-bold text-green-400">
                    {payoffData.maxProfit === 'Unlimited' ? '∞' : `₹${payoffData.maxProfit?.toLocaleString()}`}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4">
                  <div className="text-xs text-gray-400 mb-1">Max Loss</div>
                  <div className="text-lg font-bold text-red-400">
                    {payoffData.maxLoss === 'Unlimited' ? '∞' : `₹${Math.abs(payoffData.maxLoss)?.toLocaleString()}`}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4">
                  <div className="text-xs text-gray-400 mb-1">Breakeven(s)</div>
                  <div className="text-lg font-bold text-yellow-400">
                    {payoffData.breakevens?.length > 0 
                      ? payoffData.breakevens.map(b => b.toLocaleString()).join(', ')
                      : 'N/A'}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4">
                  <div className="text-xs text-gray-400 mb-1">Prob. of Profit</div>
                  <div className={`text-lg font-bold ${payoffData.probabilityOfProfit > 50 ? 'text-green-400' : 'text-red-400'}`}>
                    {payoffData.probabilityOfProfit}%
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Payoff Chart */}
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="h-5 w-5 text-blue-400" />
                  Payoff Diagram
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={copyStrategy}>
                    <Copy className="h-4 w-4 mr-1" /> Copy
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {chartData ? (
                <svg width="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
                  {/* Grid lines */}
                  {[...Array(5)].map((_, i) => {
                    const y = padding.top + (i / 4) * (chartHeight - padding.top - padding.bottom);
                    return (
                      <line 
                        key={`grid-h-${i}`}
                        x1={padding.left} 
                        y1={y} 
                        x2={chartWidth - padding.right} 
                        y2={y}
                        stroke="#374151" 
                        strokeDasharray="4"
                      />
                    );
                  })}
                  
                  {/* Zero line */}
                  <line 
                    x1={padding.left} 
                    y1={chartData.zeroY} 
                    x2={chartWidth - padding.right} 
                    y2={chartData.zeroY}
                    stroke="#6b7280" 
                    strokeWidth="2"
                  />
                  
                  {/* Profit area (green) */}
                  <path
                    d={chartData.data.filter(d => d.payoff >= 0).length > 0 ? 
                      chartData.data.map((d, i) => {
                        const x = chartData.xScale(d.price);
                        const y = d.payoff >= 0 ? chartData.yScale(d.payoff) : chartData.zeroY;
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ') + ` L ${chartData.xScale(chartData.maxPrice)} ${chartData.zeroY} L ${chartData.xScale(chartData.minPrice)} ${chartData.zeroY} Z`
                      : ''
                    }
                    fill="rgba(34, 197, 94, 0.2)"
                  />
                  
                  {/* Loss area (red) */}
                  <path
                    d={chartData.data.filter(d => d.payoff < 0).length > 0 ? 
                      chartData.data.map((d, i) => {
                        const x = chartData.xScale(d.price);
                        const y = d.payoff < 0 ? chartData.yScale(d.payoff) : chartData.zeroY;
                        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                      }).join(' ') + ` L ${chartData.xScale(chartData.maxPrice)} ${chartData.zeroY} L ${chartData.xScale(chartData.minPrice)} ${chartData.zeroY} Z`
                      : ''
                    }
                    fill="rgba(239, 68, 68, 0.2)"
                  />
                  
                  {/* Payoff line */}
                  <path
                    d={chartData.pathD}
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth="2"
                  />
                  
                  {/* Spot price marker */}
                  <line
                    x1={chartData.xScale(spotPrice)}
                    y1={padding.top}
                    x2={chartData.xScale(spotPrice)}
                    y2={chartHeight - padding.bottom}
                    stroke="#fbbf24"
                    strokeWidth="2"
                    strokeDasharray="4"
                  />
                  <circle
                    cx={chartData.xScale(spotPrice)}
                    cy={chartData.yScale(payoffData.payoffDiagram.find(d => Math.abs(d.price - spotPrice) < 1)?.payoff || 0)}
                    r="5"
                    fill="#fbbf24"
                  />
                  
                  {/* Breakeven markers */}
                  {payoffData.breakevens?.map((be, idx) => (
                    <g key={`be-${idx}`}>
                      <circle
                        cx={chartData.xScale(be)}
                        cy={chartData.zeroY}
                        r="6"
                        fill="#f97316"
                        stroke="#fff"
                        strokeWidth="2"
                      />
                      <text
                        x={chartData.xScale(be)}
                        y={chartData.zeroY - 12}
                        textAnchor="middle"
                        className="text-xs fill-orange-400"
                      >
                        {be}
                      </text>
                    </g>
                  ))}
                  
                  {/* X axis labels */}
                  {[chartData.minPrice, spotPrice, chartData.maxPrice].map((price, i) => (
                    <text
                      key={`x-${i}`}
                      x={chartData.xScale(price)}
                      y={chartHeight - 10}
                      textAnchor="middle"
                      className="text-xs fill-gray-400"
                    >
                      {Math.round(price)}
                    </text>
                  ))}
                  
                  {/* Y axis labels */}
                  <text x={10} y={padding.top + 5} className="text-xs fill-green-400">
                    +{Math.round(chartData.maxPayoff)}
                  </text>
                  <text x={10} y={chartData.zeroY + 5} className="text-xs fill-gray-400">
                    0
                  </text>
                  <text x={10} y={chartHeight - padding.bottom - 5} className="text-xs fill-red-400">
                    {Math.round(chartData.minPayoff)}
                  </text>
                </svg>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <Calculator className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Add legs to see payoff diagram</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Position Greeks */}
          {payoffData?.positionGreeks && (
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-cyan-400" />
                  Position Greeks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-400">
                      {payoffData.positionGreeks.delta}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Delta (Δ)</div>
                    <div className="text-[10px] text-gray-500">Directional bias</div>
                  </div>
                  <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-green-400">
                      {payoffData.positionGreeks.gamma}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Gamma (Γ)</div>
                    <div className="text-[10px] text-gray-500">Delta sensitivity</div>
                  </div>
                  <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                    <div className={`text-2xl font-bold ${payoffData.positionGreeks.theta < 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {payoffData.positionGreeks.theta}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Theta (Θ)</div>
                    <div className="text-[10px] text-gray-500">Time decay/day</div>
                  </div>
                  <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-400">
                      {payoffData.positionGreeks.vega}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Vega (V)</div>
                    <div className="text-[10px] text-gray-500">IV sensitivity</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* What-If Analysis */}
          {payoffData && (
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-400" />
                    What-If Analysis
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="py-2 px-3 text-left text-gray-400">Spot Change</th>
                        <th className="py-2 px-3 text-left text-gray-400">Spot Price</th>
                        <th className="py-2 px-3 text-right text-gray-400">P&L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payoffData.whatIf?.map((scenario, idx) => (
                        <tr key={idx} className={`border-b border-gray-800 ${scenario.spotChange === 0 ? 'bg-yellow-500/10' : ''}`}>
                          <td className={`py-2 px-3 font-medium ${
                            scenario.spotChange > 0 ? 'text-green-400' : 
                            scenario.spotChange < 0 ? 'text-red-400' : 'text-yellow-400'
                          }`}>
                            {scenario.spotChange > 0 ? '+' : ''}{scenario.spotChange}%
                          </td>
                          <td className="py-2 px-3 text-gray-300">
                            ₹{scenario.spotPrice.toLocaleString()}
                          </td>
                          <td className={`py-2 px-3 text-right font-bold ${scenario.payoff >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {scenario.payoff >= 0 ? '+' : ''}₹{scenario.payoff.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Strategy Summary */}
          {payoffData && (
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-orange-400" />
                  Strategy Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Net Premium</span>
                      <span className={`font-bold ${payoffData.netPremium >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {payoffData.netPremium >= 0 ? 'Credit' : 'Debit'}: ₹{Math.abs(payoffData.netPremium)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Risk/Reward Ratio</span>
                      <span className="font-bold text-white">{payoffData.riskReward}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Expected Move</span>
                      <span className="font-bold text-cyan-400">±₹{payoffData.expectedMove}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Max Profit Point</span>
                      <span className="font-bold text-green-400">
                        {payoffData.maxProfitPrice ? `₹${payoffData.maxProfitPrice}` : 'Variable'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Max Loss Point</span>
                      <span className="font-bold text-red-400">
                        {payoffData.maxLossPrice ? `₹${payoffData.maxLossPrice}` : 'Variable'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Number of Legs</span>
                      <span className="font-bold text-white">{legs.length}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
