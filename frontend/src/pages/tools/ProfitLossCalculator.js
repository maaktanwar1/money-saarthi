import { useState } from 'react';
import { Calculator, TrendingUp, TrendingDown, Info, IndianRupee, Percent, BarChart2 } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

export default function ProfitLossCalculator() {
  const [tradeType, setTradeType] = useState('equity');
  const [direction, setDirection] = useState('long');
  const [buyPrice, setBuyPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [lotSize, setLotSize] = useState('1');
  const [result, setResult] = useState(null);

  // Charges (as per NSE/BSE for F&O)
  const charges = {
    equity: {
      brokerage: 0.03, // 0.03% or ₹20 max (discount broker)
      stt: {
        delivery: { buy: 0.1, sell: 0.1 },
        intraday: { buy: 0, sell: 0.025 }
      },
      transactionCharge: 0.00345, // NSE: 0.00345%
      gst: 18, // 18% on brokerage + transaction charges
      sebi: 0.0001, // ₹10 per crore
      stampDuty: 0.015 // 0.015% on buy side
    },
    fno: {
      brokerage: 20, // Flat ₹20 per order
      sttFutures: 0.0125, // 0.0125% on sell
      sttOptions: 0.0625, // 0.0625% on sell (premium)
      transactionCharge: 0.05, // 0.05% for options, 0.002% for futures
      gst: 18,
      sebi: 0.0001,
      stampDuty: 0.003
    }
  };

  const calculatePL = () => {
    const buy = parseFloat(buyPrice);
    const sell = parseFloat(sellPrice);
    const qty = parseInt(quantity) * parseInt(lotSize || 1);

    if (!buy || !sell || !qty) return;

    const turnover = (buy * qty) + (sell * qty);
    const grossPL = direction === 'long' 
      ? (sell - buy) * qty 
      : (buy - sell) * qty;

    let totalCharges = 0;
    let chargeBreakdown = {};

    if (tradeType === 'equity') {
      // Brokerage (max ₹20 per order for discount brokers)
      const buyBrokerage = Math.min((buy * qty * charges.equity.brokerage) / 100, 20);
      const sellBrokerage = Math.min((sell * qty * charges.equity.brokerage) / 100, 20);
      chargeBreakdown.brokerage = buyBrokerage + sellBrokerage;

      // STT (delivery: 0.1% both sides, intraday: 0.025% sell only)
      const sttBuy = (buy * qty * charges.equity.stt.delivery.buy) / 100;
      const sttSell = (sell * qty * charges.equity.stt.delivery.sell) / 100;
      chargeBreakdown.stt = sttBuy + sttSell;

      // Transaction charges
      chargeBreakdown.transactionCharge = (turnover * charges.equity.transactionCharge) / 100;

      // GST (18% on brokerage + transaction charges)
      chargeBreakdown.gst = ((chargeBreakdown.brokerage + chargeBreakdown.transactionCharge) * charges.equity.gst) / 100;

      // SEBI charges
      chargeBreakdown.sebi = (turnover * charges.equity.sebi) / 100;

      // Stamp Duty (on buy side)
      chargeBreakdown.stampDuty = (buy * qty * charges.equity.stampDuty) / 100;

    } else {
      // F&O Charges
      chargeBreakdown.brokerage = charges.fno.brokerage * 2; // Buy + Sell

      // STT (only on sell side for futures: 0.0125%)
      chargeBreakdown.stt = (sell * qty * charges.fno.sttFutures) / 100;

      // Transaction charges
      chargeBreakdown.transactionCharge = (turnover * charges.fno.transactionCharge) / 100;

      // GST
      chargeBreakdown.gst = ((chargeBreakdown.brokerage + chargeBreakdown.transactionCharge) * charges.fno.gst) / 100;

      // SEBI
      chargeBreakdown.sebi = (turnover * charges.fno.sebi) / 100;

      // Stamp Duty
      chargeBreakdown.stampDuty = (buy * qty * charges.fno.stampDuty) / 100;
    }

    totalCharges = Object.values(chargeBreakdown).reduce((a, b) => a + b, 0);

    const netPL = grossPL - totalCharges;
    const returnPercent = ((netPL / (buy * qty)) * 100).toFixed(2);
    const breakevenSell = direction === 'long'
      ? buy + (totalCharges / qty)
      : buy - (totalCharges / qty);

    setResult({
      grossPL,
      totalCharges,
      netPL,
      returnPercent,
      chargeBreakdown,
      turnover,
      quantity: qty,
      breakevenSell: breakevenSell.toFixed(2)
    });
  };

  const ResultCard = ({ title, value, subtitle, icon: Icon, color }) => (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-sm text-gray-400">{title}</span>
      </div>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-500/20 to-emerald-500/20">
            <BarChart2 className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Profit & Loss Calculator</h1>
            <p className="text-gray-400 text-sm">Calculate net P&L after all charges and taxes</p>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-xl mb-6 border border-emerald-500/30 bg-emerald-500/10">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-medium text-emerald-400 mb-1">Includes All Regulatory Charges</p>
              <p>This calculator includes Brokerage, STT, Transaction Charges, GST, SEBI Fees, and Stamp Duty as per current rates.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Card */}
          <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              Trade Details
            </h3>

            <div className="space-y-4">
              {/* Trade Type */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Segment</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTradeType('equity')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      tradeType === 'equity' 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    Equity
                  </button>
                  <button
                    onClick={() => setTradeType('fno')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      tradeType === 'fno' 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    F&O (Futures)
                  </button>
                </div>
              </div>

              {/* Direction */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">Trade Direction</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setDirection('long')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      direction === 'long' 
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Long (Buy first)
                  </button>
                  <button
                    onClick={() => setDirection('short')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      direction === 'short' 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                        : 'bg-white/5 text-gray-400 border border-white/10'
                    }`}
                  >
                    <TrendingDown className="w-4 h-4" />
                    Short (Sell first)
                  </button>
                </div>
              </div>

              {/* Buy Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">
                  {direction === 'long' ? 'Buy Price (Entry)' : 'Sell Price (Entry)'} (₹)
                </label>
                <input
                  type="number"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  placeholder="Enter entry price"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Sell Price */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-400">
                  {direction === 'long' ? 'Sell Price (Exit)' : 'Buy Price (Exit)'} (₹)
                </label>
                <input
                  type="number"
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value)}
                  placeholder="Enter exit price"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Quantity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">
                    {tradeType === 'fno' ? 'No. of Lots' : 'Quantity'}
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder={tradeType === 'fno' ? '1' : '100'}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                {tradeType === 'fno' && (
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-400">Lot Size</label>
                    <input
                      type="number"
                      value={lotSize}
                      onChange={(e) => setLotSize(e.target.value)}
                      placeholder="50"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                )}
              </div>

              {/* Calculate Button */}
              <button
                onClick={calculatePL}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all hover:scale-105 bg-gradient-to-r from-emerald-500 to-green-500 mt-4"
              >
                <Calculator className="w-5 h-5" />
                Calculate P&L
              </button>
            </div>
          </div>

          {/* Results Card */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Net P&L Card */}
                <div className={`p-6 rounded-2xl border ${result.netPL >= 0 ? 'border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/10' : 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-orange-500/10'}`}>
                  <h3 className={`text-lg font-bold mb-4 ${result.netPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {result.netPL >= 0 ? '📈 Profit' : '📉 Loss'}
                  </h3>
                  
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-400 mb-1">Net Profit/Loss</p>
                    <p className={`text-5xl font-bold ${result.netPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {result.netPL >= 0 ? '+' : ''}₹{result.netPL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </p>
                    <p className={`text-lg mt-2 ${result.netPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {result.returnPercent > 0 ? '+' : ''}{result.returnPercent}% return
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <ResultCard 
                      title="Gross P&L" 
                      value={`₹${result.grossPL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}
                      icon={TrendingUp}
                      color={result.grossPL >= 0 ? 'text-green-400' : 'text-red-400'}
                    />
                    <ResultCard 
                      title="Total Charges" 
                      value={`-₹${result.totalCharges.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}
                      icon={IndianRupee}
                      color="text-yellow-400"
                    />
                  </div>
                </div>

                {/* Breakeven */}
                <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Info className="w-4 h-4 text-blue-400" />
                      <span className="text-sm text-gray-300">Breakeven Price</span>
                    </div>
                    <span className="font-bold text-blue-400">₹{result.breakevenSell}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Minimum sell price to cover all charges</p>
                </div>

                {/* Charges Breakdown */}
                <div className="p-6 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Percent className="w-5 h-5 text-yellow-400" />
                    Charges Breakdown
                  </h3>
                  
                  <div className="space-y-2">
                    {Object.entries(result.chargeBreakdown).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                        <span className="text-sm text-gray-400 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span className="text-sm font-medium">₹{value.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center py-2 pt-3 border-t border-white/20">
                      <span className="font-medium">Total Charges</span>
                      <span className="font-bold text-yellow-400">₹{result.totalCharges.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Trade Summary */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400">
                    <strong className="text-white">Trade Summary:</strong> {result.quantity} shares with turnover of ₹{result.turnover.toLocaleString('en-IN')}
                  </p>
                </div>
              </>
            ) : (
              <div className="p-6 rounded-2xl border border-white/10 bg-white/5 h-full flex flex-col items-center justify-center text-center min-h-[400px]">
                <BarChart2 className="w-16 h-16 text-gray-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-400">Enter Trade Details</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                  Enter your buy/sell prices and quantity to calculate actual profit/loss after all charges.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
