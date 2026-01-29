/**
 * RiskCalc - Unified Risk & Position Calculator
 * Merged: PositionSizeCalculator + RiskRewardCalculator + ProfitLossCalculator
 * 
 * Features:
 * - Position sizing based on risk tolerance
 * - Risk:Reward ratio analysis
 * - P&L calculator with all charges (STT, GST, SEBI)
 * - Kelly criterion for optimal bet sizing
 */

import React, { useState, useMemo } from 'react';
import { 
  Calculator, Target, Shield, TrendingUp, TrendingDown, 
  DollarSign, AlertTriangle, Percent, BarChart2, Info,
  ArrowRight, CheckCircle, XCircle
} from 'lucide-react';
import PageLayout from '../../components/PageLayout';

// Tab modes
const CALC_MODES = [
  { id: 'position', label: 'Position Sizer', icon: Target, description: 'Calculate optimal position size' },
  { id: 'risk', label: 'Risk:Reward', icon: Shield, description: 'Analyze trade quality' },
  { id: 'pnl', label: 'P&L Calculator', icon: DollarSign, description: 'Calculate net profit with charges' },
];

// Result card component
const ResultCard = ({ label, value, subtext, color = 'text-white', icon: Icon }) => (
  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
    <div className="flex items-center gap-2 mb-2">
      {Icon && <Icon className={`w-4 h-4 ${color}`} />}
      <span className="text-xs text-gray-400">{label}</span>
    </div>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
    {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
  </div>
);

// Input field component
const InputField = ({ label, value, onChange, placeholder, prefix, suffix, type = 'number' }) => (
  <div>
    <label className="text-sm text-gray-400 mb-1 block">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{prefix}</span>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:border-blue-500/50 outline-none ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-8' : ''}`}
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{suffix}</span>}
    </div>
  </div>
);

// Position Size Calculator
const PositionSizeCalc = () => {
  const [capital, setCapital] = useState('100000');
  const [riskPercent, setRiskPercent] = useState('2');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  
  const result = useMemo(() => {
    const cap = parseFloat(capital) || 0;
    const risk = parseFloat(riskPercent) || 0;
    const entry = parseFloat(entryPrice) || 0;
    const sl = parseFloat(stopLoss) || 0;
    
    if (!cap || !risk || !entry || !sl) return null;
    
    const riskAmount = (cap * risk) / 100;
    const riskPerShare = Math.abs(entry - sl);
    const quantity = Math.floor(riskAmount / riskPerShare);
    const positionValue = quantity * entry;
    const maxLoss = quantity * riskPerShare;
    
    return {
      riskAmount: riskAmount.toFixed(0),
      quantity,
      positionValue: positionValue.toFixed(0),
      maxLoss: maxLoss.toFixed(0),
      riskPerShare: riskPerShare.toFixed(2),
      capitalUsed: ((positionValue / cap) * 100).toFixed(1)
    };
  }, [capital, riskPercent, entryPrice, stopLoss]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <InputField label="Total Capital" value={capital} onChange={setCapital} prefix="₹" placeholder="100000" />
        <InputField label="Risk per Trade" value={riskPercent} onChange={setRiskPercent} suffix="%" placeholder="2" />
        <InputField label="Entry Price" value={entryPrice} onChange={setEntryPrice} prefix="₹" placeholder="500" />
        <InputField label="Stop Loss" value={stopLoss} onChange={setStopLoss} prefix="₹" placeholder="490" />
      </div>
      
      {result && (
        <div className="space-y-4">
          <div className="p-6 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30">
            <p className="text-gray-400 text-sm mb-2">Recommended Position Size</p>
            <p className="text-4xl font-bold text-blue-400">{result.quantity} shares</p>
            <p className="text-gray-400 text-sm mt-2">Position Value: ₹{parseInt(result.positionValue).toLocaleString()}</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <ResultCard label="Risk Amount" value={`₹${parseInt(result.riskAmount).toLocaleString()}`} icon={AlertTriangle} color="text-red-400" />
            <ResultCard label="Risk/Share" value={`₹${result.riskPerShare}`} icon={Target} />
            <ResultCard label="Max Loss" value={`₹${parseInt(result.maxLoss).toLocaleString()}`} icon={TrendingDown} color="text-red-400" />
            <ResultCard label="Capital Used" value={`${result.capitalUsed}%`} icon={Percent} color="text-yellow-400" />
          </div>
        </div>
      )}
    </div>
  );
};

