/**
 * PremiumHub - Unified Option Premium Calculator
 * Merged: LTPCalculator + PremiumPulse + OptionCalculator
 * 
 * Features:
 * - Option Premium calculation with Greeks
 * - 9:20 Strategy support (PremiumPulse)
 * - Strike-wise analysis
 * - Black-Scholes pricing model
 * - Premium decay visualization
 */

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  Calculator, TrendingUp, TrendingDown, RefreshCw, Target, Activity, 
  DollarSign, Layers, ArrowUpRight, ArrowDownRight, Clock, Zap,
  Info, ChevronDown, BarChart2
} from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Tab options for different calculator modes
const CALC_MODES = [
  { id: 'premium', label: 'Premium Calculator', icon: Calculator, description: 'Calculate option premium & Greeks' },
  { id: '920', label: '9:20 Strategy', icon: Clock, description: 'Premium Pulse for 9:20 AM strategy' },
  { id: 'greeks', label: 'Greeks Analysis', icon: Activity, description: 'Detailed Greeks breakdown' },
  { id: 'payoff', label: 'Quick Payoff', icon: BarChart2, description: 'Single leg payoff chart' },
];

// Greek card component
const GreekCard = ({ label, value, description, color }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-xs text-gray-500">{description}</span>
    </div>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
  </div>
);

