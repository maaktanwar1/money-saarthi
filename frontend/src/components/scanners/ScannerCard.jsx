// frontend/src/components/scanners/ScannerCard.jsx
/**
 * Scanner Result Card Component
 * Displays individual stock from scanner results
 */

import React, { memo } from 'react';

const ScannerCard = memo(({ 
  stock, 
  onViewDetails, 
  onAddToWatchlist,
  showScoreBreakdown = false 
}) => {
  const {
    symbol,
    ltp,
    change_percent,
    score,
    signal,
    confidence,
    volume_ratio,
    entry,
    stop_loss,
    target_1,
    target_2,
    score_details,
  } = stock;

  const isPositive = change_percent >= 0;
  const signalColors = {
    BUY: 'bg-green-500/20 text-green-400 border-green-500/30',
    STRONG_BUY: 'bg-green-500/30 text-green-300 border-green-500/50',
    SHORT: 'bg-red-500/20 text-red-400 border-red-500/30',
    STRONG_SHORT: 'bg-red-500/30 text-red-300 border-red-500/50',
    BOUNCE: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    HOLD: 'bg-white/10 text-gray-400 border-white/20',
    WATCH: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    CAUTION: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  };

  const confidenceColors = {
    very_high: 'text-green-400',
    high: 'text-green-500',
    medium: 'text-yellow-400',
    low: 'text-orange-400',
    very_low: 'text-red-400',
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4 hover:border-white/20 transition-all">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-lg text-white">
            {symbol}
          </h3>
          <p className="text-2xl font-semibold text-white">
            ₹{ltp?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="text-right">
          <span
            className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${
              signalColors[signal] || signalColors.HOLD
            }`}
          >
            {signal}
          </span>
          <p
            className={`text-lg font-semibold mt-1 ${
              isPositive ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {isPositive ? '+' : ''}
            {change_percent?.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Score Section */}
      <div className="flex items-center justify-between mb-3 p-2 bg-white/5 rounded-lg">
        <div>
          <span className="text-sm text-gray-400">Score</span>
          <p className="text-xl font-bold text-white">
            {score}/100
          </p>
        </div>
        <div>
          <span className="text-sm text-gray-400">Confidence</span>
          <p className={`text-lg font-semibold capitalize ${
            typeof confidence === 'number'
              ? confidence >= 80 ? 'text-green-400' : confidence >= 65 ? 'text-green-500' : confidence >= 50 ? 'text-yellow-400' : confidence >= 35 ? 'text-orange-400' : 'text-red-400'
              : confidenceColors[confidence] || ''
          }`}>
            {typeof confidence === 'number' 
              ? `${confidence >= 80 ? 'Very High' : confidence >= 65 ? 'High' : confidence >= 50 ? 'Medium' : confidence >= 35 ? 'Low' : 'Very Low'} (${confidence}%)`
              : confidence?.replace?.('_', ' ') || confidence
            }
          </p>
        </div>
        {volume_ratio && (
          <div>
            <span className="text-sm text-gray-400">Volume</span>
            <p className="text-lg font-semibold text-white">
              {volume_ratio}x
            </p>
          </div>
        )}
      </div>

      {/* Targets Section */}
      {(entry || stop_loss || target_1) && (
        <div className="grid grid-cols-4 gap-2 mb-3 text-sm">
          {entry && (
            <div className="text-center p-2 bg-blue-500/10 rounded-lg">
              <span className="text-gray-400 block">Entry</span>
              <span className="font-semibold text-blue-400">
                ₹{Number(entry).toFixed(2)}
              </span>
            </div>
          )}
          {stop_loss && (
            <div className="text-center p-2 bg-red-500/10 rounded-lg">
              <span className="text-gray-400 block">SL</span>
              <span className="font-semibold text-red-400">
                ₹{Number(stop_loss).toFixed(2)}
              </span>
            </div>
          )}
          {target_1 && (
            <div className="text-center p-2 bg-green-500/10 rounded-lg">
              <span className="text-gray-400 block">T1</span>
              <span className="font-semibold text-green-400">
                ₹{Number(target_1).toFixed(2)}
              </span>
            </div>
          )}
          {target_2 && (
            <div className="text-center p-2 bg-green-500/10 rounded-lg">
              <span className="text-gray-400 block">T2</span>
              <span className="font-semibold text-green-400">
                ₹{Number(target_2).toFixed(2)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Score Breakdown */}
      {showScoreBreakdown && score_details && (
        <div className="border-t border-white/10 pt-3 mt-3">
          <p className="text-sm font-medium text-gray-300 mb-2">
            Score Breakdown
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {score_details.rs_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-400">Rel. Strength</span>
                <span className="font-medium text-white">{score_details.rs_score}/20</span>
              </div>
            )}
            {score_details.volume_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-400">Volume</span>
                <span className="font-medium text-white">{score_details.volume_score}/25</span>
              </div>
            )}
            {score_details.range_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-400">Price Action</span>
                <span className="font-medium text-white">{score_details.range_score}/20</span>
              </div>
            )}
            {score_details.ema_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-400">EMA Alignment</span>
                <span className="font-medium text-white">{score_details.ema_score}/20</span>
              </div>
            )}
            {score_details.gap_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-400">Gap</span>
                <span className="font-medium text-white">{score_details.gap_score}/15</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => onViewDetails?.(stock)}
          className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          View Details
        </button>
        <button
          onClick={() => onAddToWatchlist?.(stock)}
          className="px-4 py-2 border border-white/20 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Watchlist
        </button>
      </div>
    </div>
  );
});

ScannerCard.displayName = 'ScannerCard';

export default ScannerCard;
