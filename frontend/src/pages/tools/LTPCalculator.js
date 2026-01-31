import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calculator, TrendingUp, TrendingDown, RefreshCw, Target, Activity, DollarSign, Layers, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function LTPCalculator() {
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
        ? `${API}/tools/ltp-calculator?index=${index}&spot_price=${spotPrice}`
        : `${API}/tools/ltp-calculator?index=${index}`;
      const response = await axios.get(url);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching LTP calculator data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = () => {
    fetchData();
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
              <Calculator className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">LTP Calculator</h1>
              <p className="text-gray-400 text-sm">Option Premium Calculator with Strike Analysis</p>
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
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white'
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
              className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-emerald-500/50 outline-none"
            />
            <button
              onClick={handleCalculate}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold hover:scale-105 transition-all"
            >
              Calculate
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
          </div>
        ) : data && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <p className="text-xs text-gray-400 mb-1">Spot Price</p>
                <p className="text-xl font-bold text-emerald-400">₹{data.spot_price?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                <p className="text-xs text-gray-400 mb-1">ATM Strike</p>
                <p className="text-xl font-bold text-blue-400">{data.atm_strike}</p>
              </div>
              <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                <p className="text-xs text-gray-400 mb-1">Lot Size</p>
                <p className="text-xl font-bold text-purple-400">{data.lot_size}</p>
              </div>
              <div className="p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
                <p className="text-xs text-gray-400 mb-1">ATM Straddle</p>
                <p className="text-xl font-bold text-yellow-400">₹{data.straddle_premium}</p>
              </div>
              <div className="p-4 rounded-xl border border-orange-500/30 bg-orange-500/10">
                <p className="text-xs text-gray-400 mb-1">ATM Strangle</p>
                <p className="text-xl font-bold text-orange-400">₹{data.strangle_premium}</p>
              </div>
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10">
                <p className="text-xs text-gray-400 mb-1">Expected Move</p>
                <p className="text-xl font-bold text-cyan-400">±{data.expected_move?.daily}</p>
              </div>
            </div>

            {/* Key Levels */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowUpRight className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-gray-400">Resistance 2</span>
                </div>
                <p className="text-lg font-bold text-red-400">{data.levels?.resistance_2}</p>
              </div>
              <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowUpRight className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-gray-400">Resistance 1</span>
                </div>
                <p className="text-lg font-bold text-orange-400">{data.levels?.resistance_1}</p>
              </div>
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowDownRight className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-gray-400">Support 1</span>
                </div>
                <p className="text-lg font-bold text-green-400">{data.levels?.support_1}</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowDownRight className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-gray-400">Support 2</span>
                </div>
                <p className="text-lg font-bold text-emerald-400">{data.levels?.support_2}</p>
              </div>
            </div>

            {/* Expected Range */}
            <div className="p-4 rounded-xl mb-6 border border-blue-500/30 bg-blue-500/10">
              <div className="flex items-center justify-between">
                <div className="text-center flex-1">
                  <p className="text-xs text-gray-400">Lower Range</p>
                  <p className="text-lg font-bold text-red-400">{data.expected_move?.lower_range}</p>
                </div>
                <div className="h-2 flex-[3] mx-4 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 relative">
                  <div 
                    className="absolute w-4 h-4 bg-white rounded-full -top-1 shadow-lg"
                    style={{ 
                      left: `${50 + ((data.spot_price - data.atm_strike) / data.expected_move?.daily * 25)}%`,
                      transform: 'translateX(-50%)'
                    }}
                  />
                </div>
                <div className="text-center flex-1">
                  <p className="text-xs text-gray-400">Upper Range</p>
                  <p className="text-lg font-bold text-green-400">{data.expected_move?.upper_range}</p>
                </div>
              </div>
            </div>

            {/* Option Chain Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-400" />
                  Option Premium Table
                </h3>
                <span className="text-sm text-gray-400">Strike Step: {data.strike_step}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 text-sm">
                      <th className="p-3 text-left text-green-400">CE Premium</th>
                      <th className="p-3 text-right text-green-400">CE Value</th>
                      <th className="p-3 text-right text-green-400">CE Delta</th>
                      <th className="p-3 text-center font-bold">Strike</th>
                      <th className="p-3 text-left text-red-400">PE Delta</th>
                      <th className="p-3 text-left text-red-400">PE Value</th>
                      <th className="p-3 text-right text-red-400">PE Premium</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.strikes?.map((strike, idx) => (
                      <tr 
                        key={idx} 
                        className={`border-b border-white/5 hover:bg-white/5 transition-colors ${
                          strike.is_atm ? 'bg-yellow-500/10' : ''
                        }`}
                      >
                        <td className={`p-3 ${strike.is_itm_call ? 'bg-green-500/10' : ''}`}>
                          <span className="font-bold text-green-400">₹{strike.call_premium}</span>
                        </td>
                        <td className={`p-3 text-right text-gray-400 ${strike.is_itm_call ? 'bg-green-500/10' : ''}`}>
                          ₹{strike.call_value?.toLocaleString('en-IN')}
                        </td>
                        <td className={`p-3 text-right ${strike.is_itm_call ? 'bg-green-500/10' : ''}`}>
                          <span className="text-xs text-gray-400">{strike.call_delta}</span>
                        </td>
                        <td className={`p-3 text-center font-bold ${strike.is_atm ? 'text-yellow-400' : ''}`}>
                          {strike.strike}
                          {strike.is_atm && <span className="ml-1 text-xs">(ATM)</span>}
                        </td>
                        <td className={`p-3 ${strike.is_itm_put ? 'bg-red-500/10' : ''}`}>
                          <span className="text-xs text-gray-400">{strike.put_delta}</span>
                        </td>
                        <td className={`p-3 text-gray-400 ${strike.is_itm_put ? 'bg-red-500/10' : ''}`}>
                          ₹{strike.put_value?.toLocaleString('en-IN')}
                        </td>
                        <td className={`p-3 text-right ${strike.is_itm_put ? 'bg-red-500/10' : ''}`}>
                          <span className="font-bold text-red-400">₹{strike.put_premium}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Strategy Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                <h4 className="font-bold text-purple-400 mb-2">📈 Bullish Strategy</h4>
                <p className="text-sm text-gray-300">Buy {data.index} {data.atm_strike} CE @ ₹{data.strikes?.[10]?.call_premium}</p>
                <p className="text-xs text-gray-400 mt-1">Max Risk: ₹{data.strikes?.[10]?.call_value?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-4 rounded-xl border border-orange-500/30 bg-orange-500/10">
                <h4 className="font-bold text-orange-400 mb-2">📉 Bearish Strategy</h4>
                <p className="text-sm text-gray-300">Buy {data.index} {data.atm_strike} PE @ ₹{data.strikes?.[10]?.put_premium}</p>
                <p className="text-xs text-gray-400 mt-1">Max Risk: ₹{data.strikes?.[10]?.put_value?.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
}
