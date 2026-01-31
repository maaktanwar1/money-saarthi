/**
 * Nifty Trading Strategies Tool
 * =============================
 * Comprehensive algorithmic trading strategy tool with:
 * - 10 pre-built profitable Nifty strategies
 * - Real-time signal generation
 * - Historical backtesting
 * - Combined recommendation system
 * - Performance metrics & visualizations
 * 
 * Strategies included:
 * 1. Supertrend - ATR-based trend following
 * 2. ORB (Opening Range Breakout) - First 15/30 min breakout
 * 3. RSI Reversal - Overbought/Oversold mean reversion
 * 4. EMA Crossover - 9/21/55 EMA system
 * 5. Bollinger Bands Squeeze - Volatility breakout
 * 6. CPR (Central Pivot Range) - Support/Resistance pivots
 * 7. VWAP Strategy - Volume-weighted levels
 * 8. Momentum Strategy - Price momentum with volume
 * 9. 9:20 AM Candle Strategy - First candle breakout
 * 10. Open High/Low Strategy - OHL pattern signals
 */

import React, { useState, useEffect, useCallback } from 'react';
import PageLayout from '../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { 
  TrendingUp, TrendingDown, Activity, Target, LineChart, 
  BarChart2, Zap, Clock, AlertTriangle, CheckCircle,
  XCircle, ChevronRight, RefreshCw, Info, Layers,
  ArrowUpRight, ArrowDownRight, Play, Settings, 
  BookOpen, Shield, Percent, Brain, Calculator, Timer
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Strategy metadata for UI display
const STRATEGY_META = {
  supertrend: {
    name: 'Supertrend',
    icon: TrendingUp,
    color: 'from-blue-500 to-cyan-500',
    type: 'Trend Following',
    description: 'ATR-based dynamic support/resistance. Best in trending markets.',
    timeframe: 'Intraday/Swing'
  },
  orb_breakout: {
    name: 'Opening Range Breakout',
    icon: Zap,
    color: 'from-orange-500 to-yellow-500',
    type: 'Breakout',
    description: 'Trade breakouts from the first 15/30 minute range.',
    timeframe: 'Intraday'
  },
  rsi_reversal: {
    name: 'RSI Reversal',
    icon: Activity,
    color: 'from-purple-500 to-pink-500',
    type: 'Mean Reversion',
    description: 'Trade reversals from overbought/oversold zones.',
    timeframe: 'Swing'
  },
  ema_crossover: {
    name: 'EMA Crossover',
    icon: LineChart,
    color: 'from-green-500 to-emerald-500',
    type: 'Trend Following',
    description: 'Trade when fast EMA crosses slow EMA (9/21/55).',
    timeframe: 'Intraday/Swing'
  },
  bollinger_squeeze: {
    name: 'Bollinger Squeeze',
    icon: BarChart2,
    color: 'from-red-500 to-orange-500',
    type: 'Volatility Breakout',
    description: 'Trade volatility breakouts after squeeze periods.',
    timeframe: 'Intraday/Swing'
  },
  cpr_pivot: {
    name: 'CPR Pivot',
    icon: Target,
    color: 'from-indigo-500 to-purple-500',
    type: 'Support/Resistance',
    description: 'Trade based on Central Pivot Range levels.',
    timeframe: 'Intraday'
  },
  vwap_strategy: {
    name: 'VWAP Strategy',
    icon: Layers,
    color: 'from-teal-500 to-cyan-500',
    type: 'Mean Reversion',
    description: 'Trade around Volume Weighted Average Price.',
    timeframe: 'Intraday'
  },
  momentum: {
    name: 'Momentum Strategy',
    icon: ArrowUpRight,
    color: 'from-yellow-500 to-green-500',
    type: 'Momentum',
    description: 'Ride strong price momentum with volume confirmation.',
    timeframe: 'Intraday/Swing'
  },
  nine_twenty: {
    name: '9:20 Candle Strategy',
    icon: Clock,
    color: 'from-pink-500 to-rose-500',
    type: 'Breakout',
    description: 'Trade breakout of first 5-minute candle (9:15-9:20).',
    timeframe: 'Intraday'
  },
  open_high_low: {
    name: 'Open High/Low',
    icon: TrendingDown,
    color: 'from-amber-500 to-orange-500',
    type: 'Pattern',
    description: 'Trade when Open equals Day\'s High or Low.',
    timeframe: 'Intraday'
  }
};

