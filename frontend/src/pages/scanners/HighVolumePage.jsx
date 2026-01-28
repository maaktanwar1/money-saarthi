// frontend/src/pages/scanners/HighVolumePage.jsx
/**
 * High Volume Scanner Page
 * 68%+ Win Rate - Identify institutional volume patterns
 */

import React, { useState, useCallback } from 'react';
import { useHighVolumeScanner } from '../../hooks/useScannerData';
import { ScannerTable, ScannerFilters, SignalBadge } from '../../components/scanners';
import PageLayout from '../../components/PageLayout';
import { Zap, RefreshCw } from 'lucide-react';

const HighVolumePage = () => {
  const [filters, setFilters] = useState({
    minScore: 60,
    minVolumeRatio: 1.5,
    fnoOnly: false,
    autoRefresh: false,
    limit: 50,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useHighVolumeScanner(filters);

  const handleViewDetails = useCallback((stock) => {
    console.log('View details:', stock.symbol);
  }, []);

  // Custom columns
  const columns = [
    { key: 'symbol', label: 'Symbol', sortable: true },
    { key: 'ltp', label: 'LTP', sortable: true, format: 'currency' },
    { key: 'change_percent', label: 'Change %', sortable: true, format: 'percent' },
    { 
      key: 'volume_ratio', 
      label: 'Vol Ratio', 
      sortable: true,
      render: (value) => (
        <span className={`font-bold ${
          value >= 5 ? 'text-purple-600' :
          value >= 3 ? 'text-blue-600' :
          value >= 2 ? 'text-green-600' : 'text-gray-600'
        }`}>
          {value?.toFixed(1)}x
        </span>
      )
    },
    { 
      key: 'volume', 
      label: 'Volume', 
      sortable: true,
      render: (value) => {
        if (value >= 10000000) return (value / 10000000).toFixed(2) + ' Cr';
        if (value >= 100000) return (value / 100000).toFixed(2) + ' L';
        return value?.toLocaleString('en-IN') || '-';
      }
    },
    { 
      key: 'pattern', 
      label: 'Pattern', 
      sortable: true,
      render: (value) => <SignalBadge signal={value} size="sm" />
    },
    { key: 'signal', label: 'Signal', sortable: true },
    { key: 'confidence', label: 'Confidence', sortable: true },
  ];

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-violet-500/20">
              <Zap className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">High Volume Scanner</h1>
              <p className="text-gray-400 text-sm">68%+ Win Rate • Identify institutional volume patterns</p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 disabled:opacity-50 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            {isFetching ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 p-4 rounded-xl bg-slate-800/50 border border-white/10">
          <ScannerFilters
            filters={filters}
            onChange={setFilters}
            scannerType="high_volume"
            showVolumeFilter
          />
        </div>

        {/* Volume Patterns Legend */}
        <div className="mb-6 p-4 rounded-xl bg-slate-800/50 border border-white/10">
          <h3 className="font-semibold text-white mb-3">Volume Patterns</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-green-500/10 border-l-4 border-green-500">
              <span className="font-medium text-green-400">ACCUMULATION</span>
              <p className="text-green-400/70 text-xs mt-1">Vol 2x, price +0.5-2%</p>
            </div>
            <div className="p-3 rounded-lg bg-violet-500/10 border-l-4 border-violet-500">
              <span className="font-medium text-violet-400">BREAKOUT ALERT</span>
              <p className="text-violet-400/70 text-xs mt-1">Vol 3x+, price +2%+</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-500/10 border-l-4 border-orange-500">
              <span className="font-medium text-orange-400">CLIMAX MOVE</span>
              <p className="text-orange-400/70 text-xs mt-1">Vol 5x+, exhaustion</p>
            </div>
            <div className="p-3 rounded-lg bg-red-500/10 border-l-4 border-red-500">
              <span className="font-medium text-red-400">DISTRIBUTION</span>
              <p className="text-red-400/70 text-xs mt-1">Vol 2x, price down</p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-500/10 border-l-4 border-yellow-500">
              <span className="font-medium text-yellow-400">DIVERGENCE</span>
              <p className="text-yellow-400/70 text-xs mt-1">Vol 1.5x, price flat</p>
            </div>
          </div>
        </div>

        {isError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 mb-6">
            <p className="text-red-400">Error: {error?.message}</p>
          </div>
        )}

        {/* Table */}
        <div className="rounded-xl bg-slate-800/50 border border-white/10 overflow-hidden">
          <ScannerTable
            data={data?.data || []}
            columns={columns}
            loading={isLoading}
            onRowClick={handleViewDetails}
            emptyMessage="No high volume stocks found"
          />
        </div>
      </div>
    </PageLayout>
  );
};

export default HighVolumePage;
