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
    BUY: 'bg-green-100 text-green-800 border-green-200',
    STRONG_BUY: 'bg-green-200 text-green-900 border-green-300',
    SHORT: 'bg-red-100 text-red-800 border-red-200',
    STRONG_SHORT: 'bg-red-200 text-red-900 border-red-300',
    BOUNCE: 'bg-blue-100 text-blue-800 border-blue-200',
    HOLD: 'bg-gray-100 text-gray-800 border-gray-200',
    WATCH: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    CAUTION: 'bg-orange-100 text-orange-800 border-orange-200',
  };

  const confidenceColors = {
    very_high: 'text-green-600',
    high: 'text-green-500',
    medium: 'text-yellow-600',
    low: 'text-orange-500',
    very_low: 'text-red-500',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">
            {symbol}
          </h3>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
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
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isPositive ? '+' : ''}
            {change_percent?.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Score Section */}
      <div className="flex items-center justify-between mb-3 p-2 bg-gray-50 dark:bg-gray-700 rounded">
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">Score</span>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {score}/100
          </p>
        </div>
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">Confidence</span>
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
            <span className="text-sm text-gray-500 dark:text-gray-400">Volume</span>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {volume_ratio}x
            </p>
          </div>
        )}
      </div>

      {/* Targets Section */}
      {(entry || stop_loss || target_1) && (
        <div className="grid grid-cols-4 gap-2 mb-3 text-sm">
          {entry && (
            <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
              <span className="text-gray-500 dark:text-gray-400 block">Entry</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                ₹{entry}
              </span>
            </div>
          )}
          {stop_loss && (
            <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
              <span className="text-gray-500 dark:text-gray-400 block">SL</span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                ₹{stop_loss}
              </span>
            </div>
          )}
          {target_1 && (
            <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="text-gray-500 dark:text-gray-400 block">T1</span>
              <span className="font-semibold text-green-600 dark:text-green-400">
                ₹{target_1}
              </span>
            </div>
          )}
          {target_2 && (
            <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="text-gray-500 dark:text-gray-400 block">T2</span>
              <span className="font-semibold text-green-600 dark:text-green-400">
                ₹{target_2}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Score Breakdown */}
      {showScoreBreakdown && score_details && (
        <div className="border-t border-gray-200 dark:border-gray-600 pt-3 mt-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Score Breakdown
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {score_details.rs_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">Rel. Strength</span>
                <span className="font-medium">{score_details.rs_score}/20</span>
              </div>
            )}
            {score_details.volume_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">Volume</span>
                <span className="font-medium">{score_details.volume_score}/25</span>
              </div>
            )}
            {score_details.range_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">Price Action</span>
                <span className="font-medium">{score_details.range_score}/20</span>
              </div>
            )}
            {score_details.ema_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">EMA Alignment</span>
                <span className="font-medium">{score_details.ema_score}/20</span>
              </div>
            )}
            {score_details.gap_score !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">Gap</span>
                <span className="font-medium">{score_details.gap_score}/15</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => onViewDetails?.(stock)}
          className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          View Details
        </button>
        <button
          onClick={() => onAddToWatchlist?.(stock)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors"
        >
          + Watchlist
        </button>
      </div>
    </div>
  );
});

ScannerCard.displayName = 'ScannerCard';

export default ScannerCard;