// Risk Reward Calculator
const RiskRewardCalc = () => {
  const [entryPrice, setEntryPrice] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [winRate, setWinRate] = useState('60');
  
  const result = useMemo(() => {
    const entry = parseFloat(entryPrice) || 0;
    const target = parseFloat(targetPrice) || 0;
    const sl = parseFloat(stopLoss) || 0;
    const wr = parseFloat(winRate) || 0;
    
    if (!entry || !target || !sl) return null;
    
    const isLong = target > entry;
    const reward = Math.abs(target - entry);
    const risk = Math.abs(entry - sl);
    const rrRatio = reward / risk;
    
    // Break-even win rate for this R:R
    const breakEvenWR = (1 / (1 + rrRatio)) * 100;
    
    // Expected value per trade
    const avgWin = reward;
    const avgLoss = risk;
    const ev = (wr / 100) * avgWin - ((100 - wr) / 100) * avgLoss;
    
    // Kelly Criterion
    const kelly = (wr / 100) - ((100 - wr) / 100) / rrRatio;
    const kellyPercent = Math.max(0, kelly * 100);
    
    // Trade quality score
    let quality = 'Poor';
    let qualityColor = 'text-red-400';
    if (rrRatio >= 2 && wr >= breakEvenWR + 10) {
      quality = 'Excellent';
      qualityColor = 'text-green-400';
    } else if (rrRatio >= 1.5 && wr >= breakEvenWR + 5) {
      quality = 'Good';
      qualityColor = 'text-blue-400';
    } else if (rrRatio >= 1 && wr >= breakEvenWR) {
      quality = 'Fair';
      qualityColor = 'text-yellow-400';
    }
    
    return {
      rrRatio: rrRatio.toFixed(2),
      reward: reward.toFixed(2),
      risk: risk.toFixed(2),
      breakEvenWR: breakEvenWR.toFixed(1),
      ev: ev.toFixed(2),
      kelly: kellyPercent.toFixed(1),
      quality,
      qualityColor,
      isLong,
      rewardPercent: ((reward / entry) * 100).toFixed(2),
      riskPercent: ((risk / entry) * 100).toFixed(2)
    };
  }, [entryPrice, targetPrice, stopLoss, winRate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <InputField label="Entry Price" value={entryPrice} onChange={setEntryPrice} prefix="₹" placeholder="500" />
        <InputField label="Target Price" value={targetPrice} onChange={setTargetPrice} prefix="₹" placeholder="525" />
        <InputField label="Stop Loss" value={stopLoss} onChange={setStopLoss} prefix="₹" placeholder="490" />
        <InputField label="Expected Win Rate" value={winRate} onChange={setWinRate} suffix="%" placeholder="60" />
      </div>
      
      {result && (
        <div className="space-y-4">
          {/* Main R:R Display */}
          <div className={`p-6 rounded-xl border ${result.rrRatio >= 2 ? 'bg-green-500/10 border-green-500/30' : result.rrRatio >= 1 ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Risk : Reward Ratio</p>
                <p className="text-4xl font-bold">1 : {result.rrRatio}</p>
              </div>
              <div className={`text-right ${result.qualityColor}`}>
                <p className="text-sm text-gray-400">Trade Quality</p>
                <p className="text-2xl font-bold">{result.quality}</p>
              </div>
            </div>
            
            {/* Visual bar */}
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 h-4 rounded-full bg-red-500/30 overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: '100%' }} />
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <div className="flex-1 h-4 rounded-full bg-green-500/30 overflow-hidden" style={{ width: `${Math.min(parseFloat(result.rrRatio) * 100, 200)}%` }}>
                <div className="h-full bg-green-500" style={{ width: '100%' }} />
              </div>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span className="text-red-400">Risk: ₹{result.risk} ({result.riskPercent}%)</span>
              <span className="text-green-400">Reward: ₹{result.reward} ({result.rewardPercent}%)</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <ResultCard label="Break-even WR" value={`${result.breakEvenWR}%`} subtext="Min win rate needed" icon={Target} />
            <ResultCard label="Expected Value" value={`₹${result.ev}`} subtext="Per trade" icon={TrendingUp} color={parseFloat(result.ev) > 0 ? 'text-green-400' : 'text-red-400'} />
            <ResultCard label="Kelly %" value={`${result.kelly}%`} subtext="Optimal position" icon={Percent} color="text-purple-400" />
            <ResultCard label="Direction" value={result.isLong ? 'LONG' : 'SHORT'} icon={result.isLong ? TrendingUp : TrendingDown} color={result.isLong ? 'text-green-400' : 'text-red-400'} />
          </div>
        </div>
      )}
    </div>
  );
};

// P&L Calculator
const PnLCalc = () => {
  const [buyPrice, setBuyPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [segment, setSegment] = useState('equity'); // equity, intraday, fno
  
  const result = useMemo(() => {
    const buy = parseFloat(buyPrice) || 0;
    const sell = parseFloat(sellPrice) || 0;
    const qty = parseFloat(quantity) || 0;
    
    if (!buy || !sell || !qty) return null;
    
    const turnover = (buy + sell) * qty;
    const grossPnL = (sell - buy) * qty;
    
    // Charges based on segment
    let stt, brokerage, exchangeTxn, gst, sebi, stampDuty;
    
    if (segment === 'equity') {
      stt = sell * qty * 0.001; // 0.1% on sell
      brokerage = Math.min(turnover * 0.0003, 40); // 0.03% or max ₹20 per side
      exchangeTxn = turnover * 0.0000345;
      stampDuty = buy * qty * 0.00015;
    } else if (segment === 'intraday') {
      stt = sell * qty * 0.00025; // 0.025% on sell
      brokerage = Math.min(turnover * 0.0003, 40);
      exchangeTxn = turnover * 0.0000345;
      stampDuty = buy * qty * 0.00003;
    } else { // F&O
      stt = sell * qty * 0.000625; // 0.0625% on sell
      brokerage = Math.min(40, turnover * 0.0003); // Flat or %
      exchangeTxn = turnover * 0.0000505;
      stampDuty = buy * qty * 0.00003;
    }
    
    sebi = turnover * 0.0000001;
    gst = (brokerage + exchangeTxn + sebi) * 0.18;
    
    const totalCharges = stt + brokerage + exchangeTxn + gst + sebi + stampDuty;
    const netPnL = grossPnL - totalCharges;
    const roi = (netPnL / (buy * qty)) * 100;
    
    return {
      grossPnL: grossPnL.toFixed(2),
      stt: stt.toFixed(2),
      brokerage: brokerage.toFixed(2),
      exchangeTxn: exchangeTxn.toFixed(2),
      gst: gst.toFixed(2),
      sebi: sebi.toFixed(2),
      stampDuty: stampDuty.toFixed(2),
      totalCharges: totalCharges.toFixed(2),
      netPnL: netPnL.toFixed(2),
      roi: roi.toFixed(2),
      turnover: turnover.toFixed(0),
      isProfitable: netPnL > 0
    };
  }, [buyPrice, sellPrice, quantity, segment]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <InputField label="Buy Price" value={buyPrice} onChange={setBuyPrice} prefix="₹" placeholder="500" />
        <InputField label="Sell Price" value={sellPrice} onChange={setSellPrice} prefix="₹" placeholder="520" />
        <InputField label="Quantity" value={quantity} onChange={setQuantity} placeholder="100" />
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Segment</label>
          <select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 focus:border-blue-500/50 outline-none"
          >
            <option value="equity">Equity Delivery</option>
            <option value="intraday">Equity Intraday</option>
            <option value="fno">F&O</option>
          </select>
        </div>
      </div>
      
      {result && (
        <div className="space-y-4">
          {/* Net P&L Display */}
          <div className={`p-6 rounded-xl border ${result.isProfitable ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Net Profit/Loss</p>
                <p className={`text-4xl font-bold ${result.isProfitable ? 'text-green-400' : 'text-red-400'}`}>
                  {result.isProfitable ? '+' : ''}₹{parseInt(result.netPnL).toLocaleString()}
                </p>
              </div>
              <div className={`p-4 rounded-xl ${result.isProfitable ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                {result.isProfitable ? <CheckCircle className="w-8 h-8 text-green-400" /> : <XCircle className="w-8 h-8 text-red-400" />}
              </div>
            </div>
            <p className="text-gray-400 text-sm mt-2">ROI: <span className={result.isProfitable ? 'text-green-400' : 'text-red-400'}>{result.roi}%</span></p>
          </div>
          
          {/* Charges Breakdown */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-blue-400" />
              Charges Breakdown
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Gross P&L:</span>
                <span className={parseFloat(result.grossPnL) > 0 ? 'text-green-400' : 'text-red-400'}>₹{result.grossPnL}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">STT:</span>
                <span className="text-red-400">-₹{result.stt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Brokerage:</span>
                <span className="text-red-400">-₹{result.brokerage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Exchange Txn:</span>
                <span className="text-red-400">-₹{result.exchangeTxn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">GST:</span>
                <span className="text-red-400">-₹{result.gst}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">SEBI Charges:</span>
                <span className="text-red-400">-₹{result.sebi}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Stamp Duty:</span>
                <span className="text-red-400">-₹{result.stampDuty}</span>
              </div>
              <div className="flex justify-between col-span-2 sm:col-span-1 pt-2 border-t border-white/10">
                <span className="font-bold">Total Charges:</span>
                <span className="text-red-400 font-bold">-₹{result.totalCharges}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function RiskCalc() {
  const [mode, setMode] = useState('position');

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500/20 to-orange-500/20">
            <Shield className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Risk Calculator</h1>
            <p className="text-gray-400 text-sm">Position Sizing, Risk:Reward & P&L Analysis</p>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {CALC_MODES.map(m => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`p-4 rounded-xl border transition-all ${
                mode === m.id 
                  ? 'border-amber-500/50 bg-amber-500/20' 
                  : 'border-white/10 bg-white/5 hover:border-white/30'
              }`}
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <m.icon className={`w-5 h-5 ${mode === m.id ? 'text-amber-400' : 'text-gray-400'}`} />
                <span className="font-bold text-sm">{m.label}</span>
              </div>
              <p className="text-[10px] text-gray-400 text-center hidden sm:block">{m.description}</p>
            </button>
          ))}
        </div>

        {/* Calculator Content */}
        <div className="p-6 rounded-xl border border-white/10 bg-white/5">
          {mode === 'position' && <PositionSizeCalc />}
          {mode === 'risk' && <RiskRewardCalc />}
          {mode === 'pnl' && <PnLCalc />}
        </div>

        {/* Tips */}
        <div className="mt-6 p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
          <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-400" />
            Risk Management Tips
          </h4>
          <ul className="text-sm text-gray-300 space-y-1">
            <li>• <strong>2% Rule:</strong> Never risk more than 2% of capital on a single trade.</li>
            <li>• <strong>R:R Ratio:</strong> Aim for minimum 1:2 risk:reward on every trade.</li>
            <li>• <strong>Kelly Criterion:</strong> Suggests optimal position size but use half-Kelly for safety.</li>
            <li>• <strong>Charges Matter:</strong> Factor in all charges before calculating break-even.</li>
          </ul>
        </div>
      </div>
    </PageLayout>
  );
}
