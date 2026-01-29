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
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">
                OI Compass & Trade Signals
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                70%+ Win Rate • Navigate index options using Open Interest analysis
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {/* Symbol Selector */}
              <div className="flex bg-white/10 rounded-lg p-1">
                {['NIFTY', 'BANKNIFTY'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSymbol(s)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      symbol === s
                        ? 'bg-violet-500 text-white shadow'
                        : 'text-gray-400 hover:text-white'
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
                className="px-4 py-2 border border-white/20 rounded-lg text-sm bg-slate-800 text-white focus:border-violet-500 focus:outline-none"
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
                  className="w-4 h-4 text-violet-600 rounded border-slate-600 bg-slate-700"
                />
                <span className="text-sm text-gray-300">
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
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white rounded-lg text-sm font-medium"
              >
                {(oiCompass.isFetching || tradeSignals.isFetching) ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Info Box */}
        <div className="mb-6 p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
          <h3 className="font-semibold text-purple-400 mb-2">
            How OI Compass Works
          </h3>
          <div className="grid grid-cols-3 gap-4 text-sm text-purple-300/80">
            <div>
              <strong className="text-purple-300">PCR {'>'} 1.1 & Spot {'<'} Max Pain</strong>
              <p>BULLISH - Put writers active</p>
            </div>
            <div>
              <strong className="text-purple-300">PCR {'<'} 0.9 & Spot {'>'} Max Pain</strong>
              <p>BEARISH - Call writers active</p>
            </div>
            <div>
              <strong className="text-purple-300">PCR 0.9-1.1</strong>
              <p>NEUTRAL - Sell premium strategies</p>
            </div>
          </div>
        </div>

        {/* Error States */}
        {oiCompass.isError && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
            <p className="text-red-400">OI Compass Error: {oiCompass.error?.message}</p>
          </div>
        )}
        {tradeSignals.isError && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
            <p className="text-red-400">Trade Signals Error: {tradeSignals.error?.message}</p>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-2 gap-6">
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
        <div className="mt-6 text-center text-sm text-gray-400">
          Last updated: {new Date().toLocaleTimeString()}
          {autoRefresh && ' • Auto-refreshing every 10 seconds'}
        </div>
      </div>
    </div>
  );
};

export default OICompassPage;
