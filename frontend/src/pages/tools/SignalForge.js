import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Zap, TrendingUp, TrendingDown, RefreshCw, Activity, BarChart2, Target, AlertTriangle, ArrowUp, ArrowDown, Layers, Brain } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Signal indicator component
const SignalIndicator = ({ signal, weight }) => {
  const colors = {
    'BULLISH': { bg: 'rgba(34, 197, 94, 0.2)', border: 'rgba(34, 197, 94, 0.5)', text: '#22c55e', icon: TrendingUp },
    'BEARISH': { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 0.5)', text: '#ef4444', icon: TrendingDown },
    'NEUTRAL': { bg: 'rgba(156, 163, 175, 0.2)', border: 'rgba(156, 163, 175, 0.5)', text: '#9ca3af', icon: Activity },
    'STRONG BULLISH': { bg: 'rgba(34, 197, 94, 0.3)', border: 'rgba(34, 197, 94, 0.7)', text: '#22c55e', icon: Zap },
    'STRONG BEARISH': { bg: 'rgba(239, 68, 68, 0.3)', border: 'rgba(239, 68, 68, 0.7)', text: '#ef4444', icon: Zap },
  };
  const style = colors[signal] || colors['NEUTRAL'];
  const Icon = style.icon;
  
  return (
    <div className="flex items-center gap-2">
      <span 
        className="px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1" 
        style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text, border: '1px solid' }}
      >
        <Icon className="w-4 h-4" />
        {signal}
      </span>
      {weight !== 0 && (
        <span className={`text-xs ${weight > 0 ? 'text-green-400' : 'text-red-400'}`}>
          ({weight > 0 ? '+' : ''}{weight})
        </span>
      )}
    </div>
  );
};

// AI Bias meter component
const AIBiasMeter = ({ bias }) => {
  // bias ranges from -100 to +100
  const position = ((bias + 100) / 200) * 100;
  
  return (
    <div className="relative">
      <div className="w-full h-10 rounded-full bg-gradient-to-r from-red-600 via-red-400 via-yellow-400 via-green-400 to-green-600 overflow-hidden shadow-lg">
        <div 
          className="absolute top-0 w-1.5 h-full bg-white shadow-xl transition-all duration-500"
          style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white" />
        </div>
      </div>
      <div className="flex justify-between mt-2 text-xs font-bold">
        <span className="text-red-400">STRONG BEAR</span>
        <span className="text-yellow-400">NEUTRAL</span>
        <span className="text-green-400">STRONG BULL</span>
      </div>
    </div>
  );
};

