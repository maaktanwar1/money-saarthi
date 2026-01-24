import { useState } from 'react';
import { Scale, TrendingUp, TrendingDown, Target, AlertTriangle, Info, BarChart } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

export default function RiskRewardCalculator() {
  const [tradeType, setTradeType] = useState('long');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [target1, setTarget1] = useState('');
  const [target2, setTarget2] = useState('');
  const [target3, setTarget3] = useState('');
  const [winRate, setWinRate] = useState('50');
  const [result, setResult] = useState(null);

  const calculateRR = () => {
    const entry = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const t1 = parseFloat(target1);
    const t2 = parseFloat(target2);
    const t3 = parseFloat(target3);
    const wr = parseFloat(winRate);

    if (!entry || !sl || !t1) return;

    const risk = Math.abs(entry - sl);
    const riskPercent = ((risk / entry) * 100).toFixed(2);

    const targets = [
      { price: t1, reward: Math.abs(t1 - entry), rr: (Math.abs(t1 - entry) / risk).toFixed(2), rewardPercent: ((Math.abs(t1 - entry) / entry) * 100).toFixed(2) },
    ];
    
    if (t2) {
      targets.push({ price: t2, reward: Math.abs(t2 - entry), rr: (Math.abs(t2 - entry) / risk).toFixed(2), rewardPercent: ((Math.abs(t2 - entry) / entry) * 100).toFixed(2) });
    }
    if (t3) {
      targets.push({ price: t3, reward: Math.abs(t3 - entry), rr: (Math.abs(t3 - entry) / risk).toFixed(2), rewardPercent: ((Math.abs(t3 - entry) / entry) * 100).toFixed(2) });
    }

    // Calculate expectancy for each target
    // Expectancy = (Win Rate × Average Win) - (Loss Rate × Average Loss)
    const targets_with_expectancy = targets.map(t => {
      const expectedValue = ((wr / 100) * parseFloat(t.rr)) - ((1 - wr / 100) * 1);
      return {
        ...t,
        expectancy: expectedValue.toFixed(2),
        requiredWinRate: ((1 / (1 + parseFloat(t.rr))) * 100).toFixed(1)
      };
    });

    // Calculate average R:R
    const avgRR = (targets_with_expectancy.reduce((sum, t) => sum + parseFloat(t.rr), 0) / targets_with_expectancy.length).toFixed(2);

    // Kelly Criterion: f* = (bp - q) / b where b = R:R ratio, p = win rate, q = 1 - p
    const kellyFraction = ((parseFloat(avgRR) * (wr/100) - (1 - wr/100)) / parseFloat(avgRR) * 100).toFixed(1);

    setResult({
      entry,
      stopLoss: sl,
      risk,
      riskPercent,
      targets: targets_with_expectancy,
      avgRR,
      kellyFraction: Math.max(0, Math.min(parseFloat(kellyFraction), 25)),
      winRate: wr
    });
  };

  const getRRQuality = (rr) => {
    const ratio = parseFloat(rr);
    if (ratio >= 3) return { label: 'Excellent', color: 'text-green-400', bg: 'bg-green-500/20' };
    if (ratio >= 2) return { label: 'Good', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    if (ratio >= 1.5) return { label: 'Fair', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    if (ratio >= 1) return { label: 'Risky', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    return { label: 'Avoid', color: 'text-red-400', bg: 'bg-red-500/20' };
  };

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
            <Scale className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Risk-Reward Calculator</h1>
            <p className="text-gray-400 text-sm">Analyze trade quality before entry</p>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-blue-500/30 bg-blue-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-medium text-blue-400 mb-1">Why Risk:Reward Matters</p>
              <p>A 1:2 R:R means you only need 33% win rate to be profitable. Higher R:R = lower win rate needed.</p>
              <p className="mt-1 text-gray-400">Formula: R:R = (Target - Entry) / (Entry - Stop Loss)</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Card */}
          <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
              <BarChart className="w-5 h-5 text-blue-400" />
              Trade Setup
            </h3>

            <div className="space-y-4">
              {/* Trade Type */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Trade Direction</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTradeType('long')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      tradeType === 'long' 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Long
                  </button>
                  <button
                    onClick={() => setTradeType('short')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      tradeType === 'short' 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <TrendingDown className="w-4 h-4" />
                    Short
                  </button>
                </div>
              </div>

              {/* Entry Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Entry Price (₹)</label>
                <input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  placeholder="Enter entry price"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Stop Loss */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Stop Loss (₹)</label>
                <input
                  type="number"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="Enter stop loss"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              {/* Targets */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-400">Target Prices (₹)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={target1}
                    onChange={(e) => setTarget1(e.target.value)}
                    placeholder="Target 1 *"
                    className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                  <input
                    type="number"
                    value={target2}
                    onChange={(e) => setTarget2(e.target.value)}
                    placeholder="Target 2"
                    className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                  <input
                    type="number"
                    value={target3}
                    onChange={(e) => setTarget3(e.target.value)}
                    placeholder="Target 3"
                    className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  />
                </div>
              </div>

              {/* Win Rate */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Your Win Rate (%)</label>
                <div className="flex gap-2 mb-2">
                  {['40', '50', '60', '70'].map(r => (
                    <button
                      key={r}
                      onClick={() => setWinRate(r)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        winRate === r 
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' 
                          : 'bg-white/5 text-gray-400 border border-white/10'
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={winRate}
                  onChange={(e) => setWinRate(e.target.value)}
                  placeholder="50"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Calculate Button */}
              <button
                onClick={calculateRR}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-105 bg-gradient-to-r from-blue-500 to-cyan-500 mt-4"
              >
                <Scale className="w-5 h-5" />
                Analyze Trade
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Risk Summary */}
                <div className="p-6 rounded-2xl border border-red-500/30 bg-red-500/5">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                    Risk Analysis
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Entry Price</p>
                      <p className="text-xl font-bold">₹{result.entry}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Stop Loss</p>
                      <p className="text-xl font-bold text-red-400">₹{result.stopLoss}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Risk Per Share</p>
                      <p className="text-xl font-bold">₹{result.risk.toFixed(2)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Risk %</p>
                      <p className="text-xl font-bold text-red-400">{result.riskPercent}%</p>
                    </div>
                  </div>
                </div>

                {/* Targets Analysis */}
                <div className="p-6 rounded-2xl border border-green-500/30 bg-green-500/5">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-green-400">
                    <Target className="w-5 h-5" />
                    Target Analysis
                  </h3>
                  
                  <div className="space-y-4">
                    {result.targets.map((target, idx) => {
                      const quality = getRRQuality(target.rr);
                      return (
                        <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-medium">Target {idx + 1}</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${quality.bg} ${quality.color}`}>
                              {quality.label}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-400">Price</p>
                              <p className="font-bold text-green-400">₹{target.price}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">R:R Ratio</p>
                              <p className="font-bold">1:{target.rr}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Reward %</p>
                              <p className="font-bold text-green-400">+{target.rewardPercent}%</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Required Win Rate</p>
                              <p className={`font-bold ${parseFloat(result.winRate) >= parseFloat(target.requiredWinRate) ? 'text-green-400' : 'text-red-400'}`}>
                                {target.requiredWinRate}%
                              </p>
                            </div>
                          </div>

                          {/* Visual R:R Bar */}
                          <div className="mt-3">
                            <div className="h-2 rounded-full bg-white/10 overflow-hidden flex">
                              <div 
                                className="h-full bg-red-500" 
                                style={{ width: `${100 / (1 + parseFloat(target.rr))}%` }}
                              />
                              <div 
                                className="h-full bg-green-500" 
                                style={{ width: `${100 - (100 / (1 + parseFloat(target.rr)))}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-xs mt-1">
                              <span className="text-red-400">Risk</span>
                              <span className="text-green-400">Reward</span>
                            </div>
                          </div>

                          {/* Expectancy */}
                          <div className="mt-3 pt-3 border-t border-white/10">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-400">Expected Value (with {result.winRate}% win rate)</span>
                              <span className={`font-bold ${parseFloat(target.expectancy) > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {parseFloat(target.expectancy) > 0 ? '+' : ''}{target.expectancy}R
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Kelly Criterion */}
                <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Kelly Criterion (Optimal Position Size)</p>
                      <p className="text-xs text-gray-500">Based on {result.winRate}% win rate & avg R:R of 1:{result.avgRR}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-400">{result.kellyFraction}%</p>
                      <p className="text-xs text-gray-500">of capital</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 rounded-2xl border border-white/10 bg-white/5 h-full flex flex-col items-center justify-center text-center min-h-[400px]">
                <Scale className="w-16 h-16 text-gray-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-400">Analyze Your Trade Setup</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                  Enter entry, stop loss, and target prices to calculate Risk:Reward ratio and trade quality.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Educational Section */}
        <div className="mt-8 p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <h3 className="text-lg font-bold mb-4">R:R Ratio Guidelines</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
              <h4 className="font-medium text-red-400 mb-1">1:0.5 - 1:1</h4>
              <p className="text-sm text-gray-400">Poor. Avoid unless win rate {">"} 67%</p>
            </div>
            <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
              <h4 className="font-medium text-yellow-400 mb-1">1:1.5</h4>
              <p className="text-sm text-gray-400">Fair. Need {">"} 40% win rate</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
              <h4 className="font-medium text-blue-400 mb-1">1:2</h4>
              <p className="text-sm text-gray-400">Good. Need {">"} 33% win rate</p>
            </div>
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
              <h4 className="font-medium text-green-400 mb-1">1:3+</h4>
              <p className="text-sm text-gray-400">Excellent. Need {">"} 25% win rate</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