// Strike card component
const StrikeCard = ({ strike, data, isATM, onClick }) => {
  const isPut = data.type === 'PE';
  return (
    <div 
      onClick={() => onClick && onClick(strike, data)}
      className={`p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] ${
        isATM 
          ? 'border-yellow-500/50 bg-yellow-500/10' 
          : 'border-white/10 bg-white/5 hover:border-white/30'
      }`}
    >
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${isPut ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
            {data.type}
          </span>
          <span className="font-bold">{strike}</span>
        </div>
        {isATM && <span className="text-xs text-yellow-400 font-medium">ATM</span>}
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <span className="text-gray-400">LTP:</span>
          <span className="ml-2 font-semibold">₹{data.ltp?.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-gray-400">IV:</span>
          <span className="ml-2 font-semibold text-purple-400">{data.iv?.toFixed(1)}%</span>
        </div>
        <div>
          <span className="text-gray-400">OI:</span>
          <span className="ml-2 font-semibold">{(data.oi / 1000)?.toFixed(1)}K</span>
        </div>
        <div>
          <span className="text-gray-400">Delta:</span>
          <span className={`ml-2 font-semibold ${data.delta > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {data.delta?.toFixed(3)}
          </span>
        </div>
      </div>
    </div>
  );
};

// Black-Scholes calculation (simplified for frontend)
const calculatePremium = (spot, strike, days, iv, rate = 0.07, optionType = 'CE') => {
  if (!spot || !strike || !days || !iv) return null;
  
  const S = parseFloat(spot);
  const K = parseFloat(strike);
  const T = parseFloat(days) / 365;
  const sigma = parseFloat(iv) / 100;
  const r = rate;
  
  // Simplified approximation
  const d1 = (Math.log(S / K) + (r + (sigma * sigma) / 2) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);
  
  // Standard normal CDF approximation
  const normCDF = (x) => {
    const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741;
    const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2);
    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return 0.5 * (1.0 + sign * y);
  };
  
  let premium, delta, gamma, theta, vega;
  
  if (optionType === 'CE') {
    premium = S * normCDF(d1) - K * Math.exp(-r * T) * normCDF(d2);
    delta = normCDF(d1);
  } else {
    premium = K * Math.exp(-r * T) * normCDF(-d2) - S * normCDF(-d1);
    delta = normCDF(d1) - 1;
  }
  
  // Greeks
  const nd1 = Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI);
  gamma = nd1 / (S * sigma * Math.sqrt(T));
  theta = (-(S * nd1 * sigma) / (2 * Math.sqrt(T)) - r * K * Math.exp(-r * T) * normCDF(optionType === 'CE' ? d2 : -d2)) / 365;
  vega = S * nd1 * Math.sqrt(T) / 100;
  
  return { premium, delta, gamma, theta, vega };
};

export default function PremiumHub() {
  const [mode, setMode] = useState('premium');
  const [index, setIndex] = useState('NIFTY');
  const [spotPrice, setSpotPrice] = useState('');
  const [strikePrice, setStrikePrice] = useState('');
  const [optionType, setOptionType] = useState('CE');
  const [daysToExpiry, setDaysToExpiry] = useState('7');
  const [iv, setIV] = useState('15');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStrike, setSelectedStrike] = useState(null);
  const [show920, setShow920] = useState(false);

  useEffect(() => {
    fetchData();
  }, [index]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch from multiple endpoints for comprehensive data
      const [ltpRes, pulseRes] = await Promise.allSettled([
        axios.get(`${API}/tools/ltp-calculator?index=${index}${spotPrice ? `&spot_price=${spotPrice}` : ''}`),
        axios.get(`${API}/tools/premium-pulse?index=${index}`)
      ]);
      
      const ltpData = ltpRes.status === 'fulfilled' ? ltpRes.value.data : null;
      const pulseData = pulseRes.status === 'fulfilled' ? pulseRes.value.data : null;
      
      // Merge data
      setData({
        ...ltpData,
        pulse: pulseData,
        spotPrice: ltpData?.spot_price || pulseData?.spot_price || 24000
      });
      
      // Set spot price if not manually set
      if (!spotPrice && ltpData?.spot_price) {
        setSpotPrice(ltpData.spot_price.toString());
      }
    } catch (error) {
      console.error('Error fetching premium data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate premium using Black-Scholes
  const calculatedPremium = useMemo(() => {
    if (!spotPrice || !strikePrice) return null;
    return calculatePremium(spotPrice, strikePrice, daysToExpiry, iv, 0.07, optionType);
  }, [spotPrice, strikePrice, daysToExpiry, iv, optionType]);

  // Expected move calculation
  const expectedMove = useMemo(() => {
    if (!spotPrice || !iv || !daysToExpiry) return null;
    const spot = parseFloat(spotPrice);
    const volatility = parseFloat(iv) / 100;
    const days = parseFloat(daysToExpiry);
    const move = spot * volatility * Math.sqrt(days / 365);
    return {
      points: move.toFixed(0),
      percent: ((move / spot) * 100).toFixed(2),
      upper: (spot + move).toFixed(0),
      lower: (spot - move).toFixed(0)
    };
  }, [spotPrice, iv, daysToExpiry]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
              <Calculator className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Premium Hub</h1>
              <p className="text-gray-400 text-sm">Unified Option Premium & Greeks Calculator</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 transition-opacity"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {CALC_MODES.map(m => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`p-3 rounded-xl border transition-all ${
                mode === m.id 
                  ? 'border-emerald-500/50 bg-emerald-500/20' 
                  : 'border-white/10 bg-white/5 hover:border-white/30'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <m.icon className={`w-4 h-4 ${mode === m.id ? 'text-emerald-400' : 'text-gray-400'}`} />
                <span className="font-bold text-sm">{m.label}</span>
              </div>
              <p className="text-[10px] text-gray-400 hidden sm:block">{m.description}</p>
            </button>
          ))}
        </div>

        {/* Index Selection */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['NIFTY', 'BANKNIFTY', 'FINNIFTY'].map(idx => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${
                index === idx
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              {idx}
            </button>
          ))}
        </div>

        {/* Calculator Input Section */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          {/* Input Form */}
          <div className="lg:col-span-1 p-6 rounded-xl border border-white/10 bg-white/5">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              Option Parameters
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Spot Price</label>
                <input
                  type="number"
                  value={spotPrice}
                  onChange={(e) => setSpotPrice(e.target.value)}
                  placeholder="Enter spot price"
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:border-emerald-500/50 outline-none"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Strike Price</label>
                <input
                  type="number"
                  value={strikePrice}
                  onChange={(e) => setStrikePrice(e.target.value)}
                  placeholder="Enter strike price"
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:border-emerald-500/50 outline-none"
                />
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setOptionType('CE')}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                    optionType === 'CE'
                      ? 'bg-green-500/20 border-2 border-green-500/50 text-green-400'
                      : 'bg-white/10 border border-white/20'
                  }`}
                >
                  CALL (CE)
                </button>
                <button
                  onClick={() => setOptionType('PE')}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                    optionType === 'PE'
                      ? 'bg-red-500/20 border-2 border-red-500/50 text-red-400'
                      : 'bg-white/10 border border-white/20'
                  }`}
                >
                  PUT (PE)
                </button>
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Days to Expiry</label>
                <input
                  type="number"
                  value={daysToExpiry}
                  onChange={(e) => setDaysToExpiry(e.target.value)}
                  placeholder="Days"
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:border-emerald-500/50 outline-none"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Implied Volatility (%)</label>
                <input
                  type="number"
                  value={iv}
                  onChange={(e) => setIV(e.target.value)}
                  placeholder="IV %"
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:border-emerald-500/50 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Calculated Premium & Greeks */}
          <div className="lg:col-span-2">
            {calculatedPremium ? (
              <div className="space-y-4">
                {/* Premium Display */}
                <div className={`p-6 rounded-xl border ${optionType === 'CE' ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-gray-400 text-sm">Theoretical Premium</p>
                      <p className="text-4xl font-bold">₹{calculatedPremium.premium.toFixed(2)}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${optionType === 'CE' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                      {optionType === 'CE' 
                        ? <TrendingUp className="w-8 h-8 text-green-400" />
                        : <TrendingDown className="w-8 h-8 text-red-400" />
                      }
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <span className="text-gray-400">Strike: <span className="text-white font-semibold">{strikePrice}</span></span>
                    <span className="text-gray-400">Type: <span className={optionType === 'CE' ? 'text-green-400' : 'text-red-400'}>{optionType}</span></span>
                    <span className="text-gray-400">DTE: <span className="text-white font-semibold">{daysToExpiry}d</span></span>
                  </div>
                </div>

                {/* Greeks Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <GreekCard 
                    label="Delta (Δ)" 
                    value={calculatedPremium.delta.toFixed(4)} 
                    description="Price sensitivity"
                    color={calculatedPremium.delta > 0 ? 'text-green-400' : 'text-red-400'}
                  />
                  <GreekCard 
                    label="Gamma (Γ)" 
                    value={calculatedPremium.gamma.toFixed(4)} 
                    description="Delta change"
                    color="text-blue-400"
                  />
                  <GreekCard 
                    label="Theta (Θ)" 
                    value={calculatedPremium.theta.toFixed(4)} 
                    description="Time decay/day"
                    color="text-red-400"
                  />
                  <GreekCard 
                    label="Vega (ν)" 
                    value={calculatedPremium.vega.toFixed(4)} 
                    description="IV sensitivity"
                    color="text-purple-400"
                  />
                </div>

                {/* Expected Move */}
                {expectedMove && (
                  <div className="p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
                    <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-yellow-400" />
                      Expected Move (1 SD)
                    </h4>
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-xs text-gray-400">Points</p>
                        <p className="text-xl font-bold text-yellow-400">±{expectedMove.points}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Percent</p>
                        <p className="text-xl font-bold text-yellow-400">±{expectedMove.percent}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Upper</p>
                        <p className="text-xl font-bold text-green-400">{expectedMove.upper}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Lower</p>
                        <p className="text-xl font-bold text-red-400">{expectedMove.lower}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center p-12 rounded-xl border border-white/10 bg-white/5">
                <div className="text-center">
                  <Calculator className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                  <p className="text-gray-400 mb-2">Enter parameters to calculate premium</p>
                  <p className="text-gray-500 text-sm">Fill in Spot Price, Strike, and other details</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 9:20 Strategy Section */}
        {mode === '920' && data?.pulse && (
          <div className="p-6 rounded-xl border border-amber-500/30 bg-amber-500/10 mb-6">
            <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-amber-400" />
              9:20 AM Strategy - Premium Pulse
            </h3>
            <p className="text-gray-400 mb-4">
              Magical lines and support/resistance levels for the 9:20 AM strategy
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-white/5">
                <p className="text-xs text-gray-400">Magical Line 1</p>
                <p className="text-2xl font-bold text-amber-400">{data.pulse.magical_line_1 || 'N/A'}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5">
                <p className="text-xs text-gray-400">Magical Line 2</p>
                <p className="text-2xl font-bold text-amber-400">{data.pulse.magical_line_2 || 'N/A'}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5">
                <p className="text-xs text-gray-400">Support</p>
                <p className="text-2xl font-bold text-green-400">{data.pulse.support || 'N/A'}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5">
                <p className="text-xs text-gray-400">Resistance</p>
                <p className="text-2xl font-bold text-red-400">{data.pulse.resistance || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Strike Data from API */}
        {data?.strikes && (
          <div>
            <h3 className="font-bold text-xl mb-4">Strike Analysis</h3>
            <div className="grid grid-cols-4 gap-4">
              {data.strikes.slice(0, 8).map((strike, idx) => (
                <StrikeCard 
                  key={idx}
                  strike={strike.strike}
                  data={strike}
                  isATM={strike.is_atm}
                  onClick={(s, d) => setSelectedStrike({ strike: s, ...d })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div className="mt-6 p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
          <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-400" />
            Premium Hub Tips
          </h4>
          <ul className="text-sm text-gray-300 space-y-1">
            <li>• <strong>Delta:</strong> Probability of option expiring ITM. CE Delta &gt; 0.5 means ITM likely.</li>
            <li>• <strong>Theta:</strong> Time decay - Options lose value daily. Theta is highest for ATM options.</li>
            <li>• <strong>Vega:</strong> IV sensitivity - Higher vega means premium changes more with IV.</li>
            <li>• <strong>9:20 Strategy:</strong> Use magical lines for intraday option buying/selling at 9:20 AM.</li>
          </ul>
        </div>
      </div>
    </PageLayout>
  );
}
