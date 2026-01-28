// frontend/src/pages/scanners/DayLosersPage.jsx
/**
 * Day Losers Scanner Page
 * 65%+ Win Rate - Dual mode: SHORT or BOUNCE plays
 */

import React, { useState, useCallback } from 'react';
import { useDayLosersScanner } from '../../hooks/useScannerData';
import { ScannerCard, ScannerTable, ScannerFilters } from '../../components/scanners';

const DayLosersPage = () => {
  const [viewMode, setViewMode] = useState('cards');
  const [filters, setFilters] = useState({
    minScore: 65,
    mode: 'both',
    fnoOnly: false,
    autoRefresh: false,
    limit: 50,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useDayLosersScanner(filters);

  const handleViewDetails = useCallback((stock) => {
    console.log('View details:', stock.symbol);
  }, []);

  const handleAddToWatchlist = useCallback((stock) => {
    console.log('Add to watchlist:', stock.symbol);
  }, []);

  // Custom columns for day losers
  const columns = [
    { key: 'symbol', label: 'Symbol', sortable: true },
    { key: 'ltp', label: 'LTP', sortable: true, format: 'currency' },
    { key: 'change_percent', label: 'Change %', sortable: true, format: 'percent' },
    { key: 'score', label: 'Score', sortable: true },
    { key: 'signal', label: 'Signal', sortable: true },
    { key: 'confidence', label: 'Confidence', sortable: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Day Losers Scanner
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                65%+ Win Rate • SHORT or BOUNCE opportunities
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'table'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow'
                      : 'text-gray-600 dark:text-gray-400'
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
          scannerType="day_losers"
          showModeFilter
        />

        {/* Mode Legend */}
        <div className="flex gap-4 mb-6 p-3 bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              SHORT - Strong downtrend, take short position
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              BOUNCE - Oversold, potential reversal play
            </span>
          </div>
        </div>

        {isError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg mb-6">
            <p className="text-red-600 dark:text-red-400">
              Error: {error?.message}
            </p>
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
                />
              ))
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <ScannerTable
              data={data?.data || []}
              columns={columns}
              loading={isLoading}
              onRowClick={handleViewDetails}
              emptyMessage="No day losers found"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DayLosersPage;
