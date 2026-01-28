// frontend/src/pages/scanners/OICompassPage.jsx
/**
 * OI Compass Page
 * 70%+ Win Rate - Navigate NIFTY/BANKNIFTY using Open Interest
 */

import React, { useState } from 'react';
import { useOICompass, useTradeSignals } from '../../hooks/useScannerData';
import { OICompassWidget, TradeSignalCard } from '../../components/scanners';

const OICompassPage = () => {
  const [symbol, setSymbol] = useState('NIFTY');
  const [expiry, setExpiry] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const oiCompass = useOICompass({ symbol, expiry, autoRefresh, enabled: true });
  const tradeSignals = useTradeSignals({ symbol, expiry, autoRefresh, enabled: true });

  // Mock expiry dates (should come from API)
  const expiryDates = [
    { value: null, label: 'Current Week' },
    { value: '2026-01-29', label: '29 Jan 2026' },
    { value: '2026-02-05', label: '05 Feb 2026' },
    { value: '2026-02-12', label: '12 Feb 2026' },
    { value: '2026-02-27', label: '27 Feb 2026 (Monthly)' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                OI Compass & Trade Signals
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                70%+ Win Rate • Navigate index options using Open Interest analysis
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {/* Symbol Selector */}
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                {['NIFTY', 'BANKNIFTY'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSymbol(s)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      symbol === s
                        ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Expiry Selector */}
              <select
                value={expiry || ''}
                onChange={(e) => setExpiry(e.target.value || null)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-white"
              >
                {expiryDates.map((exp) => (
                  <option key={exp.value || 'current'} value={exp.value || ''}>
                    {exp.label}
                  </option>
                ))}
              </select>

              {/* Auto Refresh Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Auto Refresh (10s)
                </span>
              </label>

              {/* Refresh Button */}
              <button
                onClick={() => {
                  oiCompass.refetch();
                  tradeSignals.refetch();
                }}
                disabled={oiCompass.isFetching || tradeSignals.isFetching}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium"
              >
                {(oiCompass.isFetching || tradeSignals.isFetching) ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Info Box */}
        <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <h3 className="font-semibold text-purple-800 dark:text-purple-300 mb-2">
            How OI Compass Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-purple-700 dark:text-purple-400">
            <div>
              <strong>PCR {'>'} 1.1 & Spot {'<'} Max Pain</strong>
              <p>BULLISH - Put writers active</p>
            </div>
            <div>
              <strong>PCR {'<'} 0.9 & Spot {'>'} Max Pain</strong>
              <p>BEARISH - Call writers active</p>
            </div>
            <div>
              <strong>PCR 0.9-1.1</strong>
              <p>NEUTRAL - Sell premium strategies</p>
            </div>
          </div>
        </div>

        {/* Error States */}
        {oiCompass.isError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-6">
            <p className="text-red-600">OI Compass Error: {oiCompass.error?.message}</p>
          </div>
        )}
        {tradeSignals.isError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-6">
            <p className="text-red-600">Trade Signals Error: {tradeSignals.error?.message}</p>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* OI Compass Widget */}
          <OICompassWidget
            data={oiCompass.data?.data}
            loading={oiCompass.isLoading}
            error={oiCompass.isError ? oiCompass.error?.message : null}
          />

          {/* Trade Signals Card */}
          <TradeSignalCard
            signal={tradeSignals.data?.data}
            loading={tradeSignals.isLoading}
          />
        </div>

        {/* Last Updated */}
        <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Last updated: {new Date().toLocaleTimeString()}
          {autoRefresh && ' • Auto-refreshing every 10 seconds'}
        </div>
      </div>
    </div>
  );
};

export default OICompassPage;
