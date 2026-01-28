// frontend/src/pages/scanners/MoneyFlowPage.jsx
/**
 * Money Flow Tool Page
 * 72%+ Win Rate - Track smart money (institutional activity)
 */

import React, { useState, useCallback } from 'react';
import { useMoneyFlowScanner } from '../../hooks/useScannerData';
import { ScannerTable, ScannerFilters, SignalBadge } from '../../components/scanners';

const MoneyFlowPage = () => {
  const [filters, setFilters] = useState({
    minScore: 60,
    minConfidence: 60,
    fnoOnly: false,
    autoRefresh: false,
    limit: 50,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useMoneyFlowScanner(filters);

  const handleViewDetails = useCallback((stock) => {
    console.log('View details:', stock.symbol);
  }, []);

  // Custom columns for money flow
  const columns = [
    { key: 'symbol', label: 'Symbol', sortable: true },
    { key: 'ltp', label: 'LTP', sortable: true, format: 'currency' },
    { 
      key: 'mfi', 
      label: 'MFI', 
      sortable: true,
      render: (value) => (
        <span className={`font-medium ${
          value > 80 ? 'text-green-600' : 
          value > 60 ? 'text-green-500' : 
          value < 20 ? 'text-red-600' : 
          value < 40 ? 'text-red-500' : 'text-yellow-600'
        }`}>
          {value?.toFixed(1)}
        </span>
      )
    },
    { 
      key: 'mfi_signal', 
      label: 'MFI Signal', 
      sortable: true,
      render: (value) => (
        <span className="text-sm capitalize">{value?.replace(/_/g, ' ')}</span>
      )
    },
    { 
      key: 'divergence', 
      label: 'Divergence', 
      sortable: true,
      render: (value) => value ? (
        <SignalBadge signal={value.toUpperCase()} size="sm" />
      ) : <span className="text-gray-400">-</span>
    },
    { key: 'signal', label: 'Signal', sortable: true },
    { key: 'confidence', label: 'Confidence', sortable: true },
    { 
      key: 'smart_money_flow', 
      label: 'Flow', 
      sortable: true,
      render: (value) => (
        <span className={`capitalize font-medium ${
          value === 'inflow' ? 'text-green-600' : 
          value === 'outflow' ? 'text-red-600' : 'text-gray-600'
        }`}>
          {value === 'inflow' ? '↑ ' : value === 'outflow' ? '↓ ' : ''}{value}
        </span>
      )
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Money Flow Tool
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                72%+ Win Rate • Track institutional (smart money) activity
              </p>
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ScannerFilters
          filters={filters}
          onChange={setFilters}
          scannerType="money_flow"
        />

        {/* MFI Legend */}
        <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
            Money Flow Index (MFI) Signals
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
              <span className="font-medium text-green-800 dark:text-green-300">MFI {'>'} 80</span>
              <p className="text-green-600 dark:text-green-400">Strong Accumulation (BUY)</p>
            </div>
            <div className="p-3 bg-green-50/50 dark:bg-green-900/10 rounded">
              <span className="font-medium text-green-700 dark:text-green-400">MFI 60-80</span>
              <p className="text-green-600 dark:text-green-400">Quiet Buying</p>
            </div>
            <div className="p-3 bg-red-50/50 dark:bg-red-900/10 rounded">
              <span className="font-medium text-red-700 dark:text-red-400">MFI 20-40</span>
              <p className="text-red-600 dark:text-red-400">Quiet Selling</p>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded">
              <span className="font-medium text-red-800 dark:text-red-300">MFI {'<'} 20</span>
              <p className="text-red-600 dark:text-red-400">Strong Selling (SHORT)</p>
            </div>
          </div>
        </div>

        {/* Divergence Info */}
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
            Divergence Signals (High Probability)
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-blue-700 dark:text-blue-400">Bullish Divergence</span>
              <p className="text-blue-600 dark:text-blue-400">Price makes lower low, MFI makes higher low → BUY</p>
            </div>
            <div>
              <span className="font-medium text-blue-700 dark:text-blue-400">Bearish Divergence</span>
              <p className="text-blue-600 dark:text-blue-400">Price makes higher high, MFI makes lower high → SHORT</p>
            </div>
          </div>
        </div>

        {isError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-6">
            <p className="text-red-600">Error: {error?.message}</p>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <ScannerTable
            data={data?.data || []}
            columns={columns}
            loading={isLoading}
            onRowClick={handleViewDetails}
            emptyMessage="No money flow signals found"
          />
        </div>
      </div>
    </div>
  );
};

export default MoneyFlowPage;
