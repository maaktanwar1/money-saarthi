import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { 
  TrendingUp, TrendingDown, Shield, Target, AlertTriangle, RefreshCw, 
  ChevronDown, ChevronUp, Zap, DollarSign, Activity, BarChart3,
  Bell, Settings, Play, Pause, CheckCircle, XCircle, Info, Clock,
  ArrowUpRight, ArrowDownRight, Minus, Calculator, BookOpen, Lightbulb,
  Brain, Sparkles, AlertCircle, Award, Gauge, MessageSquare, Send, Bot,
  User, Search, Loader2, Copy, ThumbsUp, ThumbsDown, RotateCcw, Mic
} from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

// Strategy Categories
const STRATEGY_CATEGORIES = {
  income: {
    name: 'Income Strategies',
    icon: DollarSign,
    color: 'emerald',
    description: 'Generate regular income from premiums'
  },
  protection: {
    name: 'Protection Strategies',
    icon: Shield,
    color: 'blue',
    description: 'Hedge existing positions'
  },
  neutral: {
    name: 'Delta Neutral',
    icon: Activity,
    color: 'purple',
    description: 'Profit from volatility, not direction'
  },
  directional: {
    name: 'Directional Spreads',
    icon: TrendingUp,
    color: 'orange',
    description: 'Profit from price movement'
  },
  advanced: {
    name: 'Advanced Strategies',
    icon: Zap,
    color: 'pink',
    description: 'Complex multi-leg strategies'
  }
};

