import { useState, useEffect } from 'react';
import { Calculator, Info, TrendingUp, TrendingDown, Clock, Zap } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

export default function OptionCalculator() {
  const [optionType, setOptionType] = useState('call');
  const [spotPrice, setSpotPrice] = useState('');
  const [strikePrice, setStrikePrice] = useState('');
  const [premium, setPremium] = useState('');
  const [daysToExpiry, setDaysToExpiry] = useState('');
  const [volatility, setVolatility] = useState('20');
  const [lotSize, setLotSize] = useState('50');
  const [result, setResult] = useState(null);

  // Black-Scholes approximation for educational purposes
  const calculateOption = () => {
    const spot = parseFloat(spotPrice);
    const strike = parseFloat(strikePrice);
    const prem = parseFloat(premium);
    const days = parseInt(daysToExpiry);
    const vol = parseFloat(volatility) / 100;
    const lots = parseInt(lotSize);

    if (!spot || !strike || !prem || !days || !vol) return;

    // Basic Option Metrics
    const intrinsicValue = optionType === 'call' 
      ? Math.max(0, spot - strike) 
      : Math.max(0, strike - spot);
    
    const timeValue = prem - intrinsicValue;
    const timeValuePercent = ((timeValue / prem) * 100).toFixed(1);

    // Moneyness
    let moneyness = '';
    let moneynessColor = '';
    if (optionType === 'call') {
      if (spot > strike) { moneyness = 'ITM (In The Money)'; moneynessColor = 'text-green-400'; }
      else if (spot < strike) { moneyness = 'OTM (Out of The Money)'; moneynessColor = 'text-red-400'; }
      else { moneyness = 'ATM (At The Money)'; moneynessColor = 'text-yellow-400'; }
    } else {
      if (spot < strike) { moneyness = 'ITM (In The Money)'; moneynessColor = 'text-green-400'; }
      else if (spot > strike) { moneyness = 'OTM (Out of The Money)'; moneynessColor = 'text-red-400'; }
      else { moneyness = 'ATM (At The Money)'; moneynessColor = 'text-yellow-400'; }
    }

    // Breakeven
    const breakeven = optionType === 'call' ? strike + prem : strike - prem;
    const breakevenPercent = (((breakeven - spot) / spot) * 100).toFixed(2);

    // Simple Theta estimation (daily decay)
    // Theta accelerates as expiry approaches
    const yearFraction = days / 365;
    const dailyDecay = (timeValue / Math.sqrt(days)).toFixed(2);
    const weeklyDecay = (dailyDecay * 5).toFixed(2);

    // Simple Delta approximation
    // ATM options have ~0.5 delta, ITM higher, OTM lower
    let delta;
    const moneynessFactor = (spot - strike) / spot;
    if (optionType === 'call') {
      delta = Math.min(0.99, Math.max(0.01, 0.5 + moneynessFactor * 2));
    } else {
      delta = Math.min(-0.01, Math.max(-0.99, -0.5 + moneynessFactor * 2));
    }

    // Implied Move for breakeven
    const impliedMove = Math.abs(breakeven - spot);
    const impliedMovePercent = ((impliedMove / spot) * 100).toFixed(2);

    // Max Loss and Profit
    const maxLoss = prem * lots;
    const maxProfit = optionType === 'call' ? 'Unlimited' : (strike * lots - maxLoss);

    // Probability estimations (simplified)
    const probITM = optionType === 'call' 
      ? (50 + (spot - strike) / spot * 100 / vol * 2).toFixed(0)
      : (50 + (strike - spot) / spot * 100 / vol * 2).toFixed(0);

    setResult({
      intrinsicValue,
      timeValue,
      timeValuePercent,
      moneyness,
      moneynessColor,
      breakeven,
      breakevenPercent,
      dailyDecay,
      weeklyDecay,
      delta: (delta * 100).toFixed(0),
      impliedMove,
      impliedMovePercent,
      maxLoss,
      maxProfit,
      probITM: Math.min(95, Math.max(5, parseFloat(probITM))),
      lotSize: lots,
      daysToExpiry: days
    });
  };

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500/20 to-yellow-500/20">
            <Zap className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Option Premium Calculator</h1>
            <p className="text-gray-400 text-sm">Analyze option premium breakdown and Greeks</p>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-orange-500/30 bg-orange-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-medium text-orange-400 mb-1">Understanding Options</p>
              <p><strong>Premium = Intrinsic Value + Time Value</strong></p>
              <p className="mt-1 text-gray-400">Intrinsic value is the real value if exercised now. Time value is the extra premium for time remaining and volatility.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Card */}
          <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-orange-400" />
              Option Details
            </h3>

            <div className="space-y-4">
              {/* Option Type */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Option Type</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setOptionType('call')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      optionType === 'call' 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Call (CE)
                  </button>
                  <button
                    onClick={() => setOptionType('put')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      optionType === 'put' 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <TrendingDown className="w-4 h-4" />
                    Put (PE)
                  </button>
                </div>
              </div>

              {/* Spot Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Spot/Index Price (₹)</label>
                <input
                  type="number"
                  value={spotPrice}
                  onChange={(e) => setSpotPrice(e.target.value)}
                  placeholder="Current price (e.g., 24500)"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* Strike Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Strike Price (₹)</label>
                <input
                  type="number"
                  value={strikePrice}
                  onChange={(e) => setStrikePrice(e.target.value)}
                  placeholder="Strike price (e.g., 24500)"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* Premium */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Premium (₹)</label>
                <input
                  type="number"
                  value={premium}
                  onChange={(e) => setPremium(e.target.value)}
                  placeholder="Option premium (e.g., 250)"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* Days to Expiry */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Days to Expiry</label>
                <div className="flex gap-2 mb-2">
                  {['1', '3', '7', '14', '30'].map(d => (
                    <button
                      key={d}
                      onClick={() => setDaysToExpiry(d)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                        daysToExpiry === d 
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50' 
                          : 'bg-white/5 text-gray-400 border border-white/10'
                      }`}
                    >
                      {d}D
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={daysToExpiry}
                  onChange={(e) => setDaysToExpiry(e.target.value)}
                  placeholder="Days remaining"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* Lot Size */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Lot Size</label>
                  <select
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="65">NIFTY (65)</option>
                    <option value="30">BANKNIFTY (30)</option>
                    <option value="60">FINNIFTY (60)</option>
                    <option value="120">MIDCPNIFTY (120)</option>
                    <option value="10">SENSEX (10)</option>
                    <option value="50">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">IV (%)</label>
                  <input
                    type="number"
                    value={volatility}
                    onChange={(e) => setVolatility(e.target.value)}
                    placeholder="20"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              {/* Calculate Button */}
              <button
                onClick={calculateOption}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-105 bg-gradient-to-r from-orange-500 to-yellow-500 mt-4"
              >
                <Calculator className="w-5 h-5" />
                Analyze Option
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Premium Breakdown */}
                <div className="p-6 rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-yellow-500/10">
                  <h3 className="text-lg font-bold mb-4 text-orange-400">Premium Breakdown</h3>
                  
                  <div className="mb-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${result.moneynessColor} bg-white/10`}>
                      {result.moneyness}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Intrinsic Value</p>
                      <p className="text-xl font-bold">₹{result.intrinsicValue.toFixed(2)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Time Value</p>
                      <p className="text-xl font-bold">₹{result.timeValue.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">{result.timeValuePercent}% of premium</p>
                    </div>
                  </div>

                  {/* Visual breakdown */}
                  <div className="mt-4">
                    <div className="h-4 rounded-full overflow-hidden flex">
                      <div 
                        className="h-full bg-green-500" 
                        style={{ width: `${(result.intrinsicValue / (result.intrinsicValue + result.timeValue)) * 100 || 0}%` }}
                      />
                      <div 
                        className="h-full bg-orange-500" 
                        style={{ width: `${(result.timeValue / (result.intrinsicValue + result.timeValue)) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs mt-1">
                      <span className="text-green-400">Intrinsic</span>
                      <span className="text-orange-400">Time Value</span>
                    </div>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-400" />
                    Key Metrics
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Breakeven Price</span>
                      <div className="text-right">
                        <span className="font-bold text-blue-400">₹{result.breakeven.toFixed(2)}</span>
                        <span className="text-xs text-gray-500 ml-2">({result.breakevenPercent}% move)</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Spot Needs to Move</span>
                      <span className="font-bold">{result.impliedMovePercent}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Delta (approx)</span>
                      <span className="font-bold">{result.delta}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Prob. of Profit (est.)</span>
                      <span className={`font-bold ${result.probITM > 50 ? 'text-green-400' : 'text-red-400'}`}>
                        ~{result.probITM}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Theta Decay */}
                <div className="p-6 rounded-2xl border border-red-500/30 bg-red-500/5">
                  <h3 className="text-lg font-bold mb-4 text-red-400">⏱️ Time Decay (Theta)</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Daily Decay</p>
                      <p className="text-xl font-bold text-red-400">-₹{result.dailyDecay}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Weekly Decay</p>
                      <p className="text-xl font-bold text-red-400">-₹{result.weeklyDecay}</p>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-500 mt-3">
                    ⚠️ Time decay accelerates as expiry approaches. With {result.daysToExpiry} days left, theta is eating your premium faster.
                  </p>
                </div>

                {/* Max Risk/Reward */}
                <div className="p-4 rounded-xl border border-white/10 bg-white/5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Max Loss (Buyer)</p>
                      <p className="font-bold text-red-400">₹{result.maxLoss.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-gray-500">{result.lotSize} × Premium</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Max Profit (Buyer)</p>
                      <p className="font-bold text-green-400">{result.maxProfit === 'Unlimited' ? '∞ Unlimited' : `₹${result.maxProfit.toLocaleString('en-IN')}`}</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 rounded-2xl border border-white/10 bg-white/5 h-full flex flex-col items-center justify-center text-center min-h-[400px]">
                <Zap className="w-16 h-16 text-gray-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-400">Enter Option Details</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                  Fill in spot price, strike, premium and expiry to analyze the option premium breakdown.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
