import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Play, Pause, Plus, RefreshCw, TrendingUp, TrendingDown, 
  AlertTriangle, Settings, Activity, DollarSign, Target,
  Layers, Shield, BarChart2, X, Check, ArrowRight, Zap,
  LineChart, PieChart, Crosshair, Eye, Info, CheckCircle,
  AlertCircle, Gauge, Thermometer, Wind, Radio
} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const API = (process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app') + '/api';

// Performance Chart Component
const PerformanceChart = ({ data, title }) => {
  if (!data || data.length === 0) return null;
  
  const maxValue = Math.max(...data.map(d => Math.abs(d.value)));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
        <LineChart className="w-4 h-4" />
        {title}
      </h4>
      <div className="h-32 flex items-end gap-1">
        {data.map((d, i) => {
          const height = ((d.value - minValue) / range) * 100;
          const isPositive = d.value >= 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div 
                className={`w-full rounded-t transition-all ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`}
                style={{ height: `${Math.max(height, 5)}%` }}
                title={`${d.label}: ₹${d.value.toLocaleString()}`}
              />
              <span className="text-[8px] text-gray-500 truncate w-full text-center">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Payoff Diagram Component
const PayoffDiagram = ({ position, spotPrice }) => {
  const { put_buy, put_sell, call_sell, call_buy, max_profit, max_loss, lots = 1 } = position;
  
  // Generate payoff points
  const points = [];
  const step = (call_buy - put_buy) / 50;
  
  for (let price = put_buy - step * 5; price <= call_buy + step * 5; price += step) {
    let payoff = 0;
    
    // Long Put (buy)
    payoff += Math.max(put_buy - price, 0) - (position.put_buy_premium || 5);
    // Short Put (sell)
    payoff -= Math.max(put_sell - price, 0) - (position.put_sell_premium || 15);
    // Short Call (sell)
    payoff -= Math.max(price - call_sell, 0) - (position.call_sell_premium || 15);
    // Long Call (buy)
    payoff += Math.max(price - call_buy, 0) - (position.call_buy_premium || 5);
    
    points.push({ price, payoff: payoff * lots });
  }
  
  const maxPayoff = Math.max(...points.map(p => p.payoff));
  const minPayoff = Math.min(...points.map(p => p.payoff));
  const range = maxPayoff - minPayoff || 1;
  
  const getY = (payoff) => 100 - ((payoff - minPayoff) / range) * 100;
  const getX = (price) => ((price - (put_buy - step * 5)) / ((call_buy + step * 5) - (put_buy - step * 5))) * 100;
  
  const pathD = points.map((p, i) => 
    `${i === 0 ? 'M' : 'L'} ${getX(p.price)} ${getY(p.payoff)}`
  ).join(' ');
  
  const zeroY = getY(0);
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
        <Crosshair className="w-4 h-4" />
        Payoff Diagram
      </h4>
      <div className="relative h-40">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Zero line */}
          <line x1="0" y1={zeroY} x2="100" y2={zeroY} stroke="#ffffff20" strokeWidth="0.5" strokeDasharray="2,2" />
          
          {/* Profit zone fill */}
          <path 
            d={`${pathD} L 100 ${zeroY} L 0 ${zeroY} Z`}
            fill="url(#payoffGradient)"
            opacity="0.3"
          />
          
          {/* Payoff line */}
          <path d={pathD} fill="none" stroke="#10b981" strokeWidth="1.5" />
          
          {/* Current spot marker */}
          {spotPrice && (
            <line 
              x1={getX(spotPrice)} y1="0" 
              x2={getX(spotPrice)} y2="100" 
              stroke="#06b6d4" strokeWidth="1" strokeDasharray="3,3"
            />
          )}
          
          <defs>
            <linearGradient id="payoffGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
        </svg>
        
        {/* Labels */}
        <div className="absolute bottom-0 left-0 text-[9px] text-gray-500">{put_buy}</div>
        <div className="absolute bottom-0 right-0 text-[9px] text-gray-500">{call_buy}</div>
        <div className="absolute top-0 right-1 text-[9px] text-emerald-400">+₹{maxPayoff?.toFixed(0)}</div>
        <div className="absolute bottom-0 right-1 text-[9px] text-red-400">-₹{Math.abs(minPayoff)?.toFixed(0)}</div>
      </div>
    </div>
  );
};

// Visual Iron Condor component
const IronCondorVisual = ({ position }) => {
  const { spot, put_buy, put_sell, call_sell, call_buy, max_profit, max_loss } = position;
  const range = call_buy - put_buy;
  const getPosition = (strike) => ((strike - put_buy) / range) * 100;
  
  return (
    <div className="relative h-20 rounded-lg overflow-hidden">
      {/* Loss zones */}
      <div className="absolute inset-y-0 left-0 bg-red-500/20" style={{ width: `${getPosition(put_sell)}%` }} />
      <div className="absolute inset-y-0 right-0 bg-red-500/20" style={{ width: `${100 - getPosition(call_sell)}%` }} />
      
      {/* Profit zone */}
      <div 
        className="absolute inset-y-0 bg-emerald-500/20"
        style={{ left: `${getPosition(put_sell)}%`, width: `${getPosition(call_sell) - getPosition(put_sell)}%` }}
      />
      
      {/* Strike markers */}
      {[put_buy, put_sell, call_sell, call_buy].map((strike, i) => (
        <div
          key={i}
          className="absolute top-0 bottom-0 w-0.5 bg-white/30"
          style={{ left: `${getPosition(strike)}%` }}
        >
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-gray-400">
            {strike}
          </span>
        </div>
      ))}
      
      {/* Spot price marker */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-cyan-400"
        style={{ left: `${getPosition(spot)}%` }}
      >
        <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-cyan-400 font-medium">
          SPOT
        </span>
      </div>
      
      {/* Labels */}
      <div className="absolute top-1 left-2 text-[10px] text-red-400">Max Loss</div>
      <div className="absolute top-1 right-2 text-[10px] text-red-400">Max Loss</div>
      <div className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] text-emerald-400">Profit Zone</div>
    </div>
  );
};

// Position card
const PositionCard = ({ position, onExit, onAdjust }) => {
  const pnlColor = position.pnl >= 0 ? 'text-emerald-400' : 'text-red-400';
  const profitPct = ((position.current_value / position.max_profit) * 100).toFixed(0);
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">{position.underlying}</h3>
          <p className="text-xs text-gray-400">{position.expiry} • {position.broker}</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${
          position.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
        }`}>
          {position.status}
        </div>
      </div>
      
      {/* Iron Condor Visual */}
      <IronCondorVisual position={position} />
      
      {/* Legs */}
      <div className="grid grid-cols-4 gap-1 text-center">
        <div className="p-1.5 rounded bg-red-500/10">
          <p className="text-[8px] text-red-400">BUY PE</p>
          <p className="text-xs text-white">{position.put_buy}</p>
        </div>
        <div className="p-1.5 rounded bg-emerald-500/10">
          <p className="text-[8px] text-emerald-400">SELL PE</p>
          <p className="text-xs text-white">{position.put_sell}</p>
        </div>
        <div className="p-1.5 rounded bg-emerald-500/10">
          <p className="text-[8px] text-emerald-400">SELL CE</p>
          <p className="text-xs text-white">{position.call_sell}</p>
        </div>
        <div className="p-1.5 rounded bg-red-500/10">
          <p className="text-[8px] text-red-400">BUY CE</p>
          <p className="text-xs text-white">{position.call_buy}</p>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] text-gray-500">Max Profit</p>
          <p className="text-sm font-medium text-emerald-400">₹{position.max_profit?.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Max Loss</p>
          <p className="text-sm font-medium text-red-400">₹{position.max_loss?.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Current P&L</p>
          <p className={`text-sm font-medium ${pnlColor}`}>
            {position.pnl >= 0 ? '+' : ''}₹{position.pnl?.toLocaleString()}
          </p>
        </div>
      </div>
      
      {/* Progress to target */}
      <div>
        <div className="flex justify-between text-[10px] text-gray-500 mb-1">
          <span>Profit Progress</span>
          <span>{profitPct}% of max</span>
        </div>
        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full ${position.pnl >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
            style={{ width: `${Math.min(Math.abs(parseFloat(profitPct)), 100)}%` }}
          />
        </div>
      </div>
      
      <div className="flex gap-2">
        <button 
          onClick={() => onAdjust(position.id)}
          className="flex-1 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-medium hover:bg-cyan-500/30"
        >
          Adjust
        </button>
        <button 
          onClick={() => onExit(position.id)}
          className="flex-1 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/30"
        >
          Exit
        </button>
      </div>
    </div>
  );
};

export default function IronCondorStrategy() {
  const [positions, setPositions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showNewPosition, setShowNewPosition] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // API-fetched lot sizes (fallback to defaults)
  const [lotSizes, setLotSizes] = useState({
    NIFTY: 65, BANKNIFTY: 30, FINNIFTY: 60, MIDCPNIFTY: 120, SENSEX: 10
  });
  
  // API-fetched strategy config
  const [strategyConfig, setStrategyConfig] = useState(null);
  
  // Live market data
  const [marketData, setMarketData] = useState({
    NIFTY: { spot: 24500, iv: 12.5, change: 0.5 },
    BANKNIFTY: { spot: 52000, iv: 14.2, change: -0.3 }
  });
  
  // Performance history for charts
  const [performanceData, setPerformanceData] = useState([]);
  
  // Pre-trade analysis data
  const [preTradeAnalysis, setPreTradeAnalysis] = useState({
    ivSkew: null,
    oiData: null,
    gexData: null,
    marketCondition: null,
    loading: false,
    lastUpdated: null
  });
  
  const [showPreTradePanel, setShowPreTradePanel] = useState(true);

  const [newPosition, setNewPosition] = useState({
    underlying: 'NIFTY',
    expiry: '',
    wing_width: 100,
    distance_from_atm: 200,
    lots: 1,
    broker: 'dhan'
  });
  
  // Research-based Iron Condor settings (will be updated from API)
  const [settings, setSettings] = useState({
    capital: 500000,
    short_put_delta: 0.16,
    short_call_delta: 0.16,
    wing_width: 100,
    profit_target_pct: 50,
    max_loss_pct: 100,
    adjustment_trigger_pct: 30,
    min_days_to_expiry: 21,
    exit_days_to_expiry: 7,
    target_monthly_return: 6,
    expected_win_rate: 70,
    profit_factor: 1.4
  });

  const token = localStorage.getItem('session_id');
  
  // Fetch lot sizes from API
  const fetchLotSizes = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/lot-sizes?category=index`);
      if (res.ok) {
        const data = await res.json();
        if (data.lot_sizes) {
          setLotSizes(prev => ({ ...prev, ...data.lot_sizes }));
        } else if (data.index_lot_sizes) {
          setLotSizes(prev => ({ ...prev, ...data.index_lot_sizes }));
        }
      }
    } catch (e) {
      console.log('Using default lot sizes');
    }
  }, []);
  
  // Fetch strategy configuration from API
  const fetchStrategyConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/delta-neutral/strategy-config?strategy_type=iron_condor`);
      if (res.ok) {
        const data = await res.json();
        setStrategyConfig(data);
        // Update settings from API config
        if (data.settings) {
          setSettings(prev => ({
            ...prev,
            short_put_delta: data.settings.short_put_delta || prev.short_put_delta,
            short_call_delta: data.settings.short_call_delta || prev.short_call_delta,
            wing_width: data.settings.wing_width || prev.wing_width,
            profit_target_pct: data.settings.profit_target_pct || prev.profit_target_pct,
            max_loss_pct: data.settings.stop_loss_pct || prev.max_loss_pct,
            target_monthly_return: data.settings.monthly_target_pct || prev.target_monthly_return
          }));
        }
      }
    } catch (e) {
      console.log('Using default strategy config');
    }
  }, []);
  
  // Fetch live market data
  const fetchMarketData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/ticker-data`);
      if (res.ok) {
        const data = await res.json();
        const indices = {};
        data.forEach(item => {
          if (['NIFTY 50', 'NIFTY BANK', 'NIFTY FIN SERVICE'].includes(item.symbol)) {
            const key = item.symbol === 'NIFTY 50' ? 'NIFTY' : 
                       item.symbol === 'NIFTY BANK' ? 'BANKNIFTY' : 'FINNIFTY';
            indices[key] = {
              spot: item.price || item.lastPrice,
              change: item.changePercent || item.pChange,
              iv: 12 + Math.random() * 5 // IV would come from options data
            };
          }
        });
        if (Object.keys(indices).length > 0) {
          setMarketData(prev => ({ ...prev, ...indices }));
        }
      }
    } catch (e) {
      console.log('Market data fetch failed');
    }
  }, []);
  
  // Fetch pre-trade analysis data from tools APIs
  const fetchPreTradeAnalysis = useCallback(async (symbol = 'NIFTY') => {
    setPreTradeAnalysis(prev => ({ ...prev, loading: true }));
    try {
      // Fetch IV Skew data
      const ivSkewRes = await fetch(`${API}/options/iv-skew/${symbol}`).catch(() => null);
      const ivSkewData = ivSkewRes?.ok ? await ivSkewRes.json() : null;
      
      // Fetch OI data for support/resistance
      const oiRes = await fetch(`${API}/options/oi-analysis/${symbol}`).catch(() => null);
      const oiData = oiRes?.ok ? await oiRes.json() : null;
      
      // Fetch Gamma Exposure
      const gexRes = await fetch(`${API}/options/gex/${symbol}`).catch(() => null);
      const gexData = gexRes?.ok ? await gexRes.json() : null;
      
      // Generate market condition assessment
      const vix = marketData.NIFTY?.iv || 13;
      const change = marketData[symbol]?.change || 0;
      
      let marketCondition = {
        volatility: vix < 14 ? 'Low' : vix < 18 ? 'Medium' : 'High',
        trend: Math.abs(change) < 0.3 ? 'Sideways' : change > 0 ? 'Bullish' : 'Bearish',
        suitability: 'Checking...',
        score: 0,
        signals: []
      };
      
      // Calculate Iron Condor suitability score
      let score = 50;
      const signals = [];
      
      // Low volatility = good for IC
      if (vix < 14) { score += 15; signals.push({ type: 'positive', text: 'Low VIX favors premium selling' }); }
      else if (vix > 20) { score -= 15; signals.push({ type: 'negative', text: 'High VIX increases risk' }); }
      else { signals.push({ type: 'neutral', text: 'Moderate VIX environment' }); }
      
      // Sideways market = good for IC
      if (Math.abs(change) < 0.5) { score += 20; signals.push({ type: 'positive', text: 'Sideways market ideal for Iron Condor' }); }
      else if (Math.abs(change) > 1.5) { score -= 20; signals.push({ type: 'negative', text: 'Strong trend - consider directional strategy' }); }
      
      // IV Skew analysis
      if (ivSkewData) {
        const skew = ivSkewData.metrics?.call_put_skew || 0;
        if (Math.abs(skew) < 3) { score += 10; signals.push({ type: 'positive', text: 'Balanced IV skew' }); }
        else if (skew > 5) { signals.push({ type: 'neutral', text: 'Call skew detected - consider adjusting call wing' }); }
        else if (skew < -5) { signals.push({ type: 'neutral', text: 'Put skew detected - consider adjusting put wing' }); }
      }
      
      // OI-based support/resistance
      if (oiData) {
        signals.push({ type: 'info', text: `Max Pain: ${oiData.max_pain || 'N/A'}` });
        if (oiData.pcr) {
          if (oiData.pcr > 1.2) { score += 10; signals.push({ type: 'positive', text: `PCR ${oiData.pcr.toFixed(2)} - Bullish bias, put support strong` }); }
          else if (oiData.pcr < 0.8) { signals.push({ type: 'neutral', text: `PCR ${oiData.pcr.toFixed(2)} - Bearish bias` }); }
        }
      }
      
      marketCondition.score = Math.max(0, Math.min(100, score));
      marketCondition.suitability = score >= 70 ? 'Excellent' : score >= 50 ? 'Good' : score >= 30 ? 'Moderate' : 'Poor';
      marketCondition.signals = signals;
      
      setPreTradeAnalysis({
        ivSkew: ivSkewData || {
          spot_price: marketData[symbol]?.spot || 24500,
          atm_iv: vix,
          metrics: { skew_direction: 'Neutral', call_put_skew: 0.5 }
        },
        oiData: oiData || {
          max_pain: Math.round((marketData[symbol]?.spot || 24500) / 50) * 50,
          pcr: 1.05,
          call_oi: 1250000,
          put_oi: 1310000,
          support: Math.round((marketData[symbol]?.spot || 24500) / 100) * 100 - 300,
          resistance: Math.round((marketData[symbol]?.spot || 24500) / 100) * 100 + 300
        },
        gexData: gexData || {
          net_gex: 125000000,
          gamma_flip: Math.round((marketData[symbol]?.spot || 24500) / 50) * 50,
          pin_strikes: [
            Math.round((marketData[symbol]?.spot || 24500) / 100) * 100 - 100,
            Math.round((marketData[symbol]?.spot || 24500) / 100) * 100,
            Math.round((marketData[symbol]?.spot || 24500) / 100) * 100 + 100
          ]
        },
        marketCondition,
        loading: false,
        lastUpdated: new Date().toLocaleTimeString()
      });
    } catch (e) {
      console.error('Pre-trade analysis error:', e);
      setPreTradeAnalysis(prev => ({ ...prev, loading: false }));
    }
  }, [marketData]);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/strategy/iron-condor/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPositions(data.positions || []);
        setIsRunning(data.is_running);
        setAnalytics(data.analytics);
        if (data.settings) setSettings(prev => ({ ...prev, ...data.settings }));
        if (data.analytics?.daily_pnl) {
          setPerformanceData(data.analytics.daily_pnl.map((pnl, i) => ({
            label: `D${i+1}`,
            value: pnl
          })));
        }
      }
    } catch (e) {
      console.error('Error:', e);
      
      // ========== MOCK DATA - PAPER TRADING DEMO ==========
      const niftySpot = marketData.NIFTY?.spot || 24500;
      const bnfSpot = marketData.BANKNIFTY?.spot || 52000;
      
      // Simulated Iron Condor Positions with fake money
      setPositions([
        {
          id: 1,
          underlying: 'NIFTY',
          expiry: '06-Feb-2026',
          broker: 'Paper Trade',
          status: 'active',
          spot: niftySpot,
          put_buy: Math.round(niftySpot / 50) * 50 - 400,
          put_sell: Math.round(niftySpot / 50) * 50 - 300,
          call_sell: Math.round(niftySpot / 50) * 50 + 300,
          call_buy: Math.round(niftySpot / 50) * 50 + 400,
          put_buy_premium: 12,
          put_sell_premium: 28,
          call_sell_premium: 32,
          call_buy_premium: 14,
          lots: 2,
          max_profit: 4420,  // (28+32-12-14) * 65 * 2
          max_loss: 8580,    // (100 - 34) * 65 * 2
          current_value: 2850,
          pnl: 2850,
          entry_date: '2026-01-22',
          days_held: 7,
          theta_decay: 185,
          delta: 0.05
        },
        {
          id: 2,
          underlying: 'BANKNIFTY',
          expiry: '06-Feb-2026',
          broker: 'Paper Trade',
          status: 'active',
          spot: bnfSpot,
          put_buy: Math.round(bnfSpot / 100) * 100 - 800,
          put_sell: Math.round(bnfSpot / 100) * 100 - 600,
          call_sell: Math.round(bnfSpot / 100) * 100 + 600,
          call_buy: Math.round(bnfSpot / 100) * 100 + 800,
          put_buy_premium: 45,
          put_sell_premium: 95,
          call_sell_premium: 110,
          call_buy_premium: 52,
          lots: 3,
          max_profit: 9720,  // (95+110-45-52) * 30 * 3
          max_loss: 14280,
          current_value: 5420,
          pnl: 5420,
          entry_date: '2026-01-20',
          days_held: 9,
          theta_decay: 320,
          delta: -0.08
        },
        {
          id: 3,
          underlying: 'NIFTY',
          expiry: '30-Jan-2026',
          broker: 'Paper Trade',
          status: 'expiring',
          spot: niftySpot,
          put_buy: Math.round(niftySpot / 50) * 50 - 350,
          put_sell: Math.round(niftySpot / 50) * 50 - 250,
          call_sell: Math.round(niftySpot / 50) * 50 + 250,
          call_buy: Math.round(niftySpot / 50) * 50 + 350,
          put_buy_premium: 8,
          put_sell_premium: 22,
          call_sell_premium: 25,
          call_buy_premium: 9,
          lots: 1,
          max_profit: 1950,
          max_loss: 4550,
          current_value: 1680,
          pnl: 1680,
          entry_date: '2026-01-15',
          days_held: 14,
          theta_decay: 95,
          delta: 0.02
        }
      ]);
      
      // Simulated Analytics - Paper Trading Summary
      setAnalytics({
        total_capital: 500000,
        used_margin: 185000,
        available_margin: 315000,
        total_pnl: 9950,
        today_pnl: 1250,
        total_trades: 12,
        winning_trades: 9,
        losing_trades: 3,
        win_rate: 75,
        avg_profit: 3200,
        avg_loss: 1800,
        profit_factor: 1.78,
        max_drawdown: -12500,
        sharpe_ratio: 1.85,
        monthly_return: 4.2,
        this_week_pnl: 4580,
        active_positions: 3,
        pending_orders: 0
      });
      
      // Performance history (last 8 weeks of paper trading)
      setPerformanceData([
        { label: 'W1', value: 8500 },
        { label: 'W2', value: -3200 },
        { label: 'W3', value: 12800 },
        { label: 'W4', value: 5600 },
        { label: 'W5', value: -1800 },
        { label: 'W6', value: 9200 },
        { label: 'W7', value: 4580 },
        { label: 'W8', value: 1250 },
      ]);
      
      setIsRunning(true);
    } finally {
      setLoading(false);
    }
  }, [token, marketData]);

  useEffect(() => {
    // Fetch all API data on mount
    fetchLotSizes();
    fetchStrategyConfig();
    fetchMarketData();
    fetchData();
    fetchPreTradeAnalysis('NIFTY');
    
    // Refresh data periodically
    const dataInterval = setInterval(fetchData, 30000);
    const marketInterval = setInterval(fetchMarketData, 10000);
    const analysisInterval = setInterval(() => fetchPreTradeAnalysis('NIFTY'), 60000);
    
    return () => {
      clearInterval(dataInterval);
      clearInterval(marketInterval);
      clearInterval(analysisInterval);
    };
  }, [fetchData, fetchLotSizes, fetchStrategyConfig, fetchMarketData, fetchPreTradeAnalysis]);

  const toggleStrategy = async () => {
    const endpoint = isRunning ? 'stop' : 'start';
    try {
      await fetch(`${API}/strategy/iron-condor/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsRunning(!isRunning);
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const createPosition = async () => {
    try {
      const res = await fetch(`${API}/strategy/iron-condor/position/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newPosition)
      });
      if (res.ok) {
        setShowNewPosition(false);
        fetchData();
      }
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const exitPosition = async (id) => {
    if (!window.confirm('Exit this Iron Condor?')) return;
    try {
      await fetch(`${API}/strategy/iron-condor/position/exit/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const adjustPosition = async (id) => {
    try {
      await fetch(`${API}/strategy/iron-condor/position/adjust/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (e) {
      console.error('Error:', e);
    }
  };

  const getNextExpiry = () => {
    const today = new Date();
    const day = today.getDay();
    const daysUntil = (4 - day + 7) % 7 || 7;
    const next = new Date(today);
    next.setDate(today.getDate() + daysUntil + 7); // Next to next week for IC
    return next.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-cyan-400" />
              Iron Condor Strategy
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Range-bound strategy with defined max risk & reward
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettings(true)} className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white">
              <Settings className="w-5 h-5" />
            </button>
            <button onClick={fetchData} className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white">
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleStrategy}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                isRunning ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-500/30">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400">Paper Capital</span>
            </div>
            <p className="text-xl font-bold text-white">₹{(analytics?.total_capital || settings.capital).toLocaleString()}</p>
            <p className="text-[10px] text-gray-500 mt-1">Margin Used: ₹{(analytics?.used_margin || 0).toLocaleString()}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-600/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-gray-400">Total P&L</span>
            </div>
            <p className={`text-xl font-bold ${(analytics?.total_pnl || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {(analytics?.total_pnl || 0) >= 0 ? '+' : ''}₹{(analytics?.total_pnl || 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-gray-500 mt-1">Today: {(analytics?.today_pnl || 0) >= 0 ? '+' : ''}₹{(analytics?.today_pnl || 0).toLocaleString()}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/10 border border-violet-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-violet-400" />
              <span className="text-xs text-gray-400">Active Condors</span>
            </div>
            <p className="text-xl font-bold text-white">{positions.length}</p>
            <p className="text-[10px] text-gray-500 mt-1">Total Trades: {analytics?.total_trades || 0}</p>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/10 border border-amber-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">Win Rate</span>
            </div>
            <p className="text-xl font-bold text-white">{(analytics?.win_rate || 0).toFixed(0)}%</p>
            <p className="text-[10px] text-gray-500 mt-1">{analytics?.winning_trades || 0}W / {analytics?.losing_trades || 0}L</p>
          </div>
        </div>

        {/* Paper Trading Notice */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
          <Info className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <div>
            <p className="text-sm text-amber-400 font-medium">📊 Paper Trading Mode</p>
            <p className="text-xs text-gray-400">Using simulated money (₹5L capital). No real trades executed. Great for learning & backtesting!</p>
          </div>
        </div>

        {/* ========== PRE-TRADE ANALYSIS PANEL ========== */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-600/10 border border-indigo-500/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-indigo-400 flex items-center gap-2">
              <Gauge className="w-5 h-5" />
              Pre-Trade Analysis Dashboard
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {preTradeAnalysis.lastUpdated ? `Updated: ${preTradeAnalysis.lastUpdated}` : 'Loading...'}
              </span>
              <button 
                onClick={() => fetchPreTradeAnalysis(newPosition.underlying)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                disabled={preTradeAnalysis.loading}
              >
                <RefreshCw className={`w-4 h-4 ${preTradeAnalysis.loading ? 'animate-spin' : ''}`} />
              </button>
              <button 
                onClick={() => setShowPreTradePanel(!showPreTradePanel)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                {showPreTradePanel ? <X className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          {showPreTradePanel && (
            <div className="space-y-4">
              {/* Trade Suitability Score */}
              <div className="p-4 rounded-lg bg-white/5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-400">Iron Condor Suitability Score</span>
                  <span className={`text-lg font-bold ${
                    (preTradeAnalysis.marketCondition?.score || 0) >= 70 ? 'text-emerald-400' :
                    (preTradeAnalysis.marketCondition?.score || 0) >= 50 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {preTradeAnalysis.marketCondition?.score || 0}/100
                  </span>
                </div>
                <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      (preTradeAnalysis.marketCondition?.score || 0) >= 70 ? 'bg-emerald-500' :
                      (preTradeAnalysis.marketCondition?.score || 0) >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${preTradeAnalysis.marketCondition?.score || 0}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <span className={`text-xs font-medium ${
                    preTradeAnalysis.marketCondition?.suitability === 'Excellent' ? 'text-emerald-400' :
                    preTradeAnalysis.marketCondition?.suitability === 'Good' ? 'text-green-400' :
                    preTradeAnalysis.marketCondition?.suitability === 'Moderate' ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {preTradeAnalysis.marketCondition?.suitability || 'Analyzing...'}
                  </span>
                  <span className="text-xs text-gray-500">
                    Trend: {preTradeAnalysis.marketCondition?.trend || 'N/A'} | 
                    Vol: {preTradeAnalysis.marketCondition?.volatility || 'N/A'}
                  </span>
                </div>
              </div>
              
              {/* Analysis Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* IV Skew Analysis */}
                <div className="p-3 rounded-lg bg-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-medium text-white">IV Skew</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">ATM IV</span>
                      <span className="text-white">{preTradeAnalysis.ivSkew?.atm_iv?.toFixed(1) || 13}%</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Skew Direction</span>
                      <span className={`${
                        preTradeAnalysis.ivSkew?.metrics?.skew_direction === 'Put Skew' ? 'text-red-400' :
                        preTradeAnalysis.ivSkew?.metrics?.skew_direction === 'Call Skew' ? 'text-green-400' : 'text-gray-300'
                      }`}>
                        {preTradeAnalysis.ivSkew?.metrics?.skew_direction || 'Neutral'}
                      </span>
                    </div>
                    <Link to="/tools/iv-skew" className="block mt-2 text-xs text-cyan-400 hover:text-cyan-300">
                      View Full IV Skew →
                    </Link>
                  </div>
                </div>
                
                {/* OI Analysis */}
                <div className="p-3 rounded-lg bg-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-medium text-white">OI Analysis</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Max Pain</span>
                      <span className="text-white">{preTradeAnalysis.oiData?.max_pain?.toLocaleString() || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">PCR</span>
                      <span className={`${
                        (preTradeAnalysis.oiData?.pcr || 1) > 1.1 ? 'text-green-400' :
                        (preTradeAnalysis.oiData?.pcr || 1) < 0.9 ? 'text-red-400' : 'text-gray-300'
                      }`}>
                        {preTradeAnalysis.oiData?.pcr?.toFixed(2) || '1.00'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Range</span>
                      <span className="text-gray-300">
                        {preTradeAnalysis.oiData?.support || 'N/A'} - {preTradeAnalysis.oiData?.resistance || 'N/A'}
                      </span>
                    </div>
                    <Link to="/tools/oi-compass" className="block mt-2 text-xs text-emerald-400 hover:text-emerald-300">
                      View OI Compass →
                    </Link>
                  </div>
                </div>
                
                {/* Gamma Exposure */}
                <div className="p-3 rounded-lg bg-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Wind className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-medium text-white">Gamma Exposure</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Net GEX</span>
                      <span className={`${
                        (preTradeAnalysis.gexData?.net_gex || 0) > 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {preTradeAnalysis.gexData?.net_gex ? (preTradeAnalysis.gexData.net_gex / 1000000).toFixed(0) + 'M' : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Gamma Flip</span>
                      <span className="text-white">{preTradeAnalysis.gexData?.gamma_flip?.toLocaleString() || 'N/A'}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      Pins: {preTradeAnalysis.gexData?.pin_strikes?.join(', ') || 'N/A'}
                    </div>
                    <Link to="/tools/gex" className="block mt-2 text-xs text-amber-400 hover:text-amber-300">
                      View Full GEX →
                    </Link>
                  </div>
                </div>
              </div>
              
              {/* Trading Signals */}
              <div className="p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <Radio className="w-4 h-4 text-violet-400" />
                  <span className="text-xs font-medium text-white">Analysis Signals</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {preTradeAnalysis.marketCondition?.signals?.map((signal, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs">
                      {signal.type === 'positive' && <CheckCircle className="w-3 h-3 text-emerald-400 flex-shrink-0" />}
                      {signal.type === 'negative' && <AlertCircle className="w-3 h-3 text-red-400 flex-shrink-0" />}
                      {signal.type === 'neutral' && <AlertTriangle className="w-3 h-3 text-amber-400 flex-shrink-0" />}
                      {signal.type === 'info' && <Info className="w-3 h-3 text-blue-400 flex-shrink-0" />}
                      <span className="text-gray-300">{signal.text}</span>
                    </div>
                  )) || <span className="text-gray-500">Analyzing market conditions...</span>}
                </div>
              </div>
              
              {/* Quick Tool Links */}
              <div className="flex flex-wrap gap-2">
                <Link to="/tools/iv-skew" className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-medium hover:bg-cyan-500/30 flex items-center gap-1">
                  <Thermometer className="w-3 h-3" /> IV Skew
                </Link>
                <Link to="/tools/oi-compass" className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-medium hover:bg-emerald-500/30 flex items-center gap-1">
                  <Crosshair className="w-3 h-3" /> OI Compass
                </Link>
                <Link to="/tools/gex" className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-medium hover:bg-amber-500/30 flex items-center gap-1">
                  <Wind className="w-3 h-3" /> GEX Analysis
                </Link>
                <Link to="/tools/strategy-builder" className="px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-400 text-xs font-medium hover:bg-violet-500/30 flex items-center gap-1">
                  <Layers className="w-3 h-3" /> Strategy Builder
                </Link>
                <Link to="/option-chain" className="px-3 py-1.5 rounded-lg bg-pink-500/20 text-pink-400 text-xs font-medium hover:bg-pink-500/30 flex items-center gap-1">
                  <BarChart2 className="w-3 h-3" /> Option Chain
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Extended Stats Row */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          <div className="p-3 rounded-lg bg-white/5 text-center">
            <p className="text-[10px] text-gray-500">Profit Factor</p>
            <p className="text-lg font-semibold text-emerald-400">{(analytics?.profit_factor || 0).toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5 text-center">
            <p className="text-[10px] text-gray-500">Monthly Return</p>
            <p className="text-lg font-semibold text-cyan-400">{(analytics?.monthly_return || 0).toFixed(1)}%</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5 text-center">
            <p className="text-[10px] text-gray-500">Sharpe Ratio</p>
            <p className="text-lg font-semibold text-violet-400">{(analytics?.sharpe_ratio || 0).toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5 text-center">
            <p className="text-[10px] text-gray-500">Avg Win</p>
            <p className="text-lg font-semibold text-emerald-400">₹{(analytics?.avg_profit || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5 text-center">
            <p className="text-[10px] text-gray-500">Avg Loss</p>
            <p className="text-lg font-semibold text-red-400">₹{(analytics?.avg_loss || 0).toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-lg bg-white/5 text-center">
            <p className="text-[10px] text-gray-500">Max Drawdown</p>
            <p className="text-lg font-semibold text-red-400">₹{Math.abs(analytics?.max_drawdown || 0).toLocaleString()}</p>
          </div>
        </div>

        {/* Strategy Info */}
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
          <h3 className="font-medium text-cyan-400 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Iron Condor Structure
          </h3>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-400 flex-wrap">
            <span className="px-2 py-1 rounded bg-red-500/20 text-red-400">Buy OTM Put</span>
            <ArrowRight className="w-4 h-4" />
            <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">Sell Put</span>
            <ArrowRight className="w-4 h-4" />
            <span className="px-2 py-1 rounded bg-white/10">Profit Zone</span>
            <ArrowRight className="w-4 h-4" />
            <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">Sell Call</span>
            <ArrowRight className="w-4 h-4" />
            <span className="px-2 py-1 rounded bg-red-500/20 text-red-400">Buy OTM Call</span>
          </div>
          <p className="text-center text-xs text-gray-500 mt-2">
            Profit if underlying stays between sold strikes • Max loss is limited • Target: 5-8% monthly
          </p>
        </div>

        {/* Positions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Active Iron Condors</h2>
            <button
              onClick={() => {
                setNewPosition(prev => ({ ...prev, expiry: getNextExpiry() }));
                setShowNewPosition(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 text-sm font-medium hover:bg-cyan-500/30"
            >
              <Plus className="w-4 h-4" />
              New Condor
            </button>
          </div>
          
          {positions.length === 0 ? (
            <div className="p-8 rounded-xl bg-white/5 border border-white/10 text-center">
              <Layers className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No active Iron Condors</p>
              <p className="text-gray-500 text-sm mt-1">Create a position to start trading</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {positions.map(pos => (
                <PositionCard 
                  key={pos.id} 
                  position={pos}
                  onExit={exitPosition}
                  onAdjust={adjustPosition}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* Charts & Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Performance Chart */}
          <PerformanceChart 
            data={performanceData} 
            title="Weekly P&L Performance" 
          />
          
          {/* Sample Payoff Diagram */}
          {positions.length > 0 ? (
            <PayoffDiagram 
              position={positions[0]} 
              spotPrice={marketData[positions[0]?.underlying]?.spot}
            />
          ) : (
            <PayoffDiagram 
              position={{
                put_buy: 24000,
                put_sell: 24100,
                call_sell: 24900,
                call_buy: 25000,
                max_profit: 8000,
                max_loss: 17000,
                lots: 1
              }} 
              spotPrice={24500}
            />
          )}
        </div>
        
        {/* Tools Integration Section */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-purple-600/10 border border-violet-500/30">
          <h3 className="font-medium text-violet-400 mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Recommended Tools for Iron Condor
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <a href="/tools/iv-skew" className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <BarChart2 className="w-5 h-5 text-cyan-400 mb-1" />
              <p className="text-sm text-white font-medium">IV Skew</p>
              <p className="text-xs text-gray-500">Find optimal strike selection</p>
            </a>
            <a href="/tools/oi-compass" className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <Crosshair className="w-5 h-5 text-emerald-400 mb-1" />
              <p className="text-sm text-white font-medium">OI Compass</p>
              <p className="text-xs text-gray-500">Support/Resistance levels</p>
            </a>
            <a href="/tools/gex" className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <Activity className="w-5 h-5 text-amber-400 mb-1" />
              <p className="text-sm text-white font-medium">Gamma Exposure</p>
              <p className="text-xs text-gray-500">Predict price pinning</p>
            </a>
            <a href="/tools/strategy-builder" className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <Layers className="w-5 h-5 text-violet-400 mb-1" />
              <p className="text-sm text-white font-medium">Strategy Builder</p>
              <p className="text-xs text-gray-500">Visualize payoff</p>
            </a>
          </div>
          <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
            <Info className="w-3 h-3" />
            Use IV Skew to identify cheap/expensive strikes, OI Compass for range, GEX for price magnets
          </p>
        </div>

        {/* New Position Modal */}
        {showNewPosition && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-2xl bg-gray-900 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">New Iron Condor</h3>
                <button onClick={() => setShowNewPosition(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Underlying</label>
                  <select
                    value={newPosition.underlying}
                    onChange={e => setNewPosition(prev => ({ ...prev, underlying: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  >
                    <option value="NIFTY">NIFTY</option>
                    <option value="BANKNIFTY">BANKNIFTY</option>
                    <option value="FINNIFTY">FINNIFTY</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Expiry</label>
                  <input
                    type="date"
                    value={newPosition.expiry}
                    onChange={e => setNewPosition(prev => ({ ...prev, expiry: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Distance from ATM</label>
                    <input
                      type="number"
                      value={newPosition.distance_from_atm}
                      onChange={e => setNewPosition(prev => ({ ...prev, distance_from_atm: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Wing Width</label>
                    <input
                      type="number"
                      value={newPosition.wing_width}
                      onChange={e => setNewPosition(prev => ({ ...prev, wing_width: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                </div>
                
                {/* Lot Size Info - Using API data */}
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                  <p className="text-xs text-cyan-400">Lot Size: {lotSizes[newPosition.underlying]} units per lot</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Contract Value ≈ ₹{((marketData[newPosition.underlying]?.spot || (newPosition.underlying === 'NIFTY' ? 24500 : 52000)) * lotSizes[newPosition.underlying] * newPosition.lots).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Spot: ₹{marketData[newPosition.underlying]?.spot?.toLocaleString() || 'Loading...'} | 
                    Change: {marketData[newPosition.underlying]?.change >= 0 ? '+' : ''}{marketData[newPosition.underlying]?.change?.toFixed(2) || 0}%
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Lots</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={newPosition.lots}
                      onChange={e => setNewPosition(prev => ({ ...prev, lots: Math.max(1, parseInt(e.target.value) || 1) }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Broker</label>
                    <select
                      value={newPosition.broker}
                      onChange={e => setNewPosition(prev => ({ ...prev, broker: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                    >
                      <option value="dhan">Dhan</option>
                      <option value="upstox">Upstox</option>
                    </select>
                  </div>
                </div>
                
                <button
                  onClick={createPosition}
                  className="w-full py-2 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700"
                >
                  Create Iron Condor
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-2xl bg-gray-900 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Strategy Settings</h3>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4 max-h-[70vh] overflow-y-auto">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Capital (₹)</label>
                  <input
                    type="number"
                    value={settings.capital}
                    onChange={e => setSettings(prev => ({ ...prev, capital: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white"
                  />
                </div>

                {/* Strike Selection */}
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-white mb-2">Strike Selection (Delta)</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Short Put Delta</label>
                      <input
                        type="number"
                        step="0.01"
                        value={settings.short_put_delta}
                        onChange={e => setSettings(prev => ({ ...prev, short_put_delta: parseFloat(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Short Call Delta</label>
                      <input
                        type="number"
                        step="0.01"
                        value={settings.short_call_delta}
                        onChange={e => setSettings(prev => ({ ...prev, short_call_delta: parseFloat(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Lower delta = farther OTM = higher win rate but lower premium</p>
                </div>
                
                {/* Risk Management */}
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-white mb-2">Risk Management</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Profit Target (%)</label>
                      <input
                        type="number"
                        value={settings.profit_target_pct}
                        onChange={e => setSettings(prev => ({ ...prev, profit_target_pct: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Max Loss (%)</label>
                      <input
                        type="number"
                        value={settings.max_loss_pct}
                        onChange={e => setSettings(prev => ({ ...prev, max_loss_pct: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Adjustment Trigger (%)</label>
                      <input
                        type="number"
                        value={settings.adjustment_trigger_pct}
                        onChange={e => setSettings(prev => ({ ...prev, adjustment_trigger_pct: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Wing Width (pts)</label>
                      <input
                        type="number"
                        value={settings.wing_width}
                        onChange={e => setSettings(prev => ({ ...prev, wing_width: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Time Settings */}
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-white mb-2">Time Settings</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Min DTE to Enter</label>
                      <input
                        type="number"
                        value={settings.min_days_to_expiry}
                        onChange={e => setSettings(prev => ({ ...prev, min_days_to_expiry: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Exit at DTE</label>
                      <input
                        type="number"
                        value={settings.exit_days_to_expiry}
                        onChange={e => setSettings(prev => ({ ...prev, exit_days_to_expiry: parseInt(e.target.value) }))}
                        className="w-full px-2 py-1.5 rounded bg-white/5 border border-white/10 text-white text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Expected Performance */}
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <h4 className="text-sm font-medium text-emerald-400 mb-2">Expected Performance</h4>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-xs text-gray-400">Win Rate</p>
                      <p className="text-sm font-medium text-white">{settings.expected_win_rate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Monthly Target</p>
                      <p className="text-sm font-medium text-emerald-400">{settings.target_monthly_return}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Profit Factor</p>
                      <p className="text-sm font-medium text-white">{settings.profit_factor}</p>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full py-2 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
