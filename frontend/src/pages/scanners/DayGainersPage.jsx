// frontend/src/pages/scanners/DayGainersPage.jsx
/**
 * Day Gainers Scanner Page - Optimized
 * 70%+ Win Rate - Identifies intraday momentum stocks
 * Uses central store, virtualization, and skeletons
 */

import React, { useState, useCallback, useMemo } from 'react';
import { useDayGainersScanner } from '../../hooks/useScannerDataEnhanced';
import { ScannerCard, ScannerTable, ScannerFilters } from '../../components/scanners';
import { CardSkeleton, TableSkeleton } from '../../components/skeletons';
import { VirtualTable, VirtualGrid } from '../../components/VirtualList';

const DayGainersPage = () => {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [filters, setFilters] = useState({
    minScore: 75,
    fnoOnly: false,
    autoRefresh: false,
    limit: 50,
  });

  // Use enhanced hook with store sync
  const { data, stocks, count, isLoading, isError, error, refetch, isFetching, cached } = useDayGainersScanner(filters);

  // Table columns for VirtualTable
  const tableColumns = useMemo(() => [
    { key: 'symbol', header: 'Symbol', width: '120px', render: (val) => <span className="font-bold">{val}</span> },
    { key: 'price', header: 'Price', width: '100px', align: 'right', render: (val) => `₹${val?.toLocaleString()}` },
    { key: 'change', header: 'Change', width: '100px', align: 'right', render: (val) => (
      <span className={val > 0 ? 'text-green-400' : 'text-red-400'}>{val > 0 ? '+' : ''}{val?.toFixed(2)}%</span>
    )},
    { key: 'volume', header: 'Volume', width: '120px', align: 'right', render: (val) => (val / 100000).toFixed(2) + 'L' },
    { key: 'score', header: 'Score', width: '80px', align: 'center', render: (val) => (
      <span className={`px-2 py-1 rounded text-xs font-bold ${val >= 80 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
        {val}
      </span>
    )},
  ], []);

  const handleViewDetails = useCallback((stock) => {
    // Navigate to stock details or open modal
    window.open(`/chart/${stock.symbol}`, '_blank');
  }, []);

  const handleAddToWatchlist = useCallback((stock) => {
    // Add to watchlist - could use useWatchlist hook
    console.log('Add to watchlist:', stock.symbol);
  }, []);

  // Render card for VirtualGrid
  const renderStockCard = useCallback((stock, index) => (
    <ScannerCard
      key={stock.symbol}
      stock={stock}
      onViewDetails={handleViewDetails}
      onAddToWatchlist={handleAddToWatchlist}
      showScoreBreakdown
    />
  ), [handleViewDetails, handleAddToWatchlist]);

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Day Gainers Scanner
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                70%+ Win Rate • Intraday momentum stocks with high probability
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* View Toggle */}
              <div className="flex bg-white/10 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-violet-500 text-white shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'table'
                      ? 'bg-violet-500 text-white shadow'
                      : 'text-gray-400 hover:text-white'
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

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Filters */}
        <ScannerFilters
          filters={filters}
          onChange={setFilters}
          scannerType="day_gainers"
        />

        {/* Stats Bar */}
        {(stocks.length > 0 || cached) && (
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white/5 border border-white/10 rounded-xl">
            <div className="text-sm">
              <span className="text-gray-400">Results: </span>
              <span className="font-semibold text-white">{count}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Last Updated: </span>
              <span className="font-semibold text-white">
                {data?.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'N/A'}
              </span>
            </div>
            {cached && (
              <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs font-medium">
                Cached
              </span>
            )}
            {isFetching && !isLoading && (
              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs font-medium animate-pulse">
                Updating...
              </span>
            )}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-6">
            <p className="text-red-400">
              Error loading data: {error?.message || 'Unknown error'}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-2 text-sm text-red-300 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {viewMode === 'cards' ? (
          <div className="grid grid-cols-3 gap-4">
            {isLoading ? (
              // Skeleton loading state
              [...Array(6)].map((_, i) => <CardSkeleton key={i} />)
            ) : stocks.length > 0 ? (
              // Use VirtualGrid for many items, regular grid for few
              stocks.length > 20 ? (
                <div className="col-span-full">
                  <VirtualGrid
                    items={stocks}
                    columns={3}
                    rowHeight={200}
                    containerHeight={800}
                    gap={16}
                    renderItem={renderStockCard}
                  />
                </div>
              ) : (
                stocks.map((stock) => (
                  <ScannerCard
                    key={stock.symbol}
                    stock={stock}
                    onViewDetails={handleViewDetails}
                    onAddToWatchlist={handleAddToWatchlist}
                    showScoreBreakdown
                  />
                ))
              )
            ) : null}
          </div>
        ) : (
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            {isLoading ? (
              <TableSkeleton rows={10} columns={5} />
            ) : stocks.length > 0 ? (
              // Use VirtualTable for performance
              <VirtualTable
                items={stocks}
                columns={tableColumns}
                rowHeight={52}
                containerHeight={600}
                onRowClick={handleViewDetails}
                emptyMessage="No day gainers found matching your criteria"
              />
            ) : null}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && stocks.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">
              No day gainers found matching your criteria
            </p>
            <button
              onClick={() => setFilters({ ...filters, minScore: 60 })}
              className="text-violet-400 hover:text-violet-300 font-medium"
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
