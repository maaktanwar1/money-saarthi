// frontend/src/components/scanners/OICompassWidget.jsx
/**
 * OI Compass Widget Component
 * Displays Open Interest analysis for index options
 */

import React, { memo } from 'react';

const OICompassWidget = memo(({ data, loading = false, error = null }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <p className="text-red-500">Error loading OI data: {error}</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const {
    pcr,
    max_pain,
    support,
    resistance,
    spot_price,
    total_call_oi,
    total_put_oi,
    signal,
    signal_strength,
    confidence,
    recommendation,
    strategy,
  } = data;

  const signalColors = {
    BULLISH: 'bg-green-500',
    MILDLY_BULLISH: 'bg-green-400',
    BEARISH: 'bg-red-500',
    MILDLY_BEARISH: 'bg-red-400',
    NEUTRAL: 'bg-yellow-500',
  };

  const formatNumber = (num) => {
    if (num >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (num >= 1000) return (num / 1000).toFixed(2) + ' K';
    return num?.toLocaleString('en-IN') || '-';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          OI Compass
        </h3>
        <div className={`px-4 py-2 rounded-full text-white font-medium ${signalColors[signal] || 'bg-gray-500'}`}>
          {signal} ({signal_strength})
        </div>
      </div>

      {/* Spot vs Max Pain Visual */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Support</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">Max Pain</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">Resistance</span>
        </div>
        <div className="relative h-8 bg-gradient-to-r from-green-200 via-yellow-200 to-red-200 rounded-full">
          {/* Support marker */}
          <div 
            className="absolute w-3 h-3 bg-green-600 rounded-full top-1/2 transform -translate-y-1/2"
            style={{ left: '10%' }}
            title={`Support: ₹${support}`}
          ></div>
          {/* Max Pain marker */}
          <div 
            className="absolute w-3 h-3 bg-yellow-600 rounded-full top-1/2 transform -translate-y-1/2"
            style={{ left: '50%' }}
            title={`Max Pain: ₹${max_pain}`}
          ></div>
          {/* Resistance marker */}
          <div 
            className="absolute w-3 h-3 bg-red-600 rounded-full top-1/2 transform -translate-y-1/2"
            style={{ left: '90%' }}
            title={`Resistance: ₹${resistance}`}
          ></div>
          {/* Spot price marker */}
          {spot_price && support && resistance && (
            <div 
              className="absolute w-4 h-4 bg-blue-600 rounded-full top-1/2 transform -translate-y-1/2 border-2 border-white shadow-lg z-10"
              style={{ 
                left: `${Math.min(90, Math.max(10, ((spot_price - support) / (resistance - support)) * 80 + 10))}%` 
              }}
              title={`Spot: ₹${spot_price}`}
            ></div>
          )}
        </div>
        <div className="flex justify-between mt-2 text-sm font-medium">
          <span className="text-green-600">₹{support}</span>
          <span className="text-yellow-600">₹{max_pain}</span>
          <span className="text-red-600">₹{resistance}</span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-gray-400">Spot Price</p>
          <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
            ₹{spot_price?.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-gray-400">PCR</p>
          <p className={`text-xl font-bold ${pcr > 1 ? 'text-green-600' : pcr < 0.9 ? 'text-red-600' : 'text-yellow-600'}`}>
            {pcr?.toFixed(3)}
          </p>
        </div>
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-gray-400">Confidence</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {confidence}%
          </p>
        </div>
      </div>

      {/* OI Breakdown */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-3 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Put OI</p>
          <p className="text-lg font-bold text-green-600">{formatNumber(total_put_oi)}</p>
        </div>
        <div className="p-3 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Call OI</p>
          <p className="text-lg font-bold text-red-600">{formatNumber(total_call_oi)}</p>
        </div>
      </div>

      {/* Recommendation */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Recommendation</p>
        <p className="text-gray-900 dark:text-white font-medium mb-3">{recommendation}</p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Strategy:</span>
          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium">
            {strategy}
          </span>
        </div>
      </div>
    </div>
  );
});

OICompassWidget.displayName = 'OICompassWidget';

export default OICompassWidget;
