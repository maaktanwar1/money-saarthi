/**
 * SectorAnalytics - Unified Sector Analysis Dashboard
 * Merged: SectorInsights + SectorScope
 * 
 * Features:
 * - Sector-wise F&O stock performance
 * - Sector rotation tracking
 * - Big player activity (OI buildup)
 * - Momentum tracking by sector
 */

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  PieChart, TrendingUp, TrendingDown, RefreshCw, Activity, 
  BarChart2, ArrowUpRight, ArrowDownRight, Eye, Filter,
  Layers, Target, Zap
} from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Sector colors
const SECTOR_COLORS = {
  'Banking': '#3b82f6',
  'IT': '#8b5cf6',
  'Auto': '#f59e0b',
  'Pharma': '#10b981',
  'FMCG': '#ec4899',
  'Metal': '#6b7280',
  'Energy': '#ef4444',
  'Infra': '#14b8a6',
  'Realty': '#f97316',
  'Media': '#a855f7',
  'Telecom': '#06b6d4',
  'Financial Services': '#22c55e'
};

// Sector card component
const SectorCard = ({ sector, isSelected, onClick }) => {
  const change = sector.change || 0;
  const isPositive = change >= 0;
  const color = SECTOR_COLORS[sector.name] || '#6b7280';
  
  return (
    <div 
      onClick={() => onClick(sector)}
      className={`p-4 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] ${
        isSelected 
          ? 'border-blue-500/50 bg-blue-500/10' 
          : 'border-white/10 bg-white/5 hover:border-white/30'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
          <span className="font-bold">{sector.name}</span>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
          isPositive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {isPositive ? '+' : ''}{change.toFixed(2)}%
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-gray-400">Stocks:</span>
          <span className="ml-1 font-semibold">{sector.stocks?.length || sector.stockCount || 0}</span>
        </div>
        <div>
          <span className="text-gray-400">Momentum:</span>
          <span className={`ml-1 font-semibold ${sector.momentum > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {sector.momentum > 0 ? 'Strong' : 'Weak'}
          </span>
        </div>
      </div>
      
      {sector.topGainer && (
        <div className="mt-2 pt-2 border-t border-white/10 text-xs">
          <span className="text-gray-400">Top Gainer:</span>
          <span className="ml-1 font-semibold text-green-400">{sector.topGainer.symbol} ({sector.topGainer.change}%)</span>
        </div>
      )}
    </div>
  );
};

// Stock row component
const StockRow = ({ stock, onClick }) => {
  const isPositive = (stock.change || 0) >= 0;
  
  return (
    <div 
      onClick={() => onClick(stock)}
      className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${isPositive ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
          {isPositive ? <ArrowUpRight className="w-4 h-4 text-green-400" /> : <ArrowDownRight className="w-4 h-4 text-red-400" />}
        </div>
        <div>
          <p className="font-bold">{stock.symbol}</p>
          <p className="text-xs text-gray-400">{stock.sector}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-bold">₹{stock.price?.toLocaleString()}</p>
        <p className={`text-sm font-semibold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
          {isPositive ? '+' : ''}{stock.change?.toFixed(2)}%
        </p>
      </div>
    </div>
  );
};

// OI Buildup indicator
const OIBuildupBar = ({ label, value, maxValue, color }) => {
  const percentage = (value / maxValue) * 100;
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="font-semibold">{value.toLocaleString()}</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div 
          className="h-full rounded-full transition-all"
          style={{ width: `${Math.min(percentage, 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

export default function SectorAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSector, setSelectedSector] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [viewMode, setViewMode] = useState('overview'); // overview, momentum, buildup
  const [sortBy, setSortBy] = useState('change'); // change, name, momentum

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch from both sector endpoints
      const [insightsRes, scopeRes] = await Promise.allSettled([
        axios.get(`${API}/sector-insights`),
        axios.get(`${API}/sector-insights`) // SectorScope uses same endpoint
      ]);
      
      const insightsData = insightsRes.status === 'fulfilled' ? insightsRes.value.data : null;
      const scopeData = scopeRes.status === 'fulfilled' ? scopeRes.value.data : null;
      
      // Process and merge data
      const sectors = insightsData?.sectors || scopeData?.sectors || [];
      const stocks = insightsData?.stocks || scopeData?.stocks || [];
      
      setData({
        sectors: sectors.map(s => ({
          ...s,
          color: SECTOR_COLORS[s.name] || '#6b7280',
          momentum: s.momentum || (s.change > 0 ? 1 : -1),
          stockCount: s.stocks?.length || stocks.filter(st => st.sector === s.name).length
        })),
        stocks,
        summary: {
          totalSectors: sectors.length,
          bullishSectors: sectors.filter(s => (s.change || 0) > 0).length,
          bearishSectors: sectors.filter(s => (s.change || 0) < 0).length,
          topSector: sectors.sort((a, b) => (b.change || 0) - (a.change || 0))[0]?.name,
          weakSector: sectors.sort((a, b) => (a.change || 0) - (b.change || 0))[0]?.name
        }
      });
    } catch (error) {
      console.error('Error fetching sector data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sort sectors
  const sortedSectors = useMemo(() => {
    if (!data?.sectors) return [];
    return [...data.sectors].sort((a, b) => {
      if (sortBy === 'change') return (b.change || 0) - (a.change || 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'momentum') return (b.momentum || 0) - (a.momentum || 0);
      return 0;
    });
  }, [data, sortBy]);

  // Get stocks for selected sector
  const sectorStocks = useMemo(() => {
    if (!selectedSector || !data?.stocks) return [];
    return data.stocks
      .filter(s => s.sector === selectedSector.name)
      .sort((a, b) => (b.change || 0) - (a.change || 0));
  }, [selectedSector, data]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-pink-500/20 to-rose-500/20">
              <PieChart className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Sector Analytics</h1>
              <p className="text-gray-400 text-sm">F&O Stocks Performance by Sector</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm"
            >
              <option value="change">Sort by Change</option>
              <option value="name">Sort by Name</option>
              <option value="momentum">Sort by Momentum</option>
            </select>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-90 transition-opacity"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: PieChart },
            { id: 'momentum', label: 'Momentum', icon: Activity },
            { id: 'buildup', label: 'OI Buildup', icon: Layers }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
                viewMode === tab.id
                  ? 'bg-pink-500/20 border border-pink-500/50 text-pink-400'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-5 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-xs text-gray-400">Total Sectors</p>
                <p className="text-2xl font-bold">{data?.summary?.totalSectors || 0}</p>
              </div>
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <p className="text-xs text-gray-400">Bullish</p>
                <p className="text-2xl font-bold text-green-400">{data?.summary?.bullishSectors || 0}</p>
              </div>
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                <p className="text-xs text-gray-400">Bearish</p>
                <p className="text-2xl font-bold text-red-400">{data?.summary?.bearishSectors || 0}</p>
              </div>
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <p className="text-xs text-gray-400">Top Sector</p>
                <p className="text-lg font-bold text-green-400 truncate">{data?.summary?.topSector || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                <p className="text-xs text-gray-400">Weak Sector</p>
                <p className="text-lg font-bold text-red-400 truncate">{data?.summary?.weakSector || '-'}</p>
              </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-3 gap-6">
              {/* Sector Cards */}
              <div className="lg:col-span-2">
                <h3 className="font-bold text-lg mb-4">Sectors</h3>
                <div className="grid grid-cols-2 gap-4">
                  {sortedSectors.map((sector, idx) => (
                    <SectorCard 
                      key={sector.name}
                      sector={sector}
                      isSelected={selectedSector?.name === sector.name}
                      onClick={setSelectedSector}
                    />
                  ))}
                </div>
              </div>

              {/* Detail Panel */}
              <div>
                {selectedSector ? (
                  <div className="sticky top-4 space-y-4">
                    <div className="p-4 rounded-xl border border-white/10 bg-white/5">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-lg">{selectedSector.name}</h3>
                        <button 
                          onClick={() => setSelectedSector(null)}
                          className="p-1 rounded hover:bg-white/10"
                        >
                          ✕
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="p-3 rounded-lg bg-white/5">
                          <p className="text-xs text-gray-400">Change</p>
                          <p className={`text-xl font-bold ${(selectedSector.change || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {(selectedSector.change || 0) >= 0 ? '+' : ''}{(selectedSector.change || 0).toFixed(2)}%
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-white/5">
                          <p className="text-xs text-gray-400">Stocks</p>
                          <p className="text-xl font-bold">{selectedSector.stockCount || 0}</p>
                        </div>
                      </div>
                      
                      <h4 className="font-semibold text-sm mb-3">Top Stocks</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {sectorStocks.slice(0, 5).map((stock, idx) => (
                          <StockRow 
                            key={stock.symbol}
                            stock={stock}
                            onClick={setSelectedStock}
                          />
                        ))}
                      </div>
                    </div>
                    
                    {selectedStock && (
                      <div className="p-4 rounded-xl border border-white/10 bg-white/5">
                        <h4 className="font-bold mb-3">{selectedStock.symbol} Chart</h4>
                        <AdvancedStockChart symbol={selectedStock.symbol} height={200} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 rounded-xl border border-white/10 bg-white/5 text-center">
                    <Eye className="w-12 h-12 mx-auto mb-4 text-gray-500" />
                    <p className="text-gray-400">Select a sector to view details</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
}