// Signal badge component
const SignalBadge = ({ signal, size = 'default' }) => {
  const colors = {
    BUY: 'bg-green-500/20 text-green-400 border-green-500/50',
    SELL: 'bg-red-500/20 text-red-400 border-red-500/50',
    NEUTRAL: 'bg-gray-500/20 text-gray-400 border-gray-500/50'
  };

  const icons = {
    BUY: <TrendingUp className={size === 'small' ? 'w-3 h-3' : 'w-4 h-4'} />,
    SELL: <TrendingDown className={size === 'small' ? 'w-3 h-3' : 'w-4 h-4'} />,
    NEUTRAL: <Activity className={size === 'small' ? 'w-3 h-3' : 'w-4 h-4'} />
  };

  return (
    <Badge className={`${colors[signal]} border flex items-center gap-1 ${size === 'small' ? 'text-xs px-2 py-0.5' : ''}`}>
      {icons[signal]}
      {signal}
    </Badge>
  );
};

// Strategy Card Component
const StrategyCard = ({ strategy, signal, onClick, selected }) => {
  const meta = STRATEGY_META[strategy] || { name: strategy, icon: Activity, color: 'from-gray-500 to-gray-600' };
  const Icon = meta.icon;

  return (
    <Card 
      className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-slate-900/80 border-slate-700/50
        ${selected ? 'ring-2 ring-purple-500 shadow-purple-500/20' : 'hover:border-purple-500/50'}`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          {signal && <SignalBadge signal={signal.signal} />}
        </div>
        <CardTitle className="text-lg mt-2">{meta.name}</CardTitle>
        <CardDescription className="text-xs">{meta.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Badge variant="outline" className="text-xs">{meta.type}</Badge>
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {meta.timeframe}
          </span>
        </div>
        {signal && signal.confidence > 0 && (
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Confidence</span>
              <span className={signal.confidence > 0.7 ? 'text-green-400' : signal.confidence > 0.5 ? 'text-yellow-400' : 'text-gray-400'}>
                {(signal.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${signal.confidence > 0.7 ? 'bg-green-500' : signal.confidence > 0.5 ? 'bg-yellow-500' : 'bg-gray-500'}`}
                style={{ width: `${signal.confidence * 100}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Signal Detail Component
const SignalDetail = ({ signal, strategyName }) => {
  if (!signal) return null;

  const meta = STRATEGY_META[strategyName] || { name: strategyName };
  const riskReward = signal.risk_reward || 0;

  return (
    <Card className="border-purple-500/30 bg-slate-900/80">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {meta.name} Signal
            <SignalBadge signal={signal.signal} />
          </CardTitle>
          <span className="text-xs text-gray-400">{new Date(signal.timestamp).toLocaleString()}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Entry & Exit Levels */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Entry Price</div>
            <div className="text-lg font-bold text-white">{signal.entry_price?.toFixed(2) || '-'}</div>
          </div>
          <div className="bg-red-500/10 rounded-lg p-3">
            <div className="text-xs text-red-400">Stop Loss</div>
            <div className="text-lg font-bold text-red-400">{signal.stop_loss?.toFixed(2) || '-'}</div>
          </div>
          <div className="bg-green-500/10 rounded-lg p-3">
            <div className="text-xs text-green-400">Target 1</div>
            <div className="text-lg font-bold text-green-400">{signal.target1?.toFixed(2) || '-'}</div>
          </div>
          <div className="bg-green-500/10 rounded-lg p-3">
            <div className="text-xs text-green-400">Target 2</div>
            <div className="text-lg font-bold text-green-400">{signal.target2?.toFixed(2) || '-'}</div>
          </div>
        </div>

        {/* Risk Reward & Confidence */}
        <div className="flex gap-4">
          <div className="flex-1 bg-white/5 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Risk:Reward</span>
              <span className={`text-lg font-bold ${riskReward >= 2 ? 'text-green-400' : riskReward >= 1 ? 'text-yellow-400' : 'text-red-400'}`}>
                1:{riskReward.toFixed(1)}
              </span>
            </div>
          </div>
          <div className="flex-1 bg-white/5 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Confidence</span>
              <span className={`text-lg font-bold ${signal.confidence > 0.7 ? 'text-green-400' : signal.confidence > 0.5 ? 'text-yellow-400' : 'text-gray-400'}`}>
                {(signal.confidence * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        {/* Reason */}
        <div className="bg-white/5 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Signal Reason</div>
          <div className="text-sm text-white">{signal.reason}</div>
        </div>

        {/* Additional Data */}
        {signal.additional_data && Object.keys(signal.additional_data).length > 0 && (
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-2">Additional Data</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {Object.entries(signal.additional_data).map(([key, value]) => (
                <div key={key} className="text-xs">
                  <span className="text-gray-400">{key.replace(/_/g, ' ')}: </span>
                  <span className="text-white font-medium">
                    {typeof value === 'number' ? value.toFixed(2) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Backtest Results Component
const BacktestResults = ({ results }) => {
  if (!results) return null;

  return (
    <Card className="bg-slate-900/80 border-slate-700/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Backtest Results - {results.strategy}
        </CardTitle>
        <CardDescription>
          Performance over {results.period}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-white">{results.results.total_trades}</div>
            <div className="text-xs text-gray-400">Total Trades</div>
          </div>
          <div className={`rounded-lg p-3 text-center ${results.results.win_rate >= 50 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            <div className={`text-2xl font-bold ${results.results.win_rate >= 50 ? 'text-green-400' : 'text-red-400'}`}>
              {results.results.win_rate?.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-400">Win Rate</div>
          </div>
          <div className={`rounded-lg p-3 text-center ${results.results.total_pnl >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            <div className={`text-2xl font-bold ${results.results.total_pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ₹{results.results.total_pnl?.toLocaleString('en-IN') || '0'}
            </div>
            <div className="text-xs text-gray-400">Total P&L</div>
          </div>
          <div className={`rounded-lg p-3 text-center ${results.results.profit_factor >= 1 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            <div className={`text-2xl font-bold ${results.results.profit_factor >= 1 ? 'text-green-400' : 'text-red-400'}`}>
              {results.results.profit_factor?.toFixed(2)}
            </div>
            <div className="text-xs text-gray-400">Profit Factor</div>
          </div>
        </div>

        {/* Detailed Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Winning Trades</div>
            <div className="text-lg font-medium text-green-400">{results.results.winning_trades}</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Losing Trades</div>
            <div className="text-lg font-medium text-red-400">{results.results.losing_trades}</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Avg Profit</div>
            <div className="text-lg font-medium text-green-400">₹{results.results.avg_profit?.toFixed(0) || '0'}</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Avg Loss</div>
            <div className="text-lg font-medium text-red-400">₹{results.results.avg_loss?.toFixed(0) || '0'}</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Max Drawdown</div>
            <div className="text-lg font-medium text-yellow-400">{results.results.max_drawdown?.toFixed(1)}%</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400">Sharpe Ratio</div>
            <div className="text-lg font-medium text-blue-400">{results.results.sharpe_ratio?.toFixed(2) || '-'}</div>
          </div>
        </div>

        {/* Recommendation */}
        <div className={`rounded-lg p-4 ${
          results.recommendation.includes('RECOMMENDED') ? 'bg-green-500/10 border border-green-500/30' :
          results.recommendation.includes('MODERATE') ? 'bg-yellow-500/10 border border-yellow-500/30' :
          'bg-red-500/10 border border-red-500/30'
        }`}>
          <div className="text-sm font-medium">{results.recommendation}</div>
        </div>
      </CardContent>
    </Card>
  );
};

// Combined Recommendation Component
const CombinedRecommendation = ({ recommendation }) => {
  if (!recommendation) return null;

  const { overall_direction, confidence, total_strategies, bullish_count, bearish_count, reason } = recommendation;

  return (
    <Card className={`border-2 bg-slate-900/80 ${
      overall_direction === 'BUY' ? 'border-green-500/50' :
      overall_direction === 'SELL' ? 'border-red-500/50' :
      'border-gray-500/50'
    }`}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Combined Recommendation
          </span>
          <SignalBadge signal={overall_direction} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="text-xs text-gray-400 mb-1">Overall Confidence</div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${confidence > 0.7 ? 'bg-green-500' : confidence > 0.5 ? 'bg-yellow-500' : 'bg-gray-500'}`}
                style={{ width: `${confidence * 100}%` }}
              />
            </div>
            <div className="text-right text-xs text-gray-400 mt-0.5">{(confidence * 100).toFixed(0)}%</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-green-500/10 rounded-lg p-3 text-center">
            <div className="text-xl font-bold text-green-400">{bullish_count}</div>
            <div className="text-xs text-gray-400">Bullish</div>
          </div>
          <div className="bg-gray-500/10 rounded-lg p-3 text-center">
            <div className="text-xl font-bold text-gray-400">{total_strategies - bullish_count - bearish_count}</div>
            <div className="text-xs text-gray-400">Neutral</div>
          </div>
          <div className="bg-red-500/10 rounded-lg p-3 text-center">
            <div className="text-xl font-bold text-red-400">{bearish_count}</div>
            <div className="text-xs text-gray-400">Bearish</div>
          </div>
        </div>

        <div className="bg-white/5 rounded-lg p-3">
          <div className="text-sm">{reason}</div>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Component
function NiftyStrategies() {
  const [strategies, setStrategies] = useState([]);
  const [signals, setSignals] = useState({});
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [backtestResults, setBacktestResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingBacktest, setLoadingBacktest] = useState(false);
  const [error, setError] = useState(null);
  const [currentPrice, setCurrentPrice] = useState(null);

  // Fetch strategies list
  const fetchStrategies = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/strategies/`);
      if (!response.ok) throw new Error('Failed to fetch strategies');
      const data = await response.json();
      setStrategies(data.strategies || []);
    } catch (err) {
      console.error('Error fetching strategies:', err);
      setError(err.message);
    }
  }, []);

  // Fetch live signals (using sample data for demo)
  const fetchSignals = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch historical chart data for NIFTY (use ^NSEI for index)
      const response = await fetch(`${API_BASE_URL}/api/charts/historical/%5ENSEI?period=1mo&interval=5m`);
      
      if (response.ok) {
        const data = await response.json();
        const candlesData = data.candles || data.data || [];
        if (candlesData.length > 0) {
          // Transform to candle format
          const candles = candlesData.map(d => ({
            timestamp: d.time || d.Date || d.timestamp,
            open: d.open || d.Open,
            high: d.high || d.High,
            low: d.low || d.Low,
            close: d.close || d.Close,
            volume: d.volume || d.Volume || 0
          }));

          // Get current price
          const lastCandle = candles[candles.length - 1];
          setCurrentPrice(lastCandle.close);

          // Get signals from all strategies
          const signalsResponse = await fetch(`${API_BASE_URL}/api/strategies/signals`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              symbol: 'NIFTY',
              candles: candles.slice(-100) // Last 100 candles
            })
          });

          if (signalsResponse.ok) {
            const signalsData = await signalsResponse.json();
            setSignals(signalsData.signals || {});
            setRecommendation(signalsData.recommendation);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching signals:', err);
      // Don't set error for signal fetch failure - just show no signals
    } finally {
      setLoading(false);
    }
  }, []);

  // Run backtest for selected strategy
  const runBacktest = useCallback(async (strategyName) => {
    try {
      setLoadingBacktest(true);
      setBacktestResults(null);

      // Fetch historical data for NIFTY index
      const response = await fetch(`${API_BASE_URL}/api/charts/historical/%5ENSEI?period=1y&interval=1d`);
      
      if (!response.ok) throw new Error('Failed to fetch historical data');
      
      const data = await response.json();
      const candlesData = data.candles || data.data || [];
      if (candlesData.length < 50) {
        throw new Error('Insufficient historical data for backtesting');
      }

      // Transform data
      const candles = candlesData.map(d => ({
        timestamp: d.time || d.Date || d.timestamp,
        open: d.open || d.Open,
        high: d.high || d.High,
        low: d.low || d.Low,
        close: d.close || d.Close,
        volume: d.volume || d.Volume || 0
      }));

      // Run backtest
      const backtestResponse = await fetch(`${API_BASE_URL}/api/strategies/backtest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          strategy: strategyName,
          symbol: 'NIFTY',
          candles: candles,
          capital: 100000,
          lot_size: 50
        })
      });

      if (!backtestResponse.ok) throw new Error('Backtest failed');
      
      const results = await backtestResponse.json();
      setBacktestResults(results);

    } catch (err) {
      console.error('Backtest error:', err);
      setError(err.message);
    } finally {
      setLoadingBacktest(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchStrategies();
    fetchSignals();
    
    // Refresh signals every 5 minutes
    const interval = setInterval(fetchSignals, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchStrategies, fetchSignals]);

  return (
    <PageLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-400" />
              Nifty Trading Strategies
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              10 proven algorithmic trading strategies with real-time signals & backtesting
            </p>
          </div>
          <div className="flex items-center gap-3">
            {currentPrice && (
              <div className="bg-white/5 rounded-lg px-4 py-2">
                <div className="text-xs text-gray-400">NIFTY 50</div>
                <div className="text-lg font-bold text-white">{currentPrice.toFixed(2)}</div>
              </div>
            )}
            <Button 
              variant="outline" 
              onClick={fetchSignals}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>Dismiss</Button>
          </div>
        )}

        {/* Combined Recommendation */}
        {recommendation && (
          <CombinedRecommendation recommendation={recommendation} />
        )}

        {/* Strategy Grid */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Layers className="w-5 h-5" />
            Available Strategies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {Object.keys(STRATEGY_META).map(strategyName => (
              <StrategyCard
                key={strategyName}
                strategy={strategyName}
                signal={signals[strategyName]}
                selected={selectedStrategy === strategyName}
                onClick={() => setSelectedStrategy(strategyName)}
              />
            ))}
          </div>
        </div>

        {/* Selected Strategy Detail */}
        {selectedStrategy && signals[selectedStrategy] && (
          <div className="space-y-4">
            <SignalDetail 
              signal={signals[selectedStrategy]} 
              strategyName={selectedStrategy}
            />
            
            {/* Backtest Button */}
            <div className="flex gap-3">
              <Button 
                onClick={() => runBacktest(selectedStrategy)}
                disabled={loadingBacktest}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700"
              >
                {loadingBacktest ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Run Backtest
              </Button>
              <Button 
                variant="outline"
                onClick={() => setSelectedStrategy(null)}
              >
                Clear Selection
              </Button>
            </div>
          </div>
        )}

        {/* Backtest Results */}
        {backtestResults && (
          <BacktestResults results={backtestResults} />
        )}

        {/* Strategy Info Cards */}
        <Card className="bg-slate-900/80 border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Strategy Guide
            </CardTitle>
            <CardDescription>
              Understanding when to use each strategy type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-500/10 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-400" />
                  <span className="font-medium text-blue-400">Trend Following</span>
                </div>
                <p className="text-xs text-gray-400">
                  Best when market is trending. Supertrend & EMA Crossover work well in directional moves.
                </p>
              </div>
              <div className="bg-purple-500/10 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-purple-400" />
                  <span className="font-medium text-purple-400">Mean Reversion</span>
                </div>
                <p className="text-xs text-gray-400">
                  Best in range-bound markets. RSI Reversal & VWAP strategies catch overbought/oversold bounces.
                </p>
              </div>
              <div className="bg-orange-500/10 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-orange-400" />
                  <span className="font-medium text-orange-400">Breakout</span>
                </div>
                <p className="text-xs text-gray-400">
                  Best for momentum trades. ORB, 9:20 Candle & Bollinger Squeeze capture explosive moves.
                </p>
              </div>
              <div className="bg-green-500/10 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-green-400" />
                  <span className="font-medium text-green-400">Support/Resistance</span>
                </div>
                <p className="text-xs text-gray-400">
                  CPR & OHL strategies use pre-defined levels for high-probability trades.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && !Object.keys(signals).length && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-400 mx-auto mb-3" />
              <p className="text-gray-400">Loading strategy signals...</p>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

export default NiftyStrategies;
