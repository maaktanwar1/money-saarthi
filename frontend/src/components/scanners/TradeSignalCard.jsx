// frontend/src/components/scanners/TradeSignalCard.jsx
/**
 * Trade Signal Card Component
 * Displays generated trade signals with strategy recommendations
 */

import React, { memo } from 'react';

const TradeSignalCard = memo(({ signal, loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!signal) {
    return null;
  }

  const {
    index,
    spot_price,
    direction,
    confidence,
    score,
    oi_analysis,
    technical_analysis,
    recommended_strategy,
    recommended_strikes,
    entry_criteria,
    exit_criteria,
    risk_management,
  } = signal;

  const directionColors = {
    STRONG_BULLISH: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300', border: 'border-green-500' },
    BULLISH: { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400', border: 'border-green-400' },
    STRONG_BEARISH: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300', border: 'border-red-500' },
    BEARISH: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-400', border: 'border-red-400' },
    NEUTRAL: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-400', border: 'border-yellow-400' },
  };

  const colors = directionColors[direction] || directionColors.NEUTRAL;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden border-l-4 ${colors.border}`}>
      {/* Header */}
      <div className={`${colors.bg} p-4`}>
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {index} Trade Signal
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Spot: ₹{spot_price?.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-right">
            <span className={`text-2xl font-bold ${colors.text}`}>
              {direction?.replace('_', ' ')}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Score: {score}/100 | Confidence: {confidence}%
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Recommended Strategy */}
        <div>
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
            Recommended Strategy
          </h4>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-lg font-bold text-blue-800 dark:text-blue-300">
              {recommended_strategy}
            </p>
            {recommended_strikes?.recommended && (
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                {recommended_strikes.recommended}
              </p>
            )}
          </div>
        </div>

        {/* Analysis Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* OI Analysis */}
          {oi_analysis && (
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                OI Analysis
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">PCR</span>
                  <span className="font-medium text-gray-900 dark:text-white">{oi_analysis.pcr?.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Max Pain</span>
                  <span className="font-medium text-gray-900 dark:text-white">₹{oi_analysis.max_pain}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Support</span>
                  <span className="font-medium text-green-600">₹{oi_analysis.support}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Resistance</span>
                  <span className="font-medium text-red-600">₹{oi_analysis.resistance}</span>
                </div>
              </div>
            </div>
          )}

          {/* Technical Analysis */}
          {technical_analysis && (
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                Technical Analysis
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">EMA Trend</span>
                  <span className={`font-medium capitalize ${
                    technical_analysis.ema_trend === 'bullish' ? 'text-green-600' :
                    technical_analysis.ema_trend === 'bearish' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {technical_analysis.ema_trend}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">RSI</span>
                  <span className="font-medium text-gray-900 dark:text-white">{technical_analysis.rsi?.toFixed(1)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">RSI Signal</span>
                  <span className={`font-medium capitalize ${
                    technical_analysis.rsi_signal === 'bullish' ? 'text-green-600' :
                    technical_analysis.rsi_signal === 'bearish' ? 'text-red-600' :
                    technical_analysis.rsi_signal === 'overbought' ? 'text-orange-600' :
                    technical_analysis.rsi_signal === 'oversold' ? 'text-blue-600' : 'text-yellow-600'
                  }`}>
                    {technical_analysis.rsi_signal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">EMA Aligned</span>
                  <span className={`font-medium ${technical_analysis.ema_aligned ? 'text-green-600' : 'text-gray-600'}`}>
                    {technical_analysis.ema_aligned ? 'Yes ✓' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Entry Criteria */}
        {entry_criteria && entry_criteria.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
              Entry Criteria
            </h4>
            <ul className="space-y-1">
              {entry_criteria.map((criteria, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="text-green-500 mt-0.5">✓</span>
                  {criteria}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Exit Criteria */}
        {exit_criteria && exit_criteria.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
              Exit Criteria
            </h4>
            <ul className="space-y-1">
              {exit_criteria.map((criteria, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="text-blue-500 mt-0.5">•</span>
                  {criteria}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Risk Management */}
        {risk_management && (
          <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-300 uppercase mb-2">
              ⚠️ Risk Management
            </h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(risk_management).map(([key, value]) => (
                <div key={key}>
                  <span className="text-gray-600 dark:text-gray-400 capitalize">
                    {key.replace(/_/g, ' ')}:
                  </span>
                  <span className="ml-1 font-medium text-gray-900 dark:text-white">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

TradeSignalCard.displayName = 'TradeSignalCard';

export default TradeSignalCard;
