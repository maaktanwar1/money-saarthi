/**
 * Skeleton Components - Perceived Performance
 * Show loading states while data is being fetched
 */

import React from 'react';

/**
 * Base Skeleton - Animated pulse effect
 */
export const Skeleton = ({ className = '', style = {} }) => (
  <div
    className={`animate-pulse bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 bg-[length:200%_100%] rounded ${className}`}
    style={style}
  />
);

/**
 * Table Skeleton - For stock tables
 */
export const TableSkeleton = ({ rows = 5, columns = 5 }) => (
  <div className="w-full">
    {/* Header */}
    <div className="flex gap-4 p-3 border-b border-slate-700 mb-2">
      {Array(columns).fill(0).map((_, i) => (
        <Skeleton key={`header-${i}`} className="h-4 flex-1" />
      ))}
    </div>
    
    {/* Rows */}
    {Array(rows).fill(0).map((_, rowIndex) => (
      <div 
        key={`row-${rowIndex}`} 
        className="flex gap-4 p-3 border-b border-slate-800/50"
        style={{ animationDelay: `${rowIndex * 50}ms` }}
      >
        {Array(columns).fill(0).map((_, colIndex) => (
          <Skeleton 
            key={`cell-${rowIndex}-${colIndex}`} 
            className="h-4 flex-1"
            style={{ animationDelay: `${(rowIndex * columns + colIndex) * 20}ms` }}
          />
        ))}
      </div>
    ))}
  </div>
);

/**
 * Card Skeleton - For dashboard cards
 */
export const CardSkeleton = ({ showChart = false }) => (
  <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4">
    {/* Header */}
    <div className="flex justify-between items-center mb-4">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-4 w-16" />
    </div>
    
    {/* Content */}
    <div className="space-y-3">
      <Skeleton className="h-8 w-32" />
      <div className="flex gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
    
    {/* Chart placeholder */}
    {showChart && (
      <div className="mt-4">
        <Skeleton className="h-32 w-full" />
      </div>
    )}
  </div>
);

/**
 * Stats Card Skeleton - For market stats
 */
export const StatsCardSkeleton = () => (
  <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4 flex flex-col">
    <Skeleton className="h-4 w-20 mb-2" />
    <Skeleton className="h-8 w-28 mb-2" />
    <Skeleton className="h-3 w-16" />
  </div>
);

/**
 * Chart Skeleton - For chart areas
 */
export const ChartSkeleton = ({ height = 300 }) => (
  <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4">
    {/* Title */}
    <div className="flex justify-between items-center mb-4">
      <Skeleton className="h-5 w-32" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16 rounded-md" />
        <Skeleton className="h-6 w-16 rounded-md" />
      </div>
    </div>
    
    {/* Chart area */}
    <Skeleton className="w-full rounded-lg" style={{ height }} />
    
    {/* Legend */}
    <div className="flex gap-4 mt-4">
      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-3 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-3 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  </div>
);

/**
 * List Item Skeleton - For stock list items
 */
export const ListItemSkeleton = () => (
  <div className="flex items-center justify-between p-3 border-b border-slate-800/50">
    <div className="flex items-center gap-3">
      <Skeleton className="h-8 w-8 rounded-full" />
      <div className="space-y-1">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-14" />
      </div>
    </div>
    <div className="text-right space-y-1">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-3 w-12" />
    </div>
  </div>
);

/**
 * Stock List Skeleton - For watchlist/scanner results
 */
export const StockListSkeleton = ({ count = 8 }) => (
  <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden">
    {/* Header */}
    <div className="p-3 border-b border-slate-700 flex justify-between items-center">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-6 w-6 rounded" />
    </div>
    
    {/* List */}
    <div>
      {Array(count).fill(0).map((_, i) => (
        <ListItemSkeleton key={i} />
      ))}
    </div>
  </div>
);

/**
 * Option Chain Skeleton - For option chain table
 */
export const OptionChainSkeleton = ({ rows = 10 }) => (
  <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden">
    {/* Header */}
    <div className="p-4 border-b border-slate-700 flex justify-between items-center">
      <div className="flex gap-4">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <Skeleton className="h-6 w-40" />
    </div>
    
    {/* Column headers */}
    <div className="grid grid-cols-7 gap-2 p-3 bg-slate-800/50 text-xs">
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-full bg-yellow-500/20" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-full" />
    </div>
    
    {/* Rows */}
    {Array(rows).fill(0).map((_, i) => (
      <div key={i} className="grid grid-cols-7 gap-2 p-3 border-b border-slate-800/30">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-5 w-full rounded bg-yellow-500/10" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
    ))}
  </div>
);

/**
 * Dashboard Skeleton - Full dashboard loading state
 */
export const DashboardSkeleton = () => (
  <div className="space-y-6">
    {/* Stats row */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array(4).fill(0).map((_, i) => (
        <StatsCardSkeleton key={i} />
      ))}
    </div>
    
    {/* Main content */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <ChartSkeleton height={400} />
      </div>
      <StockListSkeleton count={6} />
    </div>
    
    {/* Scanner cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array(6).fill(0).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  </div>
);

/**
 * Scanner Page Skeleton
 */
export const ScannerPageSkeleton = () => (
  <div className="space-y-4">
    {/* Filters */}
    <div className="flex gap-4 p-4 bg-slate-900/80 border border-slate-700/50 rounded-xl">
      <Skeleton className="h-10 w-32 rounded-lg" />
      <Skeleton className="h-10 w-32 rounded-lg" />
      <Skeleton className="h-10 w-24 rounded-lg" />
      <Skeleton className="h-10 w-10 rounded-lg ml-auto" />
    </div>
    
    {/* Table */}
    <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4">
      <TableSkeleton rows={15} columns={7} />
    </div>
  </div>
);

/**
 * Tool Page Skeleton - Generic tool loading
 */
export const ToolPageSkeleton = () => (
  <div className="space-y-4">
    {/* Header */}
    <div className="flex justify-between items-center p-4 bg-slate-900/80 border border-slate-700/50 rounded-xl">
      <Skeleton className="h-8 w-48" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-28 rounded-lg" />
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>
    </div>
    
    {/* Content */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ChartSkeleton height={350} />
      <CardSkeleton showChart />
    </div>
    
    {/* Table */}
    <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl p-4">
      <TableSkeleton rows={10} columns={6} />
    </div>
  </div>
);

export default {
  Skeleton,
  TableSkeleton,
  CardSkeleton,
  StatsCardSkeleton,
  ChartSkeleton,
  ListItemSkeleton,
  StockListSkeleton,
  OptionChainSkeleton,
  DashboardSkeleton,
  ScannerPageSkeleton,
  ToolPageSkeleton,
};
