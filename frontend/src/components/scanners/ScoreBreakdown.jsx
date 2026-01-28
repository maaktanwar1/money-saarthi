// frontend/src/components/scanners/ScoreBreakdown.jsx
/**
 * Score Breakdown Component
 * Visual breakdown of scanner scoring
 */

import React, { memo } from 'react';

const ScoreBreakdown = memo(({ scoreDetails, maxScores = {} }) => {
  if (!scoreDetails) return null;

  const defaultMaxScores = {
    rs_score: 20,
    volume_score: 25,
    range_score: 20,
    ema_score: 20,
    gap_score: 15,
    adx_score: 25,
    rsi_score: 20,
    momentum_score: 20,
    trend_score: 30,
  };

  const mergedMaxScores = { ...defaultMaxScores, ...maxScores };

  const scoreItems = Object.entries(scoreDetails)
    .filter(([key, value]) => key.endsWith('_score') && typeof value === 'number')
    .map(([key, value]) => ({
      key,
      label: key.replace('_score', '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value,
      max: mergedMaxScores[key] || 25,
    }));

  const totalScore = scoreItems.reduce((sum, item) => sum + item.value, 0);
  const totalMax = scoreItems.reduce((sum, item) => sum + item.max, 0);

  return (
    <div className="space-y-3">
      {/* Total Score */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Total Score
          </span>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {totalScore}/{totalMax}
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              totalScore >= totalMax * 0.75 ? 'bg-green-500' :
              totalScore >= totalMax * 0.5 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${(totalScore / totalMax) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Individual Scores */}
      {scoreItems.map(({ key, label, value, max }) => {
        const percentage = (value / max) * 100;
        const color = percentage >= 75 ? 'bg-green-500' :
                      percentage >= 50 ? 'bg-yellow-500' :
                      percentage >= 25 ? 'bg-orange-500' : 'bg-red-500';

        return (
          <div key={key}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {label}
              </span>
              <span className="text-xs font-medium text-gray-900 dark:text-white">
                {value}/{max}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${color}`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
        );
      })}

      {/* Additional Details */}
      <div className="pt-3 mt-3 border-t border-gray-200 dark:border-gray-700 text-xs">
        {scoreDetails.ema_aligned !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">EMA Aligned</span>
            <span className={scoreDetails.ema_aligned ? 'text-green-600' : 'text-red-600'}>
              {scoreDetails.ema_aligned ? '✓ Yes' : '✗ No'}
            </span>
          </div>
        )}
        {scoreDetails.above_vwap !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Above VWAP</span>
            <span className={scoreDetails.above_vwap ? 'text-green-600' : 'text-red-600'}>
              {scoreDetails.above_vwap ? '✓ Yes' : '✗ No'}
            </span>
          </div>
        )}
        {scoreDetails.rsi_valid !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">RSI Valid</span>
            <span className={scoreDetails.rsi_valid ? 'text-green-600' : 'text-red-600'}>
              {scoreDetails.rsi_valid ? '✓ Yes' : '✗ No'}
            </span>
          </div>
        )}
        {scoreDetails.volume_ratio !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Volume Ratio</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {scoreDetails.volume_ratio}x
            </span>
          </div>
        )}
        {scoreDetails.relative_strength !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Rel. Strength</span>
            <span className={`font-medium ${scoreDetails.relative_strength >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {scoreDetails.relative_strength >= 0 ? '+' : ''}{scoreDetails.relative_strength}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

ScoreBreakdown.displayName = 'ScoreBreakdown';

export default ScoreBreakdown;