// All Available Strategies
const STRATEGIES = [
  // Income Strategies
  {
    id: 'covered_call',
    name: 'Covered Call',
    category: 'income',
    risk: 'Low',
    outlook: 'Neutral to Bullish',
    description: 'Sell call against owned stock. Generate income while waiting for price appreciation.',
    legs: ['Long Stock', 'Short Call'],
    whenToUse: 'When you own stock and expect sideways to slightly bullish movement',
    maxProfit: 'Premium + (Strike - Stock Price)',
    maxLoss: 'Stock Price - Premium',
    adjustments: [
      'Roll up if stock rises above strike',
      'Roll out for more time value',
      'Close early if 50%+ profit'
    ]
  },
  {
    id: 'cash_secured_put',
    name: 'Cash Secured Put',
    category: 'income',
    risk: 'Medium',
    outlook: 'Neutral to Bullish',
    description: 'Sell put with cash to buy stock if assigned. Get paid to wait for lower entry.',
    legs: ['Short Put', 'Cash Reserve'],
    whenToUse: 'When you want to buy stock at lower price or collect premium',
    maxProfit: 'Premium Received',
    maxLoss: 'Strike - Premium (if stock goes to 0)',
    adjustments: [
      'Roll down and out if stock drops',
      'Accept assignment if fundamentally bullish',
      'Close at 50% profit'
    ]
  },
  {
    id: 'iron_condor',
    name: 'Iron Condor',
    category: 'income',
    risk: 'Medium',
    outlook: 'Neutral',
    description: 'Sell OTM call spread and put spread. Profit from time decay in range-bound market.',
    legs: ['Short OTM Put', 'Long Far OTM Put', 'Short OTM Call', 'Long Far OTM Call'],
    whenToUse: 'When expecting low volatility and range-bound price action',
    maxProfit: 'Net Premium Received',
    maxLoss: 'Width of Spread - Premium',
    adjustments: [
      'Roll untested side closer if one side threatened',
      'Close winning side early',
      'Widen strikes if volatility increases'
    ]
  },
  {
    id: 'iron_butterfly',
    name: 'Iron Butterfly',
    category: 'income',
    risk: 'Medium',
    outlook: 'Neutral',
    description: 'Sell ATM straddle, buy OTM wings. Higher premium than condor but narrower profit zone.',
    legs: ['Short ATM Put', 'Short ATM Call', 'Long OTM Put', 'Long OTM Call'],
    whenToUse: 'When expecting very low volatility around current price',
    maxProfit: 'Net Premium Received',
    maxLoss: 'Width of Wing - Premium',
    adjustments: [
      'Roll to iron condor if price moves',
      'Close early at 25% profit',
      'Adjust wings if delta exceeds ±10'
    ]
  },
  // Protection Strategies
  {
    id: 'protective_put',
    name: 'Protective Put',
    category: 'protection',
    risk: 'Low',
    outlook: 'Bullish with Protection',
    description: 'Buy put to protect owned stock. Insurance against downside while keeping upside.',
    legs: ['Long Stock', 'Long Put'],
    whenToUse: 'When you want to protect gains or limit losses on existing position',
    maxProfit: 'Unlimited (stock upside)',
    maxLoss: 'Stock Price - Strike + Premium',
    adjustments: [
      'Roll put down as stock rises',
      'Sell put if protection no longer needed',
      'Convert to collar by selling call'
    ]
  },
  {
    id: 'collar',
    name: 'Collar',
    category: 'protection',
    risk: 'Low',
    outlook: 'Neutral',
    description: 'Protective put funded by covered call. Zero-cost or low-cost protection.',
    legs: ['Long Stock', 'Long OTM Put', 'Short OTM Call'],
    whenToUse: 'When you want free/cheap protection and willing to cap upside',
    maxProfit: 'Call Strike - Stock Price',
    maxLoss: 'Stock Price - Put Strike',
    adjustments: [
      'Widen collar as stock appreciates',
      'Remove collar if outlook changes',
      'Roll both options at expiry'
    ]
  },
  // Delta Neutral Strategies
  {
    id: 'long_straddle',
    name: 'Long Straddle',
    category: 'neutral',
    risk: 'High',
    outlook: 'High Volatility Expected',
    description: 'Buy ATM call and put. Profit from big move in either direction.',
    legs: ['Long ATM Call', 'Long ATM Put'],
    whenToUse: 'Before earnings, events, or when expecting significant price movement',
    maxProfit: 'Unlimited',
    maxLoss: 'Total Premium Paid',
    adjustments: [
      'Close if volatility crush expected',
      'Convert to strangle if price moves',
      'Take profit on winning leg, hold other'
    ]
  },
  {
    id: 'long_strangle',
    name: 'Long Strangle',
    category: 'neutral',
    risk: 'High',
    outlook: 'High Volatility Expected',
    description: 'Buy OTM call and put. Cheaper than straddle but needs bigger move.',
    legs: ['Long OTM Call', 'Long OTM Put'],
    whenToUse: 'When expecting large move but want cheaper entry than straddle',
    maxProfit: 'Unlimited',
    maxLoss: 'Total Premium Paid',
    adjustments: [
      'Roll untested side closer if one leg profits',
      'Close early if IV drops significantly',
      'Convert winning leg to spread'
    ]
  },
  {
    id: 'short_straddle',
    name: 'Short Straddle',
    category: 'neutral',
    risk: 'Very High',
    outlook: 'Low Volatility Expected',
    description: 'Sell ATM call and put. Profit from time decay when price stays stable.',
    legs: ['Short ATM Call', 'Short ATM Put'],
    whenToUse: 'When expecting price to stay near current level with low volatility',
    maxProfit: 'Total Premium Received',
    maxLoss: 'Unlimited',
    adjustments: [
      'Add wings to convert to butterfly if price moves',
      'Roll to different strike if delta exceeds ±20',
      'Close at 25% profit to reduce risk'
    ]
  },
  {
    id: 'short_strangle',
    name: 'Short Strangle',
    category: 'neutral',
    risk: 'Very High',
    outlook: 'Low Volatility Expected',
    description: 'Sell OTM call and put. Wider profit zone than straddle but lower premium.',
    legs: ['Short OTM Call', 'Short OTM Put'],
    whenToUse: 'When expecting range-bound price action',
    maxProfit: 'Total Premium Received',
    maxLoss: 'Unlimited',
    adjustments: [
      'Roll tested side away from price',
      'Convert to iron condor by adding wings',
      'Close at 50% profit'
    ]
  },
  // Directional Strategies
  {
    id: 'bull_call_spread',
    name: 'Bull Call Spread',
    category: 'directional',
    risk: 'Medium',
    outlook: 'Moderately Bullish',
    description: 'Buy lower strike call, sell higher strike call. Limited risk bullish play.',
    legs: ['Long Lower Strike Call', 'Short Higher Strike Call'],
    whenToUse: 'When moderately bullish and want to reduce cost of long call',
    maxProfit: 'Spread Width - Premium Paid',
    maxLoss: 'Premium Paid',
    adjustments: [
      'Roll up if stock exceeds short strike',
      'Close early at 50% profit',
      'Convert to butterfly near expiry'
    ]
  },
  {
    id: 'bear_put_spread',
    name: 'Bear Put Spread',
    category: 'directional',
    risk: 'Medium',
    outlook: 'Moderately Bearish',
    description: 'Buy higher strike put, sell lower strike put. Limited risk bearish play.',
    legs: ['Long Higher Strike Put', 'Short Lower Strike Put'],
    whenToUse: 'When moderately bearish and want to reduce cost of long put',
    maxProfit: 'Spread Width - Premium Paid',
    maxLoss: 'Premium Paid',
    adjustments: [
      'Roll down if stock drops below short strike',
      'Close early at 50% profit',
      'Convert to butterfly near expiry'
    ]
  },
  {
    id: 'bull_put_spread',
    name: 'Bull Put Spread',
    category: 'directional',
    risk: 'Medium',
    outlook: 'Neutral to Bullish',
    description: 'Sell higher strike put, buy lower strike put. Credit spread with bullish bias.',
    legs: ['Short Higher Strike Put', 'Long Lower Strike Put'],
    whenToUse: 'When neutral to bullish and want to collect premium',
    maxProfit: 'Premium Received',
    maxLoss: 'Spread Width - Premium',
    adjustments: [
      'Roll down and out if threatened',
      'Close at 50% profit',
      'Accept assignment on short put if bullish'
    ]
  },
  {
    id: 'bear_call_spread',
    name: 'Bear Call Spread',
    category: 'directional',
    risk: 'Medium',
    outlook: 'Neutral to Bearish',
    description: 'Sell lower strike call, buy higher strike call. Credit spread with bearish bias.',
    legs: ['Short Lower Strike Call', 'Long Higher Strike Call'],
    whenToUse: 'When neutral to bearish and want to collect premium',
    maxProfit: 'Premium Received',
    maxLoss: 'Spread Width - Premium',
    adjustments: [
      'Roll up and out if threatened',
      'Close at 50% profit',
      'Convert to iron condor by adding put spread'
    ]
  },
  // Advanced Strategies
  {
    id: 'calendar_spread',
    name: 'Calendar Spread',
    category: 'advanced',
    risk: 'Medium',
    outlook: 'Neutral Near-Term',
    description: 'Sell near-term option, buy same strike longer-term. Profit from time decay differential.',
    legs: ['Short Near-Term Option', 'Long Far-Term Option (Same Strike)'],
    whenToUse: 'When expecting price to stay near strike until near-term expiry',
    maxProfit: 'Depends on IV and time decay',
    maxLoss: 'Net Debit Paid',
    adjustments: [
      'Roll short option to next expiry',
      'Convert to diagonal if price moves',
      'Close if short-term IV spikes'
    ]
  },
  {
    id: 'diagonal_spread',
    name: 'Diagonal Spread',
    category: 'advanced',
    risk: 'Medium',
    outlook: 'Directional with Time',
    description: 'Calendar spread with different strikes. Combines directional bias with time decay.',
    legs: ['Short Near-Term OTM Option', 'Long Far-Term ITM/ATM Option'],
    whenToUse: 'When you have directional bias and want to reduce cost basis over time',
    maxProfit: 'Varies with price movement',
    maxLoss: 'Net Debit (typically)',
    adjustments: [
      'Roll short leg as it approaches expiry',
      'Adjust strikes based on price movement',
      'Take profit on short leg repeatedly'
    ]
  },
  {
    id: 'jade_lizard',
    name: 'Jade Lizard',
    category: 'advanced',
    risk: 'Medium',
    outlook: 'Neutral to Bullish',
    description: 'Short put + short call spread. No upside risk if structured correctly.',
    legs: ['Short OTM Put', 'Short OTM Call', 'Long Further OTM Call'],
    whenToUse: 'When bullish and want premium with no upside risk',
    maxProfit: 'Premium Received',
    maxLoss: 'Put Strike - Premium (downside only)',
    adjustments: [
      'Roll put down if stock drops',
      'Close call spread if stock rallies',
      'Convert to iron condor by adding put spread'
    ]
  },
  {
    id: 'broken_wing_butterfly',
    name: 'Broken Wing Butterfly',
    category: 'advanced',
    risk: 'Medium',
    outlook: 'Directional with Protection',
    description: 'Unbalanced butterfly with no risk on one side. Directional bias built in.',
    legs: ['Long 1 ITM Option', 'Short 2 ATM Options', 'Long 1 OTM Option (wider)'],
    whenToUse: 'When you have directional bias but want butterfly-like profit zone',
    maxProfit: 'At short strike',
    maxLoss: 'On unprotected side only',
    adjustments: [
      'Roll to standard butterfly if outlook changes',
      'Close early if max profit zone reached',
      'Adjust wing widths based on movement'
    ]
  },
  {
    id: 'ratio_spread',
    name: 'Ratio Spread',
    category: 'advanced',
    risk: 'High',
    outlook: 'Moderate Directional',
    description: 'Buy 1 option, sell 2+ at different strike. Can be done for credit.',
    legs: ['Long 1 ATM Option', 'Short 2 OTM Options'],
    whenToUse: 'When expecting moderate move and want to reduce/eliminate cost',
    maxProfit: 'At short strike',
    maxLoss: 'Unlimited beyond short strikes',
    adjustments: [
      'Buy back extra short options if price exceeds strike',
      'Convert to butterfly by adding long option',
      'Roll short options if threatened'
    ]
  }
];

