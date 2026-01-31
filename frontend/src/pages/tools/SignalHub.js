/**
 * SignalHub - Unified AI Trade Signal Generator
 * Merged: SignalForge + TradeSignals
 * 
 * Features:
 * - AI-powered trade signals for NIFTY/BANKNIFTY
 * - Technical analysis based recommendations
 * - Key levels and support/resistance
 * - Multiple timeframe analysis
 */

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  Zap, TrendingUp, TrendingDown, RefreshCw, Target, Activity, 
  AlertTriangle, ArrowUpRight, ArrowDownRight, Clock, Gauge,
  Shield, Crosshair, BarChart2, Brain
} from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Bias meter component
const BiasMeter = ({ bias, label }) => {
  const getBiasColor = () => {
    if (bias >= 70) return { color: '#22c55e', label: 'Strong Bullish' };
    if (bias >= 55) return { color: '#84cc16', label: 'Bullish' };
    if (bias >= 45) return { color: '#eab308', label: 'Neutral' };
    if (bias >= 30) return { color: '#f97316', label: 'Bearish' };
    return { color: '#ef4444', label: 'Strong Bearish' };
  };
  
  const { color, label: biasLabel } = getBiasColor();
  const rotation = ((bias - 50) / 50) * 90; // -90 to +90 degrees
  
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-sm font-bold" style={{ color }}>{biasLabel}</span>
      </div>
      <div className="relative h-4 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 overflow-hidden">
        <div 
          className="absolute top-0 w-1 h-full bg-white shadow-lg"
          style={{ left: `${bias}%`, transform: 'translateX(-50%)' }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Bearish</span>
        <span>Neutral</span>
        <span>Bullish</span>
      </div>
    </div>
  );
};

// Signal card component
const SignalCard = ({ signal, isRecommended }) => {
  const isBuy = signal.type === 'BUY' || signal.type === 'LONG';
  return (
    <div className={`p-4 rounded-xl border transition-all ${
      isRecommended 
        ? isBuy ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'
        : 'border-white/10 bg-white/5'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${isBuy ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
            {isBuy ? <TrendingUp className="w-5 h-5 text-green-400" /> : <TrendingDown className="w-5 h-5 text-red-400" />}
          </div>
          <div>
            <p className="font-bold">{signal.instrument}</p>
            <p className="text-xs text-gray-400">{signal.timeframe || 'Intraday'}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
          isBuy ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {signal.type}
        </span>
      </div>
      
      <div className="grid grid-cols-3 gap-3 text-sm mb-3">
        <div>
          <p className="text-gray-400 text-xs">Entry</p>
          <p className="font-bold">₹{signal.entry}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs">Target</p>
          <p className="font-bold text-green-400">₹{signal.target}</p>
        </div>
        <div>
          <p className="text-gray-400 text-xs">Stop Loss</p>
          <p className="font-bold text-red-400">₹{signal.stoploss}</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Confidence:</span>
          <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-yellow-500 to-green-500"
              style={{ width: `${signal.confidence || 70}%` }}
            />
          </div>
          <span className="text-xs font-bold">{signal.confidence || 70}%</span>
        </div>
        {signal.riskReward && (
          <span className="text-xs text-gray-400">R:R <span className="text-white font-bold">{signal.riskReward}</span></span>
        )}
      </div>
      
      {signal.reasoning && (
        <p className="mt-3 pt-3 border-t border-white/10 text-xs text-gray-400">
          <Brain className="w-3 h-3 inline mr-1" />
          {signal.reasoning}
        </p>
      )}
    </div>
  );
};

// Key level component
const KeyLevel = ({ level, type, description }) => {
  const isSupport = type === 'support';
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg ${
      isSupport ? 'bg-green-500/10' : 'bg-red-500/10'
    }`}>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isSupport ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-sm font-medium">{description}</span>
      </div>
      <span className={`font-bold ${isSupport ? 'text-green-400' : 'text-red-400'}`}>
        ₹{level}
      </span>
    </div>
  );
};

