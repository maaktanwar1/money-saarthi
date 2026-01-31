import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calculator, TrendingUp, TrendingDown, RefreshCw, Target, Activity, Layers, ArrowUpRight, ArrowDownRight, Zap, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Magical Lines Visual Component
const MagicalLines = ({ lines, spot }) => {
  if (!lines) return null;
  
  const levels = [
    { key: 'eor_plus_1', label: 'EOR+1', value: lines.eor_plus_1, color: '#ef4444', desc: 'Safe PUT Entry' },
    { key: 'eor', label: 'EOR', value: lines.eor, color: '#f97316', desc: 'Risky PUT Entry' },
    { key: 'spot', label: 'SPOT', value: lines.spot, color: '#fbbf24', desc: 'Current Price' },
    { key: 'eos', label: 'EOS', value: lines.eos, color: '#22c55e', desc: 'Risky CALL Entry' },
    { key: 'eos_minus_1', label: 'EOS-1', value: lines.eos_minus_1, color: '#10b981', desc: 'Safe CALL Entry' },
  ];

  return (
    <div className="relative p-6 rounded-2xl border border-white/10 bg-white/5">
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-400" />
        9:20 Magical Lines
      </h3>
      <div className="space-y-3">
        {levels.map((level, idx) => {
          const isSpot = level.key === 'spot';
          const isAboveSpot = level.value > spot;
          const isBelowSpot = level.value < spot;
          
          return (
            <div key={level.key} className="flex items-center gap-4">
              <div className="w-20 text-right">
                <span 
                  className="text-sm font-bold px-2 py-1 rounded"
                  style={{ backgroundColor: `${level.color}30`, color: level.color }}
                >
                  {level.label}
                </span>
              </div>
              <div className="flex-1 relative h-8">
                <div 
                  className="absolute top-1/2 -translate-y-1/2 w-full h-1 rounded"
                  style={{ backgroundColor: isSpot ? level.color : `${level.color}40` }}
                />
                {isSpot && (
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full animate-pulse"
                    style={{ backgroundColor: level.color }}
                  />
                )}
              </div>
              <div className="w-24 text-right">
                <span className={`font-bold ${isSpot ? 'text-yellow-400' : 'text-gray-300'}`}>
                  {level.value?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-32 text-xs text-gray-400">{level.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Strategy Status Card
const StrategyStatus = ({ status, rules }) => {
  if (!status) return null;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className={`p-4 rounded-xl border ${status.put_side_active ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold">PUT Side</span>
          {status.put_side_active ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
        </div>
        <p className="text-xs text-gray-400">{status.put_side_active ? 'Active - Look for entry' : 'Inactive'}</p>
      </div>
      <div className={`p-4 rounded-xl border ${status.call_side_active ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold">CALL Side</span>
          {status.call_side_active ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
        </div>
        <p className="text-xs text-gray-400">{status.call_side_active ? 'Active - Look for entry' : 'Inactive'}</p>
      </div>
      <div className={`p-4 rounded-xl border ${status.writing_active ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold">Writing</span>
          {status.writing_active ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
        </div>
        <p className="text-xs text-gray-400">{status.writing_active ? 'Strategy valid today' : 'Not recommended'}</p>
      </div>
      <div className={`p-4 rounded-xl border ${status.all_visible ? 'border-purple-500/50 bg-purple-500/10' : 'border-yellow-500/50 bg-yellow-500/10'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold">All Lines</span>
          {status.all_visible ? <CheckCircle className="w-5 h-5 text-purple-400" /> : <AlertCircle className="w-5 h-5 text-yellow-400" />}
        </div>
        <p className="text-xs text-gray-400">{status.all_visible ? 'All 4 lines visible' : 'Some lines missing'}</p>
      </div>
    </div>
  );
};

export default function PremiumPulse() {
  const [index, setIndex] = useState('NIFTY');
  const [spotPrice, setSpotPrice] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [index]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const url = spotPrice 
        ? `${API}/tools/premium-pulse?index=${index}&spot_price=${spotPrice}`
        : `${API}/tools/premium-pulse?index=${index}`;
      const response = await axios.get(url);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching premium pulse data:', error);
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
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500/20 to-teal-500/20">
              <Calculator className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Premium Pulse</h1>
              <p className="text-gray-400 text-sm">Option Premium Calculator with 9:20 Strategy</p>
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

        {/* Index Selection & Input */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="flex gap-2">
            {['NIFTY', 'BANKNIFTY'].map(idx => (
              <button
                key={idx}
                onClick={() => setIndex(idx)}
                className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                  index === idx
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                {idx}
              </button>
            ))}
          </div>
          
          <div className="flex gap-2 col-span-2">
            <input
              type="number"
              placeholder="Enter spot price (optional)"
              value={spotPrice}
              onChange={(e) => setSpotPrice(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-cyan-500/50 outline-none"
            />
            <button
              onClick={fetchData}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-bold hover:scale-105 transition-all"
            >
              Calculate
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-cyan-400" />
          </div>
        ) : data && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
              <div className="p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
                <p className="text-xs text-gray-400 mb-1">Spot Price</p>
                <p className="text-xl font-bold text-yellow-400">₹{data.spot_price?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                <p className="text-xs text-gray-400 mb-1">ATM Strike</p>
                <p className="text-xl font-bold text-blue-400">{data.atm_strike}</p>
              </div>
              <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                <p className="text-xs text-gray-400 mb-1">IV Estimate</p>
                <p className="text-xl font-bold text-purple-400">{data.iv_estimate}</p>
              </div>
              <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10">
                <p className="text-xs text-gray-400 mb-1">Straddle</p>
                <p className="text-xl font-bold text-green-400">₹{data.straddle?.premium}</p>
              </div>
              <div className="p-4 rounded-xl border border-orange-500/30 bg-orange-500/10">
                <p className="text-xs text-gray-400 mb-1">Strangle</p>
                <p className="text-xl font-bold text-orange-400">₹{data.strangle?.premium}</p>
              </div>
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10">
                <p className="text-xs text-gray-400 mb-1">Lot Size</p>
                <p className="text-xl font-bold text-cyan-400">{data.lot_size}</p>
              </div>
            </div>

            {/* 9:20 Strategy Section */}
            {data.strategy_920 && (
              <div className="mb-6 space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  9:20 Strategy - Today's Setup
                </h2>
                
                {/* Strategy Status */}
                <StrategyStatus 
                  status={data.strategy_920.lines_status} 
                  rules={data.strategy_920.entry_rules}
                />
                
                {/* Magical Lines Visualization */}
                <MagicalLines 
                  lines={data.strategy_920.magical_lines} 
                  spot={data.spot_price}
                />
                
                {/* Entry Rules */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10">
                    <h4 className="font-bold text-red-400 mb-3 flex items-center gap-2">
                      <TrendingDown className="w-4 h-4" />
                      PUT Entries (Bearish)
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Risky Entry:</span>
                        <span className="font-medium">{data.strategy_920.entry_rules.risky_put_entry}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Safe Entry:</span>
                        <span className="font-medium">{data.strategy_920.entry_rules.safe_put_entry}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10">
                    <h4 className="font-bold text-green-400 mb-3 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      CALL Entries (Bullish)
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Risky Entry:</span>
                        <span className="font-medium">{data.strategy_920.entry_rules.risky_call_entry}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Safe Entry:</span>
                        <span className="font-medium">{data.strategy_920.entry_rules.safe_call_entry}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Current Suggestion */}
                <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                  <h4 className="font-bold text-purple-400 mb-2">Current Position Analysis</h4>
                  <p className="text-lg font-medium">{data.strategy_920.current_position.suggested_trade}</p>
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className={`px-2 py-1 rounded ${data.strategy_920.current_position.near_eor ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-gray-400'}`}>
                      Near EOR: {data.strategy_920.current_position.near_eor ? 'Yes' : 'No'}
                    </span>
                    <span className={`px-2 py-1 rounded ${data.strategy_920.current_position.in_range ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-gray-400'}`}>
                      In Range: {data.strategy_920.current_position.in_range ? 'Yes' : 'No'}
                    </span>
                    <span className={`px-2 py-1 rounded ${data.strategy_920.current_position.near_eos ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-gray-400'}`}>
                      Near EOS: {data.strategy_920.current_position.near_eos ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Expected Range */}
            <div className="p-4 rounded-xl border border-white/10 bg-white/5 mb-6">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                Expected Move (Based on IV)
              </h3>
              <div className="flex items-center justify-between">
                <div className="text-center">
                  <p className="text-xs text-gray-400">Lower Range</p>
                  <p className="text-lg font-bold text-red-400">{data.expected_move?.lower_range?.toLocaleString('en-IN')}</p>
                </div>
                <div className="flex-1 mx-4 h-3 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full relative">
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-5 bg-white rounded shadow-lg"
                    style={{ left: '50%', transform: 'translateX(-50%) translateY(-50%)' }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400">Upper Range</p>
                  <p className="text-lg font-bold text-green-400">{data.expected_move?.upper_range?.toLocaleString('en-IN')}</p>
                </div>
              </div>
              <p className="text-center mt-2 text-sm text-gray-400">
                Expected Move: ±{data.expected_move?.daily?.toFixed(2)} points
              </p>
            </div>

            {/* Option Chain Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" />
                  Option Chain - Strike Wise Premiums
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="p-3 text-left text-xs font-medium text-green-400">CE LTP</th>
                      <th className="p-3 text-left text-xs font-medium text-green-400">CE Δ</th>
                      <th className="p-3 text-left text-xs font-medium text-green-400">CE Value</th>
                      <th className="p-3 text-center text-xs font-medium text-yellow-400">STRIKE</th>
                      <th className="p-3 text-right text-xs font-medium text-red-400">PE Value</th>
                      <th className="p-3 text-right text-xs font-medium text-red-400">PE Δ</th>
                      <th className="p-3 text-right text-xs font-medium text-red-400">PE LTP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.strikes?.map((strike, idx) => (
                      <tr 
                        key={idx} 
                        className={`hover:bg-white/5 transition-colors ${
                          strike.is_atm ? 'bg-yellow-500/10' : ''
                        }`}
                      >
                        <td className={`p-3 ${strike.is_itm_call ? 'text-green-400' : 'text-gray-300'}`}>
                          ₹{strike.call_ltp}
                        </td>
                        <td className="p-3 text-gray-400 text-sm">{strike.call_delta}</td>
                        <td className="p-3 text-gray-400 text-sm">₹{strike.call_value?.toLocaleString('en-IN')}</td>
                        <td className={`p-3 text-center font-bold ${strike.is_atm ? 'text-yellow-400 text-lg' : 'text-white'}`}>
                          {strike.strike}
                          {strike.is_atm && <span className="ml-2 text-xs bg-yellow-500/30 px-2 py-0.5 rounded">ATM</span>}
                        </td>
                        <td className="p-3 text-right text-gray-400 text-sm">₹{strike.put_value?.toLocaleString('en-IN')}</td>
                        <td className="p-3 text-right text-gray-400 text-sm">{strike.put_delta}</td>
                        <td className={`p-3 text-right ${strike.is_itm_put ? 'text-red-400' : 'text-gray-300'}`}>
                          ₹{strike.put_ltp}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Timestamp */}
            {data.timestamp && (
              <div className="mt-4 text-center text-sm text-gray-500">
                Last updated: {new Date(data.timestamp).toLocaleString('en-IN')}
              </div>
            )}
          </>
        )}
      </div>
    </PageLayout>
  );
}