export default function SignalForge() {
  const [index, setIndex] = useState('NIFTY');
  const [data, setData] = useState(null);
  const [oiData, setOiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('signals');

  useEffect(() => {
    fetchData();
  }, [index]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [signalsRes, oiRes] = await Promise.all([
        axios.get(`${API}/tools/signal-forge?index=${index}`),
        axios.get(`${API}/tools/oi-compass?index=${index}`)
      ]);
      setData(signalsRes.data);
      setOiData(oiRes.data);
    } catch (error) {
      console.error('Error fetching signal data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-pink-500/20">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Signal Forge</h1>
              <p className="text-gray-400 text-sm">AI-Powered Trade Signal Generator</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Index Selection */}
        <div className="flex gap-2 mb-6">
          {['NIFTY', 'BANKNIFTY'].map(idx => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`px-6 py-3 rounded-xl font-bold transition-all ${
                index === idx
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              {idx}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'signals', label: 'AI Signals', icon: Zap },
            { id: 'oi', label: 'OI Compass', icon: BarChart2 },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
                activeTab === tab.id
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-purple-400" />
          </div>
        ) : (
          <>
            {/* AI Signals Tab */}
            {activeTab === 'signals' && data && (
              <div className="space-y-6">
                {/* Overall Signal Card */}
                <div className={`p-6 rounded-2xl border ${
                  data.overall_signal?.includes('BULLISH') 
                    ? 'border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/5' 
                    : data.overall_signal?.includes('BEARISH')
                    ? 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-rose-500/5'
                    : 'border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-amber-500/5'
                }`}>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-400 mb-1 flex items-center gap-2">
                        <Brain className="w-4 h-4" />
                        AI Generated Signal for {index}
                      </p>
                      <SignalIndicator signal={data.overall_signal} weight={data.overall_bias} />
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold">₹{data.spot_price?.toLocaleString('en-IN')}</p>
                      <p className={`text-sm font-medium ${data.day_change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {data.day_change >= 0 ? '+' : ''}{data.day_change}% Today
                      </p>
                    </div>
                  </div>
                  
                  {/* AI Bias Meter */}
                  <div className="mb-4">
                    <p className="text-sm text-gray-400 mb-2">AI Confidence Score: <span className="font-bold text-white">{data.overall_bias}</span></p>
                    <AIBiasMeter bias={data.overall_bias} />
                  </div>
                  
                  {/* Trade Suggestion */}
                  <div className="p-4 rounded-xl bg-white/10 mt-4">
                    <p className="text-sm text-gray-400 mb-1">🎯 AI Recommended Trade</p>
                    <p className="text-lg font-bold">{data.trade_suggestion}</p>
                  </div>
                </div>

                {/* Individual Signals Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.signals?.map((signal, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold">{signal.indicator}</span>
                        <span className="text-sm text-gray-400">{signal.value}</span>
                      </div>
                      <SignalIndicator signal={signal.signal} weight={signal.weight} />
                      <p className="text-xs text-gray-400 mt-2">{signal.reasoning}</p>
                    </div>
                  ))}
                </div>

                {/* Key Levels */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                    <ArrowUp className="w-5 h-5 text-red-400 mb-2" />
                    <p className="text-xs text-gray-400">Resistance</p>
                    <p className="text-xl font-bold text-red-400">{data.key_levels?.immediate_resistance}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                    <ArrowDown className="w-5 h-5 text-green-400 mb-2" />
                    <p className="text-xs text-gray-400">Support</p>
                    <p className="text-xl font-bold text-green-400">{data.key_levels?.immediate_support}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
                    <Target className="w-5 h-5 text-yellow-400 mb-2" />
                    <p className="text-xs text-gray-400">Max Pain</p>
                    <p className="text-xl font-bold text-yellow-400">{data.key_levels?.max_pain}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                    <Layers className="w-5 h-5 text-purple-400 mb-2" />
                    <p className="text-xs text-gray-400">PCR</p>
                    <p className="text-xl font-bold text-purple-400">{data.key_levels?.pcr}</p>
                  </div>
                </div>

                {/* Trade Ideas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.trade_ideas?.map((idea, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-white/10 bg-white/5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold text-lg">{idea.strategy}</span>
                        <span className="text-xs px-2 py-1 rounded bg-white/10">Lot: {idea.lot_size}</span>
                      </div>
                      <p className="text-emerald-400 font-medium mb-2">{idea.trade}</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-400">Risk:</span>
                          <p className="text-red-400">{idea.risk}</p>
                        </div>
                        <div>
                          <span className="text-gray-400">Reward:</span>
                          <p className="text-green-400">{idea.reward}</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">Max Loss: {idea.max_loss}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* OI Compass Tab */}
            {activeTab === 'oi' && oiData && (
              <div className="space-y-6">
                {/* OI Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                    <p className="text-xs text-gray-400 mb-1">PCR</p>
                    <p className="text-2xl font-bold text-blue-400">{oiData.summary?.pcr}</p>
                    <p className="text-xs text-gray-400 mt-1">{oiData.summary?.pcr_signal}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
                    <p className="text-xs text-gray-400 mb-1">Max Pain</p>
                    <p className="text-2xl font-bold text-yellow-400">{oiData.summary?.max_pain}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10">
                    <p className="text-xs text-gray-400 mb-1">Resistance (Max Call OI)</p>
                    <p className="text-2xl font-bold text-red-400">{oiData.summary?.resistance}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10">
                    <p className="text-xs text-gray-400 mb-1">Support (Max Put OI)</p>
                    <p className="text-2xl font-bold text-green-400">{oiData.summary?.support}</p>
                  </div>
                </div>

                {/* PCR Interpretation */}
                <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                  <p className="font-bold text-blue-400 mb-2">📊 PCR Analysis</p>
                  <p className="text-gray-300">{oiData.summary?.pcr_interpretation}</p>
                </div>

                {/* OI Buildup Analysis */}
                <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
                  <div className="p-4 border-b border-white/10">
                    <h3 className="font-bold">📈 Significant OI Buildups</h3>
                  </div>
                  <div className="divide-y divide-white/5">
                    {oiData.buildup_analysis?.map((item, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between hover:bg-white/5">
                        <div className="flex items-center gap-4">
                          <span className="font-bold">{item.strike}</span>
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            item.type === 'CALL WRITING' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                          }`}>
                            {item.type}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${item.type === 'CALL WRITING' ? 'text-red-400' : 'text-green-400'}`}>
                            {item.signal}
                          </p>
                          <p className="text-xs text-gray-400">+{(item.change / 1000).toFixed(0)}K OI</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* OI Distribution Chart */}
                <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
                  <div className="p-4 border-b border-white/10">
                    <h3 className="font-bold">📊 Strike-wise OI Distribution</h3>
                  </div>
                  <div className="p-4 overflow-x-auto">
                    <div className="flex items-end gap-1 min-w-max h-48">
                      {oiData.strikes?.map((strike, idx) => {
                        const maxOI = Math.max(...oiData.strikes.map(s => Math.max(s.call_oi, s.put_oi)));
                        const callHeight = (strike.call_oi / maxOI) * 100;
                        const putHeight = (strike.put_oi / maxOI) * 100;
                        const isATM = strike.strike === oiData.atm_strike;
                        
                        return (
                          <div key={idx} className="flex flex-col items-center gap-1 w-8">
                            <div className="flex gap-0.5 h-40 items-end">
                              <div 
                                className="w-3 bg-green-500 rounded-t transition-all hover:bg-green-400" 
                                style={{ height: `${callHeight}%` }}
                                title={`Call OI: ${strike.call_oi.toLocaleString()}`}
                              />
                              <div 
                                className="w-3 bg-red-500 rounded-t transition-all hover:bg-red-400" 
                                style={{ height: `${putHeight}%` }}
                                title={`Put OI: ${strike.put_oi.toLocaleString()}`}
                              />
                            </div>
                            <span className={`text-[10px] ${isATM ? 'text-yellow-400 font-bold' : 'text-gray-500'}`}>
                              {strike.strike}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-white/10">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-green-500" />
                        <span className="text-sm text-gray-400">Call OI</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-red-500" />
                        <span className="text-sm text-gray-400">Put OI</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Timestamp */}
        {data?.timestamp && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Last updated: {new Date(data.timestamp).toLocaleString('en-IN')}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