// Leg Component
const StrategyLeg = ({ leg, data, index }) => {
  const isLong = leg.type === 'long';
  const isCall = leg.optionType === 'CE';
  
  return (
    <div className={`p-3 rounded-lg border ${isLong ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${isLong ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            {isLong ? 'BUY' : 'SELL'}
          </span>
          <span className="font-medium">{leg.quantity}x</span>
          <span className={`px-2 py-0.5 rounded text-xs ${isCall ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
            {isCall ? 'CALL' : 'PUT'}
          </span>
        </div>
        <span className="text-sm text-gray-400">{leg.expiry}</span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-gray-400 text-xs">Strike</p>
          <p className="font-bold">₹{leg.strike?.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs">Premium</p>
          <p className="font-medium">₹{leg.premium?.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs">LTP</p>
          <p className="font-medium">₹{leg.ltp?.toFixed(2)}</p>
        </div>
      </div>
      {leg.greeks && (
        <div className="mt-2 pt-2 border-t border-white/10 grid grid-cols-4 gap-2 text-xs">
          <div><span className="text-gray-400">Δ</span> {leg.greeks.delta?.toFixed(2)}</div>
          <div><span className="text-gray-400">Γ</span> {leg.greeks.gamma?.toFixed(4)}</div>
          <div><span className="text-gray-400">Θ</span> {leg.greeks.theta?.toFixed(2)}</div>
          <div><span className="text-gray-400">V</span> {leg.greeks.vega?.toFixed(2)}</div>
        </div>
      )}
    </div>
  );
};

// Alert Component
const AdjustmentAlert = ({ alert, onDismiss, onExecute }) => {
  const severityColors = {
    critical: 'border-red-500 bg-red-500/10',
    warning: 'border-yellow-500 bg-yellow-500/10',
    info: 'border-blue-500 bg-blue-500/10',
    success: 'border-green-500 bg-green-500/10'
  };
  
  const severityIcons = {
    critical: <XCircle className="w-5 h-5 text-red-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
    info: <Info className="w-5 h-5 text-blue-500" />,
    success: <CheckCircle className="w-5 h-5 text-green-500" />
  };
  
  return (
    <div className={`p-4 rounded-xl border ${severityColors[alert.severity]} mb-3`}>
      <div className="flex items-start gap-3">
        {severityIcons[alert.severity]}
        <div className="flex-1">
          <h4 className="font-semibold">{alert.title}</h4>
          <p className="text-sm text-gray-400 mt-1">{alert.message}</p>
          {alert.action && (
            <div className="mt-3 flex items-center gap-2">
              <button 
                onClick={() => onExecute(alert)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
              >
                {alert.action}
              </button>
              <button 
                onClick={() => onDismiss(alert.id)}
                className="px-3 py-1.5 rounded-lg text-gray-400 hover:text-white text-sm transition-colors"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
        <span className="text-xs text-gray-500">{alert.time}</span>
      </div>
    </div>
  );
};

// Strategy Card Component
const StrategyCard = ({ strategy, isSelected, onClick, suggestedData }) => {
  const category = STRATEGY_CATEGORIES[strategy.category];
  const CategoryIcon = category.icon;
  
  const riskColors = {
    'Low': 'text-green-400',
    'Medium': 'text-yellow-400',
    'High': 'text-orange-400',
    'Very High': 'text-red-400'
  };
  
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-xl border cursor-pointer transition-all ${
        isSelected 
          ? `border-${category.color}-500 bg-${category.color}-500/10 ring-2 ring-${category.color}-500/50` 
          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${category.color}-500/20`}>
            <CategoryIcon className={`w-4 h-4 text-${category.color}-400`} />
          </div>
          <div>
            <h3 className="font-semibold">{strategy.name}</h3>
            <p className="text-xs text-gray-400">{strategy.outlook}</p>
          </div>
        </div>
        <span className={`text-xs font-medium ${riskColors[strategy.risk]}`}>{strategy.risk} Risk</span>
      </div>
      
      <p className="text-sm text-gray-400 mb-3 line-clamp-2">{strategy.description}</p>
      
      <div className="flex flex-wrap gap-1 mb-3">
        {strategy.legs.map((leg, i) => (
          <span key={i} className="px-2 py-0.5 rounded text-xs bg-white/10">
            {leg}
          </span>
        ))}
      </div>
      
      {suggestedData && (
        <div className="pt-3 border-t border-white/10">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-gray-400 text-xs">Est. Max Profit</p>
              <p className="font-bold text-green-400">₹{suggestedData.maxProfit?.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">Est. Max Loss</p>
              <p className="font-bold text-red-400">₹{suggestedData.maxLoss?.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// AI Strategy Suggestion Component
const AIStrategySuggestion = ({ symbol, onStrategySelect }) => {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [capital, setCapital] = useState(500000);
  const [targetDelta, setTargetDelta] = useState(25);
  const [daysToExpiry, setDaysToExpiry] = useState(45);
  const [riskTolerance, setRiskTolerance] = useState('medium');

  const fetchAISuggestion = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/tools/ai-strategy-suggest`, {
        params: {
          symbol,
          capital,
          risk_tolerance: riskTolerance,
          target_delta: targetDelta,
          days_to_expiry: daysToExpiry
        }
      });
      setAiData(response.data);
    } catch (error) {
      console.error('Error fetching AI suggestion:', error);
    } finally {
      setLoading(false);
    }
  }, [symbol, capital, riskTolerance, targetDelta, daysToExpiry]);

  useEffect(() => {
    fetchAISuggestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]);

  const severityColors = {
    critical: 'bg-red-500/20 border-red-500 text-red-400',
    warning: 'bg-yellow-500/20 border-yellow-500 text-yellow-400',
    success: 'bg-green-500/20 border-green-500 text-green-400',
    info: 'bg-blue-500/20 border-blue-500 text-blue-400'
  };

  return (
    <div className="space-y-6">
      {/* Input Parameters */}
      <div className="p-6 rounded-xl border border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-blue-500/10">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-6 h-6 text-purple-400" />
          <h3 className="text-lg font-bold">AI Strategy Parameters</h3>
          <Sparkles className="w-4 h-4 text-yellow-400" />
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Capital (₹)</label>
            <input
              type="number"
              value={capital}
              onChange={(e) => setCapital(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Target Delta</label>
            <select
              value={targetDelta}
              onChange={(e) => setTargetDelta(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
            >
              <option value={16}>16Δ (Very Safe ~84%)</option>
              <option value={25}>25Δ (Safe ~75%)</option>
              <option value={30}>30Δ (Moderate ~70%)</option>
              <option value={40}>40Δ (Aggressive ~60%)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Days to Expiry</label>
            <select
              value={daysToExpiry}
              onChange={(e) => setDaysToExpiry(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
            >
              <option value={21}>21 Days (Weekly)</option>
              <option value={30}>30 Days</option>
              <option value={45}>45 Days (Optimal)</option>
              <option value={60}>60 Days</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Risk Tolerance</label>
            <select
              value={riskTolerance}
              onChange={(e) => setRiskTolerance(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
            >
              <option value="low">Low (Conservative)</option>
              <option value="medium">Medium (Balanced)</option>
              <option value="high">High (Aggressive)</option>
            </select>
          </div>
        </div>
        
        <button
          onClick={fetchAISuggestion}
          disabled={loading}
          className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
          {loading ? 'Analyzing...' : 'Get AI Recommendation'}
        </button>
      </div>

      {aiData && (
        <>
          {/* Market Analysis */}
          <div className="p-6 rounded-xl border border-white/10 bg-white/5">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Market Analysis
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-xs text-gray-400">Spot Price</p>
                <p className="text-lg font-bold">₹{aiData.spot_price?.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-xs text-gray-400">Trend</p>
                <p className={`text-lg font-bold ${aiData.market_analysis?.trend === 'bullish' ? 'text-green-400' : aiData.market_analysis?.trend === 'bearish' ? 'text-red-400' : 'text-yellow-400'}`}>
                  {aiData.market_analysis?.trend?.toUpperCase()}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-xs text-gray-400">IV</p>
                <p className="text-lg font-bold">{aiData.market_analysis?.iv}%</p>
              </div>
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-xs text-gray-400">IV Rank</p>
                <p className={`text-lg font-bold ${aiData.market_analysis?.iv_rank > 50 ? 'text-green-400' : 'text-yellow-400'}`}>
                  {aiData.market_analysis?.iv_rank?.toFixed(0)}%
                </p>
              </div>
            </div>
          </div>

          {/* AI Recommendation */}
          <div className="p-6 rounded-xl border-2 border-purple-500/50 bg-gradient-to-br from-purple-500/20 to-blue-500/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-yellow-400" />
                <h3 className="text-lg font-bold">AI Top Recommendation</h3>
              </div>
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-purple-400" />
                <span className="text-sm">Confidence: <span className="font-bold text-purple-400">{aiData.ai_recommendation?.confidence_score}%</span></span>
              </div>
            </div>
            
            <div className="p-4 rounded-xl bg-white/10 mb-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xl font-bold text-purple-300">{aiData.ai_recommendation?.strategy}</h4>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  aiData.ai_recommendation?.risk_level === 'low' ? 'bg-green-500/20 text-green-400' :
                  aiData.ai_recommendation?.risk_level === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {aiData.ai_recommendation?.risk_level?.toUpperCase()} RISK
                </span>
              </div>
              <p className="text-gray-400 mb-3">{aiData.ai_recommendation?.description}</p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-green-400">Win Rate: {aiData.ai_recommendation?.expected_win_rate}</span>
                <span className="text-blue-400">Expiry: {aiData.expiry}</span>
                <span className="text-purple-400">DTE: {aiData.days_to_expiry}</span>
              </div>
            </div>

            {/* Why This Strategy */}
            <div className="mb-4">
              <p className="text-sm text-gray-400 mb-2">Why this strategy:</p>
              <div className="flex flex-wrap gap-2">
                {aiData.ai_recommendation?.reasons?.map((reason, i) => (
                  <span key={i} className="px-3 py-1 rounded-full text-xs bg-purple-500/20 text-purple-300">
                    ✓ {reason}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => onStrategySelect(aiData.ai_recommendation?.strategy_id)}
              className="w-full px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold"
            >
              Build This Strategy
            </button>
          </div>

          {/* Trade Setup */}
          {aiData.trade_setup?.legs?.length > 0 && (
            <div className="p-6 rounded-xl border border-white/10 bg-white/5">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-green-400" />
                Suggested Trade Setup (at {targetDelta}Δ)
              </h3>
              
              <div className="space-y-3 mb-4">
                {aiData.trade_setup.legs.map((leg, i) => (
                  <div key={i} className={`p-3 rounded-lg border ${leg.action === 'SELL' ? 'border-red-500/30 bg-red-500/10' : 'border-green-500/30 bg-green-500/10'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${leg.action === 'SELL' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                          {leg.action}
                        </span>
                        <span className="font-medium">{leg.qty}x {aiData.symbol} {leg.strike} {leg.type}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{leg.premium?.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">Δ {leg.delta?.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                  <p className="text-xs text-gray-400">Net Credit</p>
                  <p className="text-lg font-bold text-green-400">₹{aiData.trade_setup.net_credit?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                  <p className="text-xs text-gray-400">Max Profit</p>
                  <p className="text-lg font-bold text-green-400">₹{aiData.trade_setup.max_profit?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                  <p className="text-xs text-gray-400">Max Loss</p>
                  <p className="text-lg font-bold text-red-400">
                    {typeof aiData.trade_setup.max_loss === 'number' ? `₹${aiData.trade_setup.max_loss.toLocaleString()}` : aiData.trade_setup.max_loss}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                  <p className="text-xs text-gray-400">Margin Required</p>
                  <p className="text-lg font-bold text-blue-400">₹{aiData.trade_setup.margin_required?.toLocaleString()}</p>
                </div>
              </div>

              {aiData.trade_setup.profit_zone && (
                <div className="mt-4 p-3 rounded-lg bg-purple-500/10 border border-purple-500/30">
                  <p className="text-sm text-gray-400">Profit Zone</p>
                  <p className="text-lg font-bold text-purple-400">{aiData.trade_setup.profit_zone}</p>
                </div>
              )}
            </div>
          )}

          {/* Delta Management */}
          <div className="p-6 rounded-xl border border-blue-500/30 bg-blue-500/10">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-400" />
              Delta Management (Safe Delta: ±{targetDelta/100})
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="p-4 rounded-lg bg-white/5">
                <p className="text-sm text-gray-400 mb-2">Current Position Delta</p>
                <p className={`text-2xl font-bold ${aiData.delta_management?.is_delta_safe ? 'text-green-400' : 'text-red-400'}`}>
                  {aiData.delta_management?.current_position_delta}
                </p>
                <p className={`text-sm ${aiData.delta_management?.is_delta_safe ? 'text-green-400' : 'text-red-400'}`}>
                  {aiData.delta_management?.is_delta_safe ? '✓ Within Safe Range' : '⚠ Needs Adjustment'}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-white/5">
                <p className="text-sm text-gray-400 mb-2">Safe Delta Range</p>
                <p className="text-2xl font-bold text-blue-400">{aiData.delta_management?.safe_delta_range}</p>
                <p className="text-sm text-gray-400">Recommended for {daysToExpiry} DTE</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Delta Management Rules:</p>
              {aiData.delta_management?.recommendations?.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Why 25 Delta is Safe */}
          <div className="p-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              Why {targetDelta} Delta is Safe
            </h3>
            
            <div className="space-y-2 mb-4">
              {aiData.delta_education?.why_25_delta?.map((point, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <Info className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {Object.entries(aiData.delta_education?.delta_risk_levels || {}).map(([delta, info]) => (
                <div key={delta} className={`p-3 rounded-lg ${delta === `${targetDelta}_delta` ? 'bg-yellow-500/20 border border-yellow-500' : 'bg-white/5'}`}>
                  <p className="text-xs text-gray-400">{delta.replace('_', ' ')}</p>
                  <p className="text-sm font-bold">{info.win_rate}</p>
                  <p className="text-xs text-gray-500">{info.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Adjustment Alerts */}
          <div className="p-6 rounded-xl border border-orange-500/30 bg-orange-500/10">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-orange-400" />
              Adjustment Alerts Setup
            </h3>
            
            <div className="space-y-3">
              {aiData.adjustment_alerts?.map((alert, i) => (
                <div key={i} className={`p-3 rounded-lg border ${severityColors[alert.severity]}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{alert.trigger}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      alert.severity === 'critical' ? 'bg-red-500 text-white' :
                      alert.severity === 'warning' ? 'bg-yellow-500 text-black' :
                      alert.severity === 'success' ? 'bg-green-500 text-white' :
                      'bg-blue-500 text-white'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">→ {alert.action}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Entry Checklist & Exit Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-green-500/30 bg-green-500/10">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                Entry Checklist
              </h3>
              <div className="space-y-2">
                {aiData.entry_checklist?.map((item, i) => (
                  <div key={i} className="text-sm text-gray-300">{item}</div>
                ))}
              </div>
            </div>
            
            <div className="p-6 rounded-xl border border-red-500/30 bg-red-500/10">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-400" />
                Exit Rules
              </h3>
              <div className="space-y-2">
                {aiData.exit_rules?.map((rule, i) => (
                  <div key={i} className="text-sm text-gray-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Alternative Strategies */}
          <div className="p-6 rounded-xl border border-white/10 bg-white/5">
            <h3 className="font-semibold mb-4">Alternative Strategies</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiData.alternative_strategies?.map((strat, i) => (
                <div key={i} className="p-4 rounded-lg bg-white/5 border border-white/10 hover:border-purple-500/50 cursor-pointer transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{strat.name}</h4>
                    <span className="text-xs text-purple-400">{strat.score}%</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{strat.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className={`${
                      strat.risk_level === 'low' ? 'text-green-400' :
                      strat.risk_level === 'medium' ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>{strat.risk_level} risk</span>
                    <span className="text-blue-400">{strat.win_rate} win</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};


// AI Trading Agent Component - Conversational Interface
const AITradingAgent = ({ symbol }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [marketContext, setMarketContext] = useState(null);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    { icon: '📈', text: 'Intraday trade for ' + symbol },
    { icon: '📊', text: 'Market analysis for ' + symbol },
    { icon: '🟢', text: 'Buy CE setup for ' + symbol },
    { icon: '🔴', text: 'Buy PE setup for ' + symbol },
    { icon: '📐', text: 'Today\'s pivot levels' },
    { icon: '⚡', text: 'Scalping levels for ' + symbol },
    { icon: '🎯', text: 'Expiry day straddle' },
    { icon: '🔥', text: 'Best intraday trade now' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial greeting
  useEffect(() => {
    const greeting = {
      id: Date.now(),
      type: 'bot',
      content: `🤖 **Namaste! I'm Money Saarthi AI - Powered by Claude Opus 4.5**

I'm your **NSE Intraday Trading Specialist**. All my recommendations are for **same-day square-off only**.

**What I can help with:**
📈 **Intraday Trade Ideas** - CE/PE setups with entry, target & stop loss
📊 **Market Analysis** - VWAP, EMAs, pivot levels, trend analysis  
🎯 **Options Strategies** - Straddles, scalping setups for indices
📐 **Key Levels** - Camarilla pivots, support/resistance for intraday

**Currently tracking: ${symbol}**
⏰ **Remember:** Square off all positions by **3:20 PM IST**

Type a question or click a quick prompt below!`,
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages([greeting]);
  }, [symbol]);

  const sendMessage = async (messageText = null) => {
    const query = messageText || input.trim();
    if (!query || loading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/tools/ai-trading-agent`, {
        query: query,
        context: { symbol },
        history: messages.slice(-10)
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.response,
        timestamp: new Date().toLocaleTimeString(),
        market_context: response.data.market_context,
        trade_suggestions: response.data.trade_suggestions,
        intents: response.data.intents_detected
      };

      setMessages(prev => [...prev, botMessage]);
      
      if (response.data.market_context) {
        setMarketContext(response.data.market_context);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: `❌ Sorry, I encountered an error processing your request. Please try again.\n\nError: ${error.response?.data?.detail || error.message}`,
        timestamp: new Date().toLocaleTimeString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyMessage = (content) => {
    navigator.clipboard.writeText(content.replace(/\*\*/g, '').replace(/```/g, ''));
  };

  const clearChat = () => {
    setMessages([{
      id: Date.now(),
      type: 'bot',
      content: `🔄 Chat cleared. How can I help you with ${symbol}?`,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const formatMessage = (content) => {
    // Simple markdown-like formatting
    let formatted = content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/```([\s\S]*?)```/g, '<pre class="bg-black/30 p-3 rounded-lg my-2 overflow-x-auto text-sm font-mono">$1</pre>')
      .replace(/`(.*?)`/g, '<code class="bg-black/30 px-1 rounded">$1</code>')
      .replace(/\n/g, '<br/>');
    return formatted;
  };

  return (
    <div className="space-y-4">
      {/* Market Context Bar */}
      {marketContext && (
        <div className="p-4 rounded-xl border border-white/10 bg-gradient-to-r from-purple-500/10 to-blue-500/10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-gray-400">Symbol</p>
                <p className="font-bold">{marketContext.symbol}</p>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <p className="text-xs text-gray-400">Spot</p>
                <p className="font-bold">₹{marketContext.spot_price?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Change</p>
                <p className={`font-bold ${marketContext.day_change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {marketContext.day_change >= 0 ? '+' : ''}{marketContext.day_change?.toFixed(2)}%
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-gray-400">Trend</p>
                <p className={`font-bold ${marketContext.trend === 'BULLISH' ? 'text-green-400' : marketContext.trend === 'BEARISH' ? 'text-red-400' : 'text-yellow-400'}`}>
                  {marketContext.trend}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">IV</p>
                <p className="font-bold text-purple-400">{marketContext.iv?.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Market</p>
                <p className={`font-bold ${marketContext.market_status === 'OPEN' ? 'text-green-400' : 'text-red-400'}`}>
                  {marketContext.market_status}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Chat Area */}
        <div className="lg:col-span-3">
          <div className="p-4 rounded-xl border border-white/10 bg-white/5 h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold">Money Saarthi AI <span className="text-xs text-orange-400">(Claude Opus 4.5)</span></h3>
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    NSE Intraday • {symbol}
                  </p>
                </div>
              </div>
              <button 
                onClick={clearChat}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                title="Clear chat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] ${msg.type === 'user' ? 'order-2' : 'order-1'}`}>
                    <div className={`flex items-start gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        msg.type === 'user' 
                          ? 'bg-blue-500/20' 
                          : msg.isError 
                            ? 'bg-red-500/20' 
                            : 'bg-purple-500/20'
                      }`}>
                        {msg.type === 'user' 
                          ? <User className="w-4 h-4 text-blue-400" />
                          : <Bot className={`w-4 h-4 ${msg.isError ? 'text-red-400' : 'text-purple-400'}`} />
                        }
                      </div>
                      <div className={`rounded-2xl p-4 ${
                        msg.type === 'user' 
                          ? 'bg-blue-500/20 border border-blue-500/30' 
                          : msg.isError
                            ? 'bg-red-500/10 border border-red-500/30'
                            : 'bg-white/5 border border-white/10'
                      }`}>
                        <div 
                          className="text-sm leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                        />
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10">
                          <span className="text-xs text-gray-500">{msg.timestamp}</span>
                          {msg.type === 'bot' && !msg.isError && (
                            <div className="flex items-center gap-1">
                              <button 
                                onClick={() => copyMessage(msg.content)}
                                className="p-1 rounded hover:bg-white/10 text-gray-500 hover:text-white transition-colors"
                                title="Copy"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button 
                                className="p-1 rounded hover:bg-white/10 text-gray-500 hover:text-green-400 transition-colors"
                                title="Helpful"
                              >
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button 
                                className="p-1 rounded hover:bg-white/10 text-gray-500 hover:text-red-400 transition-colors"
                                title="Not helpful"
                              >
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {loading && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                        <span className="text-sm text-gray-400">Analyzing market data...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={`Ask about ${symbol} trades, analysis, strategies...`}
                    className="w-full px-4 py-3 pr-24 rounded-xl bg-white/10 border border-white/20 focus:border-purple-500 outline-none transition-colors"
                    disabled={loading}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button 
                      className="p-2 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white transition-colors"
                      title="Voice input (coming soon)"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Prompts Sidebar */}
        <div className="lg:col-span-1">
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              Quick Prompts
            </h3>
            <div className="space-y-2">
              {quickPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => sendMessage(prompt.text)}
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 text-left text-sm transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  <span>{prompt.icon}</span>
                  <span>{prompt.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Trading Tips */}
          <div className="p-4 rounded-xl border border-white/10 bg-white/5 mt-4">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              Tips
            </h3>
            <div className="space-y-3 text-xs text-gray-400">
              <p>💡 Mention specific stocks like "RELIANCE" or "BANKNIFTY" for targeted analysis</p>
              <p>💡 Ask for "safe" or "aggressive" trades based on your risk appetite</p>
              <p>💡 Request "intraday" or "swing" setups for different timeframes</p>
              <p>💡 Ask for "delta neutral" strategies when uncertain about direction</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


export default function OptionsStrategyBuilder() {
  const [selectedSymbol, setSelectedSymbol] = useState('NIFTY');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [strategyData, setStrategyData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [spotPrice, setSpotPrice] = useState(0);
  const [autoAdjust, setAutoAdjust] = useState(false);
  const [showEducation, setShowEducation] = useState(false);
  const [activePositions, setActivePositions] = useState([]);
  const [activeTab, setActiveTab] = useState('agent'); // 'agent', 'ai' or 'manual'

  const symbols = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK'];

  const generateMockStrategyData = useCallback((strategyId) => {
    const strategy = STRATEGIES.find(s => s.id === strategyId);
    if (!strategy) return;

    const baseSpot = selectedSymbol === 'NIFTY' ? 25050 : selectedSymbol === 'BANKNIFTY' ? 58500 : 1500;
    const strikeGap = selectedSymbol.includes('NIFTY') ? 50 : 10;
    const atm = Math.round(baseSpot / strikeGap) * strikeGap;
    
    let legs = [];
    let maxProfit = 0;
    let maxLoss = 0;
    let netPremium = 0;
    let netDelta = 0;

    // Generate legs based on strategy
    switch (strategyId) {
      case 'covered_call':
        legs = [
          { type: 'long', instrument: 'stock', quantity: 1, strike: null, premium: baseSpot, ltp: baseSpot, greeks: { delta: 1, gamma: 0, theta: 0, vega: 0 } },
          { type: 'short', optionType: 'CE', quantity: 1, strike: atm + strikeGap * 2, premium: 120, ltp: 115, expiry: 'Weekly', greeks: { delta: -0.30, gamma: -0.002, theta: 8.5, vega: -12 } }
        ];
        maxProfit = (atm + strikeGap * 2 - baseSpot) + 120;
        maxLoss = baseSpot - 120;
        netPremium = 120;
        netDelta = 0.70;
        break;
        
      case 'cash_secured_put':
        legs = [
          { type: 'short', optionType: 'PE', quantity: 1, strike: atm - strikeGap * 2, premium: 95, ltp: 90, expiry: 'Weekly', greeks: { delta: 0.25, gamma: -0.002, theta: 7.2, vega: -10 } }
        ];
        maxProfit = 95;
        maxLoss = (atm - strikeGap * 2) - 95;
        netPremium = 95;
        netDelta = 0.25;
        break;
        
      case 'iron_condor':
        legs = [
          { type: 'short', optionType: 'PE', quantity: 1, strike: atm - strikeGap * 4, premium: 45, ltp: 42, expiry: 'Weekly', greeks: { delta: 0.15, gamma: -0.001, theta: 4.5, vega: -6 } },
          { type: 'long', optionType: 'PE', quantity: 1, strike: atm - strikeGap * 6, premium: 22, ltp: 20, expiry: 'Weekly', greeks: { delta: -0.08, gamma: 0.001, theta: -2.2, vega: 3 } },
          { type: 'short', optionType: 'CE', quantity: 1, strike: atm + strikeGap * 4, premium: 48, ltp: 45, expiry: 'Weekly', greeks: { delta: -0.18, gamma: -0.001, theta: 4.8, vega: -7 } },
          { type: 'long', optionType: 'CE', quantity: 1, strike: atm + strikeGap * 6, premium: 25, ltp: 23, expiry: 'Weekly', greeks: { delta: 0.10, gamma: 0.001, theta: -2.5, vega: 4 } }
        ];
        maxProfit = (45 + 48) - (22 + 25);
        maxLoss = (strikeGap * 2) - maxProfit;
        netPremium = maxProfit;
        netDelta = -0.01;
        break;

      case 'long_straddle':
        legs = [
          { type: 'long', optionType: 'CE', quantity: 1, strike: atm, premium: 185, ltp: 180, expiry: 'Weekly', greeks: { delta: 0.50, gamma: 0.003, theta: -15, vega: 18 } },
          { type: 'long', optionType: 'PE', quantity: 1, strike: atm, premium: 175, ltp: 170, expiry: 'Weekly', greeks: { delta: -0.50, gamma: 0.003, theta: -14, vega: 17 } }
        ];
        maxProfit = Infinity;
        maxLoss = 185 + 175;
        netPremium = -(185 + 175);
        netDelta = 0;
        break;

      case 'protective_put':
        legs = [
          { type: 'long', instrument: 'stock', quantity: 1, strike: null, premium: baseSpot, ltp: baseSpot, greeks: { delta: 1, gamma: 0, theta: 0, vega: 0 } },
          { type: 'long', optionType: 'PE', quantity: 1, strike: atm - strikeGap * 2, premium: 85, ltp: 82, expiry: 'Monthly', greeks: { delta: -0.25, gamma: 0.002, theta: -5, vega: 12 } }
        ];
        maxProfit = Infinity;
        maxLoss = baseSpot - (atm - strikeGap * 2) + 85;
        netPremium = -85;
        netDelta = 0.75;
        break;

      case 'bull_call_spread':
        legs = [
          { type: 'long', optionType: 'CE', quantity: 1, strike: atm, premium: 185, ltp: 180, expiry: 'Weekly', greeks: { delta: 0.50, gamma: 0.003, theta: -15, vega: 18 } },
          { type: 'short', optionType: 'CE', quantity: 1, strike: atm + strikeGap * 4, premium: 65, ltp: 62, expiry: 'Weekly', greeks: { delta: -0.22, gamma: -0.002, theta: 6, vega: -8 } }
        ];
        maxProfit = (strikeGap * 4) - (185 - 65);
        maxLoss = 185 - 65;
        netPremium = -(185 - 65);
        netDelta = 0.28;
        break;

      default:
        legs = [
          { type: 'long', optionType: 'CE', quantity: 1, strike: atm, premium: 150, ltp: 145, expiry: 'Weekly', greeks: { delta: 0.50, gamma: 0.003, theta: -12, vega: 15 } }
        ];
        maxProfit = Infinity;
        maxLoss = 150;
        netPremium = -150;
        netDelta = 0.50;
    }

    // Calculate totals
    const totalGreeks = legs.reduce((acc, leg) => ({
      delta: acc.delta + (leg.greeks?.delta || 0),
      gamma: acc.gamma + (leg.greeks?.gamma || 0),
      theta: acc.theta + (leg.greeks?.theta || 0),
      vega: acc.vega + (leg.greeks?.vega || 0)
    }), { delta: 0, gamma: 0, theta: 0, vega: 0 });

    // Generate alerts
    const generatedAlerts = [];
    
    if (Math.abs(totalGreeks.delta) > 0.3) {
      generatedAlerts.push({
        id: 1,
        severity: 'warning',
        title: 'Delta Imbalance',
        message: `Position delta is ${totalGreeks.delta.toFixed(2)}. Consider adjusting to maintain neutrality.`,
        action: 'Auto-Adjust Delta',
        time: 'Just now'
      });
    }
    
    if (strategyId === 'iron_condor' || strategyId === 'short_strangle') {
      generatedAlerts.push({
        id: 2,
        severity: 'info',
        title: 'Profit Target',
        message: 'Consider closing at 50% of max profit to lock in gains.',
        action: 'Set Alert at 50%',
        time: '2 min ago'
      });
    }

    setStrategyData({
      spot_price: baseSpot,
      strategy: strategyId,
      legs,
      maxProfit: maxProfit === Infinity ? 'Unlimited' : Math.round(maxProfit),
      maxLoss: Math.round(maxLoss),
      netPremium: Math.round(netPremium),
      breakeven: strategyId === 'long_straddle' ? [atm - 360, atm + 360] : [atm - 100],
      totalGreeks,
      probability_profit: strategyId.includes('short') ? 68 : strategyId.includes('long') && strategyId.includes('straddle') ? 35 : 52,
      suggested_adjustments: strategy.adjustments
    });
    
    setAlerts(generatedAlerts);
    setSpotPrice(baseSpot);
  }, [selectedSymbol]);

  const fetchStrategyData = useCallback(async (strategyId) => {
    if (!strategyId) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`${API}/tools/strategy-builder`, {
        params: {
          symbol: selectedSymbol,
          strategy: strategyId
        }
      });
      setStrategyData(response.data);
      setSpotPrice(response.data.spot_price);
      
      // Generate alerts based on strategy data
      if (response.data.alerts) {
        setAlerts(response.data.alerts);
      }
    } catch (error) {
      console.error('Error fetching strategy data:', error);
      // Generate mock data for demo
      generateMockStrategyData(strategyId);
    } finally {
      setLoading(false);
    }
  }, [selectedSymbol, generateMockStrategyData]);

  useEffect(() => {
    if (selectedStrategy) {
      fetchStrategyData(selectedStrategy);
    }
  }, [selectedStrategy, selectedSymbol, fetchStrategyData]);

  const filteredStrategies = selectedCategory === 'all' 
    ? STRATEGIES 
    : STRATEGIES.filter(s => s.category === selectedCategory);

  const dismissAlert = (alertId) => {
    setAlerts(alerts.filter(a => a.id !== alertId));
  };

  const executeAdjustment = (alert) => {
    console.log('Executing adjustment:', alert);
    // In real implementation, this would execute the trade
    setAlerts(alerts.map(a => 
      a.id === alert.id 
        ? { ...a, severity: 'success', title: 'Adjustment Applied', message: 'Position has been adjusted successfully.' }
        : a
    ));
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-violet-500/20 to-purple-500/20">
              <Calculator className="w-7 h-7 text-violet-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Options Strategy Builder</h1>
              <p className="text-gray-400 text-sm">Build, analyze & manage option strategies with smart adjustments</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-sm"
            >
              {symbols.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            
            <button
              onClick={() => setShowEducation(!showEducation)}
              className={`p-2 rounded-lg transition-colors ${showEducation ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-gray-400 hover:text-white'}`}
            >
              <BookOpen className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setAutoAdjust(!autoAdjust)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${autoAdjust ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-gray-400'}`}
            >
              {autoAdjust ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              Auto-Adjust
            </button>
          </div>
        </div>

        {/* Spot Price Banner */}
        {spotPrice > 0 && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm text-gray-400">Spot Price</p>
                  <p className="text-2xl font-bold">{selectedSymbol} ₹{spotPrice.toLocaleString()}</p>
                </div>
                <div className="h-10 w-px bg-white/10" />
                <div>
                  <p className="text-sm text-gray-400">ATM Strike</p>
                  <p className="text-lg font-semibold">₹{(Math.round(spotPrice / 50) * 50).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-gray-400">India VIX</p>
                  <p className="text-lg font-semibold text-yellow-400">14.19</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">Market</p>
                  <p className="text-lg font-semibold text-red-400">Closed</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-5 h-5 text-yellow-400" />
              <h2 className="font-semibold">Adjustment Alerts</h2>
              <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-500/20 text-yellow-400">{alerts.length}</span>
            </div>
            {alerts.map(alert => (
              <AdjustmentAlert 
                key={alert.id} 
                alert={alert} 
                onDismiss={dismissAlert}
                onExecute={executeAdjustment}
              />
            ))}
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveTab('agent')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'agent' 
                ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25' 
                : 'bg-white/10 text-gray-400 hover:bg-white/20'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            AI Trading Agent
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/20">HOT</span>
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'ai' 
                ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/25' 
                : 'bg-white/10 text-gray-400 hover:bg-white/20'
            }`}
          >
            <Brain className="w-5 h-5" />
            AI Strategy Suggest
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'manual' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25' 
                : 'bg-white/10 text-gray-400 hover:bg-white/20'
            }`}
          >
            <Calculator className="w-5 h-5" />
            Manual Builder
          </button>
        </div>

        {/* AI Trading Agent Tab */}
        {activeTab === 'agent' && (
          <AITradingAgent symbol={selectedSymbol} />
        )}

        {/* AI Strategy Suggestion Tab */}
        {activeTab === 'ai' && (
          <AIStrategySuggestion 
            symbol={selectedSymbol} 
            onStrategySelect={(stratId) => {
              setSelectedStrategy(stratId);
              setActiveTab('manual');
            }}
          />
        )}

        {/* Manual Strategy Builder Tab */}
        {activeTab === 'manual' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Strategy Selection */}
          <div className="lg:col-span-1 space-y-4">
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <h2 className="font-semibold mb-4">Select Strategy</h2>
              
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                >
                  All
                </button>
                {Object.entries(STRATEGY_CATEGORIES).map(([key, cat]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedCategory(key)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedCategory === key ? `bg-${cat.color}-500/20 text-${cat.color}-400` : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
              
              {/* Strategy List */}
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {filteredStrategies.map(strategy => (
                  <StrategyCard
                    key={strategy.id}
                    strategy={strategy}
                    isSelected={selectedStrategy === strategy.id}
                    onClick={() => setSelectedStrategy(strategy.id)}
                    suggestedData={selectedStrategy === strategy.id ? strategyData : null}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Strategy Details & Builder */}
          <div className="lg:col-span-2 space-y-4">
            {selectedStrategy && strategyData ? (
              <>
                {/* Strategy Summary */}
                <div className="p-6 rounded-xl border border-white/10 bg-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold">
                      {STRATEGIES.find(s => s.id === selectedStrategy)?.name}
                    </h2>
                    <div className="flex items-center gap-2">
                      <button className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm transition-colors">
                        <Settings className="w-4 h-4 inline mr-2" />
                        Customize
                      </button>
                      <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-medium hover:opacity-90 transition-opacity">
                        Execute Strategy
                      </button>
                    </div>
                  </div>

                  {/* P&L Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                      <p className="text-sm text-gray-400 mb-1">Max Profit</p>
                      <p className="text-xl font-bold text-green-400">
                        {strategyData.maxProfit === 'Unlimited' ? '∞ Unlimited' : `₹${strategyData.maxProfit?.toLocaleString()}`}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                      <p className="text-sm text-gray-400 mb-1">Max Loss</p>
                      <p className="text-xl font-bold text-red-400">₹{strategyData.maxLoss?.toLocaleString()}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                      <p className="text-sm text-gray-400 mb-1">Net Premium</p>
                      <p className={`text-xl font-bold ${strategyData.netPremium >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {strategyData.netPremium >= 0 ? '+' : ''}₹{strategyData.netPremium?.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                      <p className="text-sm text-gray-400 mb-1">Prob. of Profit</p>
                      <p className="text-xl font-bold text-purple-400">{strategyData.probability_profit}%</p>
                    </div>
                  </div>

                  {/* Breakeven Points */}
                  {strategyData.breakeven && (
                    <div className="mb-6">
                      <p className="text-sm text-gray-400 mb-2">Breakeven Points</p>
                      <div className="flex flex-wrap gap-2">
                        {strategyData.breakeven.map((be, i) => (
                          <span key={i} className="px-3 py-1.5 rounded-lg bg-white/10 font-medium">
                            ₹{be.toLocaleString()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Greeks Summary */}
                  {strategyData.totalGreeks && (
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-sm text-gray-400 mb-3">Position Greeks</p>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Delta (Δ)</p>
                          <p className={`text-lg font-bold ${strategyData.totalGreeks.delta > 0 ? 'text-green-400' : strategyData.totalGreeks.delta < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                            {strategyData.totalGreeks.delta >= 0 ? '+' : ''}{strategyData.totalGreeks.delta.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Gamma (Γ)</p>
                          <p className="text-lg font-bold">{strategyData.totalGreeks.gamma.toFixed(4)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Theta (Θ)</p>
                          <p className={`text-lg font-bold ${strategyData.totalGreeks.theta > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {strategyData.totalGreeks.theta >= 0 ? '+' : ''}₹{strategyData.totalGreeks.theta.toFixed(0)}/day
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Vega (V)</p>
                          <p className={`text-lg font-bold ${strategyData.totalGreeks.vega > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {strategyData.totalGreeks.vega >= 0 ? '+' : ''}₹{strategyData.totalGreeks.vega.toFixed(0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Strategy Legs */}
                <div className="p-6 rounded-xl border border-white/10 bg-white/5">
                  <h3 className="font-semibold mb-4">Strategy Legs</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {strategyData.legs?.map((leg, index) => (
                      <StrategyLeg key={index} leg={leg} data={strategyData} index={index} />
                    ))}
                  </div>
                </div>

                {/* Adjustments Guide */}
                <div className="p-6 rounded-xl border border-white/10 bg-white/5">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-yellow-400" />
                    <h3 className="font-semibold">Smart Adjustments</h3>
                  </div>
                  <div className="space-y-3">
                    {strategyData.suggested_adjustments?.map((adj, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/5">
                        <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400 text-sm font-bold">
                          {i + 1}
                        </div>
                        <p className="text-sm text-gray-300">{adj}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education Section */}
                {showEducation && (
                  <div className="p-6 rounded-xl border border-blue-500/30 bg-blue-500/10">
                    <div className="flex items-center gap-2 mb-4">
                      <BookOpen className="w-5 h-5 text-blue-400" />
                      <h3 className="font-semibold">Strategy Education</h3>
                    </div>
                    <div className="space-y-4 text-sm text-gray-300">
                      <div>
                        <h4 className="font-medium text-white mb-2">When to Use</h4>
                        <p>{STRATEGIES.find(s => s.id === selectedStrategy)?.whenToUse}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-white mb-2">Max Profit Scenario</h4>
                        <p>{STRATEGIES.find(s => s.id === selectedStrategy)?.maxProfit}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-white mb-2">Max Loss Scenario</h4>
                        <p>{STRATEGIES.find(s => s.id === selectedStrategy)?.maxLoss}</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-12 rounded-xl border border-white/10 bg-white/5 text-center">
                <Calculator className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Select a Strategy</h3>
                <p className="text-gray-400">Choose a strategy from the left panel to see suggested legs and adjustments</p>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </PageLayout>
  );
}
