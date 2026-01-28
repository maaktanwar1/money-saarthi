// frontend/src/components/scanners/ScannerFilters.jsx
/**
 * Scanner Filters Component
 * Common filters for all scanners
 */

import React, { useState, memo } from 'react';

const SECTORS = [
  'All Sectors',
  'Banking',
  'IT',
  'Pharma',
  'Auto',
  'Energy',
  'FMCG',
  'Metals',
  'Realty',
  'Infrastructure',
  'Telecom',
  'Media',
  'Chemicals',
  'Textiles',
];

const ScannerFilters = memo(({ 
  filters, 
  onChange, 
  scannerType = 'day_gainers',
  showDirectionFilter = false,
  showModeFilter = false,
  showVolumeFilter = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="rounded-xl p-4">
      {/* Primary Filters - Always Visible */}
      <div className="flex flex-wrap gap-4 items-center">
        {/* Min Score */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-300">
            Min Score
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={filters.minScore || 65}
            onChange={(e) => handleChange('minScore', parseInt(e.target.value))}
            className="w-20 px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        {/* Sector Filter */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-300">
            Sector
          </label>
          <select
            value={filters.sector || 'All Sectors'}
            onChange={(e) => handleChange('sector', e.target.value === 'All Sectors' ? null : e.target.value)}
            className="px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white focus:border-violet-500 focus:outline-none"
          >
            {SECTORS.map(sector => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>
        </div>

        {/* FNO Only Toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.fnoOnly || false}
            onChange={(e) => handleChange('fnoOnly', e.target.checked)}
            className="w-4 h-4 text-violet-600 rounded border-slate-600 bg-slate-700 focus:ring-violet-500"
          />
          <span className="text-sm font-medium text-gray-300">
            FNO Only
          </span>
        </label>

        {/* Direction Filter (for Swing Scanner) */}
        {showDirectionFilter && (
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-300">
              Direction
            </label>
            <select
              value={filters.direction || 'bullish'}
              onChange={(e) => handleChange('direction', e.target.value)}
              className="px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="bullish">Bullish</option>
              <option value="bearish">Bearish</option>
              <option value="both">Both</option>
            </select>
          </div>
        )}

        {/* Mode Filter (for Day Losers) */}
        {showModeFilter && (
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-300">
              Mode
            </label>
            <select
              value={filters.mode || 'both'}
              onChange={(e) => handleChange('mode', e.target.value)}
              className="px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="both">Both</option>
              <option value="short">Short Only</option>
              <option value="bounce">Bounce Only</option>
            </select>
          </div>
        )}

        {/* Volume Ratio Filter (for Volume Scanner) */}
        {showVolumeFilter && (
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-300">
              Min Volume Ratio
            </label>
            <input
              type="number"
              min="1"
              step="0.5"
              value={filters.minVolumeRatio || 1.5}
              onChange={(e) => handleChange('minVolumeRatio', parseFloat(e.target.value))}
              className="w-20 px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        )}

        {/* Auto Refresh Toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.autoRefresh || false}
            onChange={(e) => handleChange('autoRefresh', e.target.checked)}
            className="w-4 h-4 text-violet-600 rounded border-slate-600 bg-slate-700 focus:ring-violet-500"
          />
          <span className="text-sm font-medium text-gray-300">
            Auto Refresh
          </span>
        </label>

        {/* Expand/Collapse Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="ml-auto text-sm text-violet-400 hover:text-violet-300 font-medium"
        >
          {isExpanded ? 'Less Filters ▲' : 'More Filters ▼'}
        </button>
      </div>

      {/* Advanced Filters - Collapsible */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Price Range */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-300">
                Price Range
              </label>
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => handleChange('minPrice', e.target.value ? parseFloat(e.target.value) : null)}
                className="w-24 px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white placeholder-gray-500 focus:border-violet-500 focus:outline-none"
              />
              <span className="text-gray-400">to</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => handleChange('maxPrice', e.target.value ? parseFloat(e.target.value) : null)}
                className="w-24 px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white placeholder-gray-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            {/* Min Volume */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-300">
                Min Volume
              </label>
              <input
                type="number"
                placeholder="e.g., 100000"
                value={filters.minVolume || ''}
                onChange={(e) => handleChange('minVolume', e.target.value ? parseInt(e.target.value) : null)}
                className="w-32 px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white placeholder-gray-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            {/* Results Limit */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-300">
                Results
              </label>
              <select
                value={filters.limit || 50}
                onChange={(e) => handleChange('limit', parseInt(e.target.value))}
                className="px-3 py-2 border border-white/10 rounded-lg text-sm bg-slate-700 text-white focus:border-violet-500 focus:outline-none"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={200}>200</option>
              </select>
            </div>

            {/* Reset Button */}
            <button
              onClick={() => onChange({
                minScore: 65,
                fnoOnly: false,
                autoRefresh: false,
                limit: 50,
              })}
              className="px-4 py-2 text-sm text-red-400 hover:text-red-300 font-medium"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

ScannerFilters.displayName = 'ScannerFilters';

export default ScannerFilters;
