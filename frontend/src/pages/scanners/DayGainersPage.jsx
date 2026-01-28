// frontend/src/pages/scanners/DayGainersPage.jsx
/**
 * Day Gainers Scanner Page
 * 70%+ Win Rate - Identifies intraday momentum stocks
 */

import React, { useState, useCallback } from 'react';
import { useDayGainersScanner } from '../../hooks/useScannerData';
import { ScannerCard, ScannerTable, ScannerFilters } from '../../components/scanners';

const DayGainersPage = () => {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [filters, setFilters] = useState({
    minScore: 75,
    fnoOnly: false,
    autoRefresh: false,
    limit: 50,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useDayGainersScanner(filters);

  const handleViewDetails = useCallback((stock) => {
    // Navigate to stock details or open modal
    console.log('View details:', stock.symbol);
  }, []);

  const handleAddToWatchlist = useCallback((stock) => {
    // Add to watchlist
    console.log('Add to watchlist:', stock.symbol);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Day Gainers Scanner
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                70%+ Win Rate • Intraday momentum stocks with high probability
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* View Toggle */}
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

              {/* Refresh Button */}
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                {isFetching && (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                )}
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <ScannerFilters
          filters={filters}
          onChange={setFilters}
          scannerType="day_gainers"
        />

        {/* Stats Bar */}
        {data && (
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="text-sm">
              <span className="text-gray-500 dark:text-gray-400">Results: </span>
              <span className="font-semibold text-gray-900 dark:text-white">{data.count}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500 dark:text-gray-400">Last Updated: </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {new Date(data.timestamp).toLocaleTimeString()}
              </span>
            </div>
            {data.cached && (
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                Cached
              </span>
            )}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg mb-6">
            <p className="text-red-600 dark:text-red-400">
              Error loading data: {error?.message || 'Unknown error'}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-2 text-sm text-red-700 dark:text-red-300 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              // Loading skeletons
              [...Array(6)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 animate-pulse">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-3"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-3"></div>
                  <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
                  <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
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
              emptyMessage="No day gainers found matching your criteria"
            />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && data?.data?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No day gainers found matching your criteria
            </p>
            <button
              onClick={() => setFilters({ ...filters, minScore: 60 })}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Try lowering the minimum score
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DayGainersPage;
