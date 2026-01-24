import { useState } from 'react';
import { Calculator, Target, AlertTriangle, TrendingUp, Info, RefreshCw } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

export default function PositionSizeCalculator() {
  const [capital, setCapital] = useState('100000');
  const [riskPercent, setRiskPercent] = useState('2');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [tradeType, setTradeType] = useState('long');
  const [result, setResult] = useState(null);

  const calculatePosition = () => {
    const cap = parseFloat(capital);
    const risk = parseFloat(riskPercent);
    const entry = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const target = parseFloat(targetPrice);

    if (!cap || !risk || !entry || !sl) {
      return;
    }

    // Calculate risk per share
    const riskPerShare = Math.abs(entry - sl);
    
    // Calculate max risk amount
    const maxRiskAmount = (cap * risk) / 100;
    
    // Calculate position size (quantity)
    const quantity = Math.floor(maxRiskAmount / riskPerShare);
    
    // Calculate total investment
    const totalInvestment = quantity * entry;
    
    // Calculate potential loss
    const potentialLoss = quantity * riskPerShare;
    
    // Calculate risk:reward ratio if target provided
    let riskRewardRatio = null;
    let potentialProfit = null;
    let targetPercentage = null;
    
    if (target) {
      const rewardPerShare = Math.abs(target - entry);
      riskRewardRatio = (rewardPerShare / riskPerShare).toFixed(2);
      potentialProfit = quantity * rewardPerShare;
      targetPercentage = ((rewardPerShare / entry) * 100).toFixed(2);
    }
    
    // Calculate stop loss percentage
    const slPercentage = ((riskPerShare / entry) * 100).toFixed(2);
    
    // Calculate leverage if applicable
    const leverageNeeded = (totalInvestment / cap).toFixed(2);

    setResult({
      quantity,
      totalInvestment,
      maxRiskAmount,
      potentialLoss,
      riskPerShare,
      slPercentage,
      riskRewardRatio,
      potentialProfit,
      targetPercentage,
      leverageNeeded,
      capitalUsed: ((totalInvestment / cap) * 100).toFixed(1)
    });
  };

  const clearForm = () => {
    setCapital('100000');
    setRiskPercent('2');
    setEntryPrice('');
    setStopLoss('');
    setTargetPrice('');
    setResult(null);
  };

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-pink-500/20">
            <Target className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Position Size Calculator</h1>
            <p className="text-gray-400 text-sm">Calculate optimal position size based on risk management</p>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-blue-500/30 bg-blue-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-medium text-blue-400 mb-1">How Position Sizing Works</p>
              <p>Position Size = (Capital × Risk %) ÷ (Entry Price - Stop Loss)</p>
              <p className="mt-1 text-gray-400">Never risk more than 1-2% of your capital on a single trade. This calculator helps you determine the exact quantity to buy while limiting your maximum loss.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Calculator Card */}
          <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-purple-400" />
              Input Parameters
            </h3>
            
            <div className="space-y-4">
              {/* Trade Type */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Trade Type</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTradeType('long')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      tradeType === 'long' 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    Long (Buy)
                  </button>
                  <button
                    onClick={() => setTradeType('short')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      tradeType === 'short' 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    Short (Sell)
                  </button>
                </div>
              </div>

              {/* Capital */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Trading Capital (₹)</label>
                <input
                  type="number"
                  value={capital}
                  onChange={(e) => setCapital(e.target.value)}
                  placeholder="100000"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Risk Percent */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Risk Per Trade (%)</label>
                <div className="flex gap-2">
                  {['1', '2', '3', '5'].map(r => (
                    <button
                      key={r}
                      onClick={() => setRiskPercent(r)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        riskPercent === r 
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50' 
                          : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(e.target.value)}
                  placeholder="2"
                  className="w-full mt-2 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Entry Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Entry Price (₹)</label>
                <input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  placeholder="Enter stock entry price"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Stop Loss */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Stop Loss (₹)</label>
                <input
                  type="number"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="Enter stop loss price"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Target Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Target Price (₹) - Optional</label>
                <input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="Enter target price"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={calculatePosition}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-105 bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  <Calculator className="w-5 h-5" />
                  Calculate
                </button>
                <button
                  onClick={clearForm}
                  className="px-6 py-3 rounded-xl font-bold transition-all hover:bg-white/20 bg-white/10"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Main Result */}
                <div className="p-6 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                  <h3 className="text-lg font-bold mb-4 text-purple-400">Position Size Result</h3>
                  
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-400 mb-1">Recommended Quantity</p>
                    <p className="text-5xl font-bold text-white">{result.quantity}</p>
                    <p className="text-sm text-gray-400 mt-2">shares to buy</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Total Investment</p>
                      <p className="text-lg font-bold">₹{result.totalInvestment.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Capital Used</p>
                      <p className="text-lg font-bold">{result.capitalUsed}%</p>
                    </div>
                  </div>
                </div>

                {/* Risk Analysis */}
                <div className="p-6 rounded-2xl border border-red-500/30 bg-red-500/5">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                    Risk Analysis
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Maximum Risk Amount</span>
                      <span className="font-bold text-red-400">₹{result.maxRiskAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Risk Per Share</span>
                      <span className="font-bold">₹{result.riskPerShare.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Stop Loss %</span>
                      <span className="font-bold text-red-400">{result.slPercentage}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                      <span className="text-gray-400">Potential Loss if SL Hit</span>
                      <span className="font-bold text-red-400">₹{result.potentialLoss.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* Reward Analysis (if target provided) */}
                {result.riskRewardRatio && (
                  <div className="p-6 rounded-2xl border border-green-500/30 bg-green-500/5">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-green-400">
                      <TrendingUp className="w-5 h-5" />
                      Reward Analysis
                    </h3>
                    
                    <div className="text-center py-4">
                      <p className="text-sm text-gray-400 mb-1">Risk : Reward Ratio</p>
                      <p className="text-4xl font-bold text-white">1 : {result.riskRewardRatio}</p>
                      <p className={`text-sm mt-2 ${parseFloat(result.riskRewardRatio) >= 2 ? 'text-green-400' : parseFloat(result.riskRewardRatio) >= 1 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {parseFloat(result.riskRewardRatio) >= 2 ? '✓ Good R:R ratio' : parseFloat(result.riskRewardRatio) >= 1 ? '⚠ Fair R:R ratio' : '✗ Poor R:R ratio'}
                      </p>
                    </div>

                    <div className="space-y-3 mt-4">
                      <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                        <span className="text-gray-400">Target %</span>
                        <span className="font-bold text-green-400">+{result.targetPercentage}%</span>
                      </div>
                      <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                        <span className="text-gray-400">Potential Profit</span>
                        <span className="font-bold text-green-400">₹{result.potentialProfit.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-6 rounded-2xl border border-white/10 bg-white/5 h-full flex flex-col items-center justify-center text-center">
                <Target className="w-16 h-16 text-gray-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-400">Enter Your Trade Parameters</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                  Fill in your capital, risk percentage, entry price and stop loss to calculate optimal position size.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Educational Section */}
        <div className="mt-8 p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          <h3 className="text-lg font-bold mb-4">Position Sizing Rules</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white/5">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center mb-3">
                <span className="text-yellow-400 font-bold">1%</span>
              </div>
              <h4 className="font-medium mb-1">Conservative</h4>
              <p className="text-sm text-gray-400">For beginners and capital preservation. Risk only 1% per trade.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center mb-3">
                <span className="text-blue-400 font-bold">2%</span>
              </div>
              <h4 className="font-medium mb-1">Standard</h4>
              <p className="text-sm text-gray-400">Balanced approach. 2% risk allows 50 consecutive losses before ruin.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center mb-3">
                <span className="text-red-400 font-bold">3-5%</span>
              </div>
              <h4 className="font-medium mb-1">Aggressive</h4>
              <p className="text-sm text-gray-400">For experienced traders with high win-rate strategies only.</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
