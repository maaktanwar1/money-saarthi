// frontend/src/components/scanners/ScannerTable.jsx
/**
 * Scanner Results Table Component
 * Displays scanner results in a sortable table format
 */

import React, { useState, useMemo, memo } from 'react';

const ScannerTable = memo(({ 
  data = [], 
  columns = [],
  onRowClick,
  onSort,
  loading = false,
  emptyMessage = 'No results found'
}) => {
  const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });

  const defaultColumns = [
    { key: 'symbol', label: 'Symbol', sortable: true },
    { key: 'ltp', label: 'LTP', sortable: true, format: 'currency' },
    { key: 'change_percent', label: 'Change %', sortable: true, format: 'percent' },
    { key: 'score', label: 'Score', sortable: true },
    { key: 'signal', label: 'Signal', sortable: true },
    { key: 'confidence', label: 'Confidence', sortable: true },
    { key: 'volume_ratio', label: 'Vol Ratio', sortable: true, format: 'number' },
  ];

  const displayColumns = columns.length > 0 ? columns : defaultColumns;

  const sortedData = useMemo(() => {
    if (!data.length) return [];
    
    const sorted = [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      
      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
    });
    
    return sorted;
  }, [data, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
    onSort?.({ key, direction: sortConfig.direction === 'desc' ? 'asc' : 'desc' });
  };

  const formatValue = (value, format) => {
    if (value === null || value === undefined) return '-';
    
    switch (format) {
      case 'currency':
        return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      case 'percent':
        const isPositive = value >= 0;
        return (
          <span className={isPositive ? 'text-green-400' : 'text-red-400'}>
            {isPositive ? '+' : ''}{value.toFixed(2)}%
          </span>
        );
      case 'number':
        return typeof value === 'number' ? value.toFixed(2) : value;
      default:
        return value;
    }
  };

  const renderSignal = (signal) => {
    const colors = {
      BUY: 'bg-green-500/20 text-green-400',
      STRONG_BUY: 'bg-green-500/30 text-green-300',
      SHORT: 'bg-red-500/20 text-red-400',
      STRONG_SHORT: 'bg-red-500/30 text-red-300',
      BOUNCE: 'bg-blue-500/20 text-blue-400',
      HOLD: 'bg-slate-500/20 text-gray-400',
      WATCH: 'bg-yellow-500/20 text-yellow-400',
      CAUTION: 'bg-orange-500/20 text-orange-400',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[signal] || colors.HOLD}`}>
        {signal}
      </span>
    );
  };

  const renderConfidence = (confidence) => {
    // Convert numeric confidence to label if needed
    let label = confidence;
    let colorClass = '';
    
    if (typeof confidence === 'number') {
      if (confidence >= 80) {
        label = 'Very High';
        colorClass = 'text-green-400 font-semibold';
      } else if (confidence >= 65) {
        label = 'High';
        colorClass = 'text-green-500';
      } else if (confidence >= 50) {
        label = 'Medium';
        colorClass = 'text-yellow-400';
      } else if (confidence >= 35) {
        label = 'Low';
        colorClass = 'text-orange-400';
      } else {
        label = 'Very Low';
        colorClass = 'text-red-400';
      }
      label = `${label} (${confidence}%)`;
    } else if (typeof confidence === 'string') {
      const colors = {
        very_high: 'text-green-400 font-semibold',
        high: 'text-green-500',
        medium: 'text-yellow-400',
        low: 'text-orange-400',
        very_low: 'text-red-400',
      };
      colorClass = colors[confidence] || '';
      label = confidence?.replace('_', ' ');
    }
    
    return (
      <span className={`capitalize ${colorClass}`}>
        {label}
      </span>
    );
  };

  const renderCell = (row, column) => {
    const value = row[column.key];
    
    if (column.key === 'signal') {
      return renderSignal(value);
    }
    
    if (column.key === 'confidence') {
      return renderConfidence(value);
    }
    
    if (column.render) {
      return column.render(value, row);
    }
    
    return formatValue(value, column.format);
  };

  if (loading) {
    return (
      <div className="w-full overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-slate-800/50">
            <tr>
              {displayColumns.map(col => (
                <th key={col.key} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="animate-pulse">
                {displayColumns.map(col => (
                  <td key={col.key} className="px-4 py-4">
                    <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="min-w-full divide-y divide-white/10">
        <thead className="bg-slate-800/50">
          <tr>
            {displayColumns.map(col => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={`px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider ${
                  col.sortable ? 'cursor-pointer hover:bg-slate-700/50' : ''
                }`}
              >
                <div className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && sortConfig.key === col.key && (
                    <span className="text-violet-400">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {sortedData.map((row, index) => (
            <tr
              key={row.symbol || index}
              onClick={() => onRowClick?.(row)}
              className={`hover:bg-slate-700/50 ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {displayColumns.map(col => (
                <td key={col.key} className="px-4 py-4 whitespace-nowrap text-sm text-gray-200">
                  {renderCell(row, col)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

ScannerTable.displayName = 'ScannerTable';

export default ScannerTable;
