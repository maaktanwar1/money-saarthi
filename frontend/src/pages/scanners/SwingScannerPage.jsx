// frontend/src/pages/scanners/SwingScannerPage.jsx
/**
 * Swing Scanner Page
 * 65%+ Win Rate - 5-10 day trend-following trades
 */

import React, { useState, useCallback } from 'react';
import { useSwingScanner } from '../../hooks/useScannerData';
import { TrendingUp, TrendingDown, Target, AlertTriangle, RefreshCw, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const SwingScannerPage = () => {
  const [viewMode, setViewMode] = useState('cards');
  const [filters, setFilters] = useState({
    minScore: 35,  // Lower default to show all stocks
    autoRefresh: false,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useSwingScanner(filters);

  // Backend returns array directly
  const stocks = Array.isArray(data) ? data : (data?.data || []);
  
  // Filter by minimum score
  const filteredStocks = stocks.filter(s => s.score >= filters.minScore);

  const getSignalBadge = (signal) => {
    const bgClass = signal === 'STRONG SWING' ? 'bg-green-500' 
      : signal === 'SWING BUY' ? 'bg-lime-500'
      : signal === 'WATCH' ? 'bg-yellow-500'
      : 'bg-gray-500';
    
    return (
      <span className={`px-3 py-1 ${bgClass} text-white text-xs font-bold rounded-full`}>
        {signal}
      </span>
    );
  };

  const ScoreBar = ({ score, label, maxScore, color = 'blue' }) => {
    const percentage = (score / maxScore) * 100;
    const colorClass = color === 'green' ? 'bg-green-500' : color === 'yellow' ? 'bg-yellow-500' : 'bg-blue-500';
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-20">{label}</span>
        <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
          <div className={`h-full ${colorClass} rounded-full`} style={{ width: `${percentage}%` }} />
        </div>
        <span className="text-xs text-white w-8 text-right">{score}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Swing Scanner</h1>
                <p className="text-sm text-gray-400 mt-1">
                  3-15 Day Holdings • EMA Alignment + Volume Confirmation
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Score Filter */}
              <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                <span className="text-xs text-gray-400">Min Score:</span>
                <select
                  value={filters.minScore}
                  onChange={(e) => setFilters(f => ({ ...f, minScore: parseInt(e.target.value) }))}
                  className="bg-transparent text-white text-sm border-none focus:ring-0"
                >
                  <option value={35}>35+</option>
                  <option value={50}>50+</option>
                  <option value={60}>60+</option>
                  <option value={70}>70+</option>
                  <option value={75}>75+</option>
                </select>
              </div>
              
              {/* View Toggle */}
              <div className="flex bg-white/10 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'cards' ? 'bg-blue-500 text-white shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'table' ? 'bg-blue-500 text-white shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Table
                </button>
              </div>
              
              {/* Refresh */}
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Methodology Box */}
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/30">
          <h3 className="font-semibold text-blue-400 mb-3 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Swing Trade Scoring System (100 Points)
          </h3>
          <div className="grid grid-cols-5 gap-4 text-xs">
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-blue-300 font-medium mb-1">EMA Alignment</div>
              <div className="text-2xl font-bold text-white">30 pts</div>
              <div className="text-gray-400 mt-1">Price {`>`} 20 {`>`} 50 {`>`} 200</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-green-300 font-medium mb-1">Trend Strength</div>
              <div className="text-2xl font-bold text-white">25 pts</div>
              <div className="text-gray-400 mt-1">ADX / Distance from EMAs</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-yellow-300 font-medium mb-1">Momentum</div>
              <div className="text-2xl font-bold text-white">20 pts</div>
              <div className="text-gray-400 mt-1">Recent % change + HH</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-purple-300 font-medium mb-1">Volume</div>
              <div className="text-2xl font-bold text-white">15 pts</div>
              <div className="text-gray-400 mt-1">Price↑ + Volume↑</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-orange-300 font-medium mb-1">Risk/Reward</div>
              <div className="text-2xl font-bold text-white">10 pts</div>
              <div className="text-gray-400 mt-1">2-5% stop distance</div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {isError && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <p className="text-red-400">Error: {error?.message || 'Failed to load data'}</p>
          </div>
        )}

        {/* Results Count */}
        {!isLoading && !isError && (
          <div className="mb-4 text-sm text-gray-400">
            Showing {filteredStocks.length} swing setups (Score ≥ {filters.minScore})
          </div>
        )}

        {/* Cards View */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-5 animate-pulse">
                  <div className="h-6 bg-white/10 rounded w-1/3 mb-3"></div>
                  <div className="h-8 bg-white/10 rounded w-1/2 mb-3"></div>
                  <div className="h-24 bg-white/10 rounded"></div>
                </div>
              ))
            ) : filteredStocks.length === 0 ? (
              <div className="col-span-3 text-center py-12">
                <Activity className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">No swing setups found with score ≥ {filters.minScore}</p>
                <p className="text-gray-500 text-sm mt-1">Try lowering the minimum score filter</p>
              </div>
            ) : (
              filteredStocks.map((stock) => (
                <div key={stock.symbol} className="bg-white/5 hover:bg-white/[0.07] border border-white/10 rounded-xl p-5 transition-all">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-white">{stock.symbol}</h3>
                        {getSignalBadge(stock.signal)}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{stock.name}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-white">{stock.price}</div>
                      <div className={`text-sm flex items-center justify-end gap-1 ${stock.change_pct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {stock.change_pct >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        {stock.change}
                      </div>
                    </div>
                  </div>

                  {/* Score Circle */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${
                      stock.score >= 75 ? 'border-green-500 text-green-400' :
                      stock.score >= 60 ? 'border-lime-500 text-lime-400' :
                      stock.score >= 45 ? 'border-yellow-500 text-yellow-400' :
                      'border-gray-500 text-gray-400'
                    }`}>
                      <span className="text-xl font-bold">{stock.score}</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 mb-1">Trade Action</div>
                      <div className="text-sm text-white">{stock.trade_action}</div>
                    </div>
                  </div>

                  {/* Score Breakdown */}
                  <div className="space-y-2 mb-4">
                    <ScoreBar score={stock.breakdown?.ema_score || 0} label="EMA" maxScore={35} color="blue" />
                    <ScoreBar score={stock.breakdown?.trend_score || 0} label="Trend" maxScore={25} color="green" />
                    <ScoreBar score={stock.breakdown?.momentum_score || 0} label="Momentum" maxScore={20} color="yellow" />
                    <ScoreBar score={stock.breakdown?.volume_score || 0} label="Volume" maxScore={15} color="blue" />
                    <ScoreBar score={stock.breakdown?.rr_score || 0} label="R:R" maxScore={10} color="green" />
                  </div>

                  {/* Signals */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {stock.signals?.map((signal, idx) => (
                      <span key={idx} className="px-2 py-1 bg-white/10 text-xs text-gray-300 rounded">
                        {signal}
                      </span>
                    ))}
                  </div>

                  {/* Targets & Stop Loss */}
                  <div className="grid grid-cols-3 gap-2 text-center bg-white/5 rounded-lg p-3">
                    <div>
                      <div className="text-xs text-gray-500">Stop Loss</div>
                      <div className="text-sm font-semibold text-red-400">{stock.stop_loss}</div>
                      <div className="text-xs text-gray-500">{stock.risk_pct}% risk</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Target 1</div>
                      <div className="text-sm font-semibold text-green-400">₹{stock.target_1}</div>
                      <div className="text-xs text-gray-500">2:1 R:R</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Target 2</div>
                      <div className="text-sm font-semibold text-green-400">₹{stock.target_2}</div>
                      <div className="text-xs text-gray-500">3:1 R:R</div>
                    </div>
                  </div>

                  {/* EMA Status */}
                  <div className="flex items-center justify-between mt-3 text-xs">
                    <span className={`${stock.ema_alignment?.above_50 ? 'text-green-400' : 'text-red-400'}`}>
                      {stock.ema_status}
                    </span>
                    <span className="text-gray-400">Vol: {stock.volume_ratio}</span>
                    {stock.ema_alignment?.golden_cross && (
                      <span className="text-yellow-400">🌟 Golden Cross</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Table View */
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Symbol</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase">Price</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase">Change</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-400 uppercase">Signal</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-400 uppercase">Score</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase">Stop Loss</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase">Target</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-400 uppercase">Volume</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Signals</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {isLoading ? (
                    [...Array(8)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={9} className="px-4 py-4">
                          <div className="h-4 bg-white/10 rounded w-full"></div>
                        </td>
                      </tr>
                    ))
                  ) : filteredStocks.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                        No swing setups found with score ≥ {filters.minScore}
                      </td>
                    </tr>
                  ) : (
                    filteredStocks.map((stock) => (
                      <tr key={stock.symbol} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium text-white">{stock.symbol}</div>
                          <div className="text-xs text-gray-500">{stock.name}</div>
                        </td>
                        <td className="px-4 py-3 text-right text-white font-medium">{stock.price}</td>
                        <td className={`px-4 py-3 text-right font-medium ${stock.change_pct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {stock.change}
                        </td>
                        <td className="px-4 py-3 text-center">{getSignalBadge(stock.signal)}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded font-bold ${
                            stock.score >= 75 ? 'bg-green-500/20 text-green-400' :
                            stock.score >= 60 ? 'bg-lime-500/20 text-lime-400' :
                            stock.score >= 45 ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {stock.score}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-red-400">{stock.stop_loss}</td>
                        <td className="px-4 py-3 text-right text-green-400">₹{stock.target_1}</td>
                        <td className="px-4 py-3 text-center text-gray-300">{stock.volume_ratio}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {stock.signals?.slice(0, 2).map((sig, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-white/10 text-xs text-gray-300 rounded">
                                {sig}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Trading Rules */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
            <h4 className="text-green-400 font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Entry Rules
            </h4>
            <ul className="text-sm text-green-300/80 space-y-1">
              <li>• Enter on pullback to 20 EMA</li>
              <li>• Confirmation: Close above prev high</li>
              <li>• Score ≥ 60 with EMA alignment</li>
            </ul>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <h4 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" /> Exit Rules
            </h4>
            <ul className="text-sm text-red-300/80 space-y-1">
              <li>• SL: Below 50 EMA or swing low</li>
              <li>• Target 1: 2:1 R:R (book 50%)</li>
              <li>• Time stop: 15 days max</li>
            </ul>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <h4 className="text-yellow-400 font-semibold mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Risk Management
            </h4>
            <ul className="text-sm text-yellow-300/80 space-y-1">
              <li>• Max risk: 2% per trade</li>
              <li>• Max 5 concurrent positions</li>
              <li>• Exit if no progress in 10 days</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwingScannerPage;