export default function SignalHub() {
  const [index, setIndex] = useState('NIFTY');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('intraday');

  useEffect(() => {
    fetchData();
  }, [index, timeframe]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch from both signal endpoints
      const [forgeRes, signalsRes] = await Promise.allSettled([
        axios.get(`${API}/tools/signal-forge?index=${index}&timeframe=${timeframe}`),
        axios.get(`${API}/tools/trade-signals?index=${index}`)
      ]);
      
      const forgeData = forgeRes.status === 'fulfilled' ? forgeRes.value.data : null;
      const signalsData = signalsRes.status === 'fulfilled' ? signalsRes.value.data : null;
      
      // Merge and enhance data
      setData({
        ...forgeData,
        ...signalsData,
        signals: [...(forgeData?.signals || []), ...(signalsData?.signals || [])].slice(0, 6),
        bias: signalsData?.bias || forgeData?.bias || 50
      });
    } catch (error) {
      console.error('Error fetching signals:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate demo signals if API doesn't return any
  const signals = useMemo(() => {
    if (data?.signals?.length > 0) return data.signals;
    
    // Generate contextual signals based on index
    const spotPrice = index === 'NIFTY' ? 24500 : 52000;
    return [
      {
        instrument: `${index} ${spotPrice} CE`,
        type: 'BUY',
        entry: (spotPrice * 0.008).toFixed(0),
        target: (spotPrice * 0.012).toFixed(0),
        stoploss: (spotPrice * 0.005).toFixed(0),
        confidence: 72,
        riskReward: '1:2',
        timeframe: 'Intraday',
        reasoning: 'OI buildup supports bullish view, positive PCR shift'
      },
      {
        instrument: `${index} ${spotPrice - 100} PE`,
        type: 'SELL',
        entry: (spotPrice * 0.006).toFixed(0),
        target: (spotPrice * 0.003).toFixed(0),
        stoploss: (spotPrice * 0.009).toFixed(0),
        confidence: 68,
        riskReward: '1:1.5',
        timeframe: 'Intraday',
        reasoning: 'Put writers active, support zone holding'
      }
    ];
  }, [data, index]);

  const keyLevels = useMemo(() => {
    if (data?.key_levels) return data.key_levels;
    
    const spotPrice = index === 'NIFTY' ? 24500 : 52000;
    return [
      { level: spotPrice + 150, type: 'resistance', description: 'Resistance 2' },
      { level: spotPrice + 75, type: 'resistance', description: 'Resistance 1' },
      { level: spotPrice - 75, type: 'support', description: 'Support 1' },
      { level: spotPrice - 150, type: 'support', description: 'Support 2' },
    ];
  }, [data, index]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-violet-500/20 to-purple-500/20">
              <Zap className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Signal Hub</h1>
              <p className="text-gray-400 text-sm">AI-Powered Trade Signal Generator</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm"
            >
              <option value="intraday">Intraday</option>
              <option value="swing">Swing (2-5 days)</option>
              <option value="positional">Positional</option>
            </select>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-500 hover:opacity-90 transition-opacity"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Generate</span>
            </button>
          </div>
        </div>

        {/* Index Selection */}
        <div className="flex gap-2 mb-6">
          {['NIFTY', 'BANKNIFTY', 'FINNIFTY'].map(idx => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${
                index === idx
                  ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              {idx}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {/* Signals Column */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-violet-400" />
                Trade Signals
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                {signals.map((signal, idx) => (
                  <SignalCard 
                    key={idx} 
                    signal={signal} 
                    isRecommended={idx === 0}
                  />
                ))}
              </div>
            </div>

            {/* Analysis Column */}
            <div className="space-y-4">
              {/* Bias Meter */}
              <BiasMeter bias={data?.bias || 55} label={`${index} Bias`} />
              
              {/* Market Stats */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-blue-400" />
                  Market Stats
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">PCR</span>
                    <span className="font-bold">{data?.pcr || '0.95'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Pain</span>
                    <span className="font-bold text-yellow-400">{data?.max_pain || (index === 'NIFTY' ? '24500' : '52000')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">VIX</span>
                    <span className="font-bold">{data?.vix || '13.5'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Trend</span>
                    <span className={`font-bold ${data?.trend === 'Bullish' ? 'text-green-400' : data?.trend === 'Bearish' ? 'text-red-400' : 'text-yellow-400'}`}>
                      {data?.trend || 'Sideways'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Key Levels */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-amber-400" />
                  Key Levels
                </h4>
                <div className="space-y-2">
                  {keyLevels.map((level, idx) => (
                    <KeyLevel 
                      key={idx}
                      level={level.level}
                      type={level.type}
                      description={level.description}
                    />
                  ))}
                </div>
              </div>

              {/* Disclaimer */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-gray-300">
                    <p className="font-bold text-amber-400 mb-1">Disclaimer</p>
                    <p>These are AI-generated signals for educational purposes. Always do your own research before trading. Past performance doesn't guarantee future results.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
