// frontend/src/pages/scanners/SwingScannerPage.jsx
/**
 * Swing Scanner Page
 * 65%+ Win Rate - 5-10 day trend-following trades
 */

import React, { useState, useCallback } from 'react';
import { useSwingScanner } from '../../hooks/useScannerData';
import { ScannerCard, ScannerTable, ScannerFilters } from '../../components/scanners';

const SwingScannerPage = () => {
  const [viewMode, setViewMode] = useState('cards');
  const [filters, setFilters] = useState({
    minScore: 65,
    direction: 'bullish',
    fnoOnly: false,
    autoRefresh: false,
    limit: 50,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useSwingScanner(filters);

  const handleViewDetails = useCallback((stock) => {
    console.log('View details:', stock.symbol);
  }, []);

  const handleAddToWatchlist = useCallback((stock) => {
    console.log('Add to watchlist:', stock.symbol);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Swing Scanner
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                65%+ Win Rate • 5-10 day trend-following trades
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    viewMode === 'cards' ? 'bg-white dark:bg-gray-600 shadow' : ''
                  }`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    viewMode === 'table' ? 'bg-white dark:bg-gray-600 shadow' : ''
                  }`}
                >
                  Table
                </button>
              </div>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium"
              >
                {isFetching ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ScannerFilters
          filters={filters}
          onChange={setFilters}
          scannerType="swing"
          showDirectionFilter
        />

        {/* Swing Trade Requirements */}
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
            Swing Trade Requirements
          </h3>
          <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
            <li>• EMA Alignment: Price {'>'} EMA20 {'>'} EMA50 {'>'} EMA200</li>
            <li>• ADX {'>'} 25 (strong trend)</li>
            <li>• RSI 50-70 (bullish) or 30-50 (bearish)</li>
            <li>• Entry within 3% of EMA20</li>
            <li>• Holding Period: 5-10 days</li>
          </ul>
        </div>

        {isError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-6">
            <p className="text-red-600">Error: {error?.message}</p>
          </div>
        )}

        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 animate-pulse">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-3"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-3"></div>
                  <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ))
            ) : (
              data?.data?.map((stock) => (
                <ScannerCard
                  key={stock.symbol}
                  stock={stock}
                  onViewDetails={handleViewDetails}
                  onAddToWatchlist={handleAddToWatchlist}
                  showScoreBreakdown
                />
              ))
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <ScannerTable
              data={data?.data || []}
              loading={isLoading}
              onRowClick={handleViewDetails}
              emptyMessage="No swing trade setups found"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SwingScannerPage;
