import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, RefreshCw, TrendingUp, TrendingDown, ChevronDown, ChevronUp, Building2, BarChart3, Award, AlertTriangle, Zap } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import AdvancedStockChart from '../../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Sector icon mapping
const sectorIcons = {
  "Financial Services": "🏦",
  "Information Technology": "💻",
  "Automobile & Auto Components": "🚗",
  "Healthcare & Pharmaceuticals": "💊",
  "FMCG & Consumer": "🛒",
  "Metals & Mining": "⛏️",
  "Oil, Gas & Energy": "⚡",
  "Infrastructure & Construction": "🏗️",
  "Telecom & Media": "📱",
  "Capital Goods & Industrials": "🏭",
  "Chemicals & Fertilizers": "🧪",
  "Adani Group": "🏢",
  "Others": "📦"
};

export default function SectorInsights() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSector, setExpandedSector] = useState(null);
  const [sortBy, setSortBy] = useState('performance');
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/sector-insights`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching sector insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (sortBy === 'performance') return (b.change_value || 0) - (a.change_value || 0);
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'stocks') return (b.fetched_stocks || 0) - (a.fetched_stocks || 0);
    return 0;
  });

  const positiveCount = data.filter(s => (s.change_value || 0) >= 0).length;
  const negativeCount = data.filter(s => (s.change_value || 0) < 0).length;
  const avgChange = data.length > 0 ? data.reduce((acc, s) => acc + (s.change_value || 0), 0) / data.length : 0;

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
              <PieChart className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Sector Insights</h1>
              <p className="text-gray-400 text-sm">F&O Stocks Performance by Sector</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm"
            >
              <option value="performance">Sort by Performance</option>
              <option value="name">Sort by Name</option>
              <option value="stocks">Sort by Stock Count</option>
            </select>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Market Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-gray-400">Total Sectors</span>
            </div>
            <p className="text-2xl font-bold">{data.length}</p>
          </div>
          <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-sm text-gray-400">Gaining</span>
            </div>
            <p className="text-2xl font-bold text-green-400">{positiveCount}</p>
          </div>
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-red-400" />
              <span className="text-sm text-gray-400">Declining</span>
            </div>
            <p className="text-2xl font-bold text-red-400">{negativeCount}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-white/5">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-gray-400">Avg Change</span>
            </div>
            <p className={`text-2xl font-bold ${avgChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}%
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-16">
            <RefreshCw className="w-10 h-10 animate-spin text-emerald-400 mb-4" />
            <p className="text-gray-400">Loading sector data...</p>
            <p className="text-xs text-gray-500 mt-2">Fetching real-time stock prices</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedData.map((sector, idx) => {
              const isPositive = (sector.change_value || 0) >= 0;
              const isExpanded = expandedSector === sector.name;
              
              return (
                <div
                  key={sector.name || idx}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isExpanded 
                      ? isPositive ? 'border-green-500/50' : 'border-red-500/50'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                  style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
                >
                  {/* Sector Header */}
                  <div 
                    onClick={() => setExpandedSector(isExpanded ? null : sector.name)}
                    className="p-5 cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-3xl">{sectorIcons[sector.name] || '📊'}</span>
                        <div>
                          <h3 className="font-bold text-lg">{sector.name}</h3>
                          <p className="text-sm text-gray-400">
                            {sector.fetched_stocks || 0} of {sector.total_stocks || 0} stocks • 
                            <span className="text-green-400 ml-1">{sector.gainers_count || 0} ↑</span>
                            <span className="text-red-400 ml-1">{sector.losers_count || 0} ↓</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                            {sector.change || '0.00%'}
                          </div>
                          <p className="text-xs text-gray-400">Sector Avg</p>
                        </div>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isPositive ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick Stats */}
                    {(sector.top_gainer || sector.top_loser) && (
                      <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-white/10">
                        {sector.top_gainer && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30">
                            <Award className="w-4 h-4 text-green-400" />
                            <span className="text-sm">
                              <span className="font-bold">{sector.top_gainer.symbol?.replace('.NS', '')}</span>
                              <span className="text-green-400 ml-2">+{sector.top_gainer.change_pct?.toFixed(2)}%</span>
                            </span>
                          </div>
                        )}
                        {sector.top_loser && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30">
                            <AlertTriangle className="w-4 h-4 text-red-400" />
                            <span className="text-sm">
                              <span className="font-bold">{sector.top_loser.symbol?.replace('.NS', '')}</span>
                              <span className="text-red-400 ml-2">{sector.top_loser.change_pct?.toFixed(2)}%</span>
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Expanded Stock List */}
                  {isExpanded && sector.stocks && sector.stocks.length > 0 && (
                    <div className="border-t border-white/10">
                      {/* Table Header */}
                      <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-white/5 text-xs font-medium text-gray-400">
                        <div className="col-span-3">Stock</div>
                        <div className="col-span-2 text-right">Price</div>
                        <div className="col-span-2 text-right">Change</div>
                        <div className="col-span-2 text-right">Day High</div>
                        <div className="col-span-2 text-right">Day Low</div>
                        <div className="col-span-1 text-center">Signal</div>
                      </div>
                      
                      {/* Stock Rows */}
                      <div className="divide-y divide-white/5">
                        {[...sector.stocks]
                          .sort((a, b) => (b.change_pct || 0) - (a.change_pct || 0))
                          .map((stock, sIdx) => {
                            const stockPositive = (stock.change_pct || 0) >= 0;
                            return (
                              <div 
                                key={sIdx} 
                                className="grid grid-cols-12 gap-2 px-5 py-3 hover:bg-white/5 transition-colors items-center cursor-pointer"
                                onClick={() => setSelectedStock(stock.symbol?.replace('.NS', ''))}
                              >
                                <div className="col-span-3">
                                  <p className="font-bold">{stock.symbol?.replace('.NS', '')}</p>
                                  <p className="text-xs text-gray-500 truncate">{stock.name}</p>
                                </div>
                                <div className="col-span-2 text-right font-medium">
                                  ₹{stock.price?.toLocaleString('en-IN')}
                                </div>
                                <div className={`col-span-2 text-right font-bold ${stockPositive ? 'text-green-400' : 'text-red-400'}`}>
                                  <div className="flex items-center justify-end gap-1">
                                    {stockPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                    {stockPositive ? '+' : ''}{stock.change_pct?.toFixed(2)}%
                                  </div>
                                </div>
                                <div className="col-span-2 text-right text-gray-400">
                                  ₹{stock.day_high?.toLocaleString('en-IN')}
                                </div>
                                <div className="col-span-2 text-right text-gray-400">
                                  ₹{stock.day_low?.toLocaleString('en-IN')}
                                </div>
                                <div className="col-span-1 text-center">
                                  {(stock.change_pct || 0) > 2 ? (
                                    <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-400 font-bold">BUY</span>
                                  ) : (stock.change_pct || 0) < -2 ? (
                                    <span className="px-2 py-0.5 rounded text-xs bg-red-500/20 text-red-400 font-bold">SELL</span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded text-xs bg-yellow-500/20 text-yellow-400 font-bold">HOLD</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!loading && data.length === 0 && (
          <div className="p-12 text-center text-gray-400 rounded-2xl border border-white/10 bg-white/5">
            <PieChart className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="font-medium">No sector data available</p>
            <p className="text-sm mt-2">Try refreshing or check back during market hours</p>
          </div>
        )}

        {/* Legend */}
        <div className="mt-6 p-4 rounded-xl border border-white/10 bg-white/5">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            Signal Legend
          </h4>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-400 font-bold">BUY</span>
              <span className="text-gray-400">Stock up more than 2%</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-xs bg-yellow-500/20 text-yellow-400 font-bold">HOLD</span>
              <span className="text-gray-400">Stock between -2% and +2%</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-xs bg-red-500/20 text-red-400 font-bold">SELL</span>
              <span className="text-gray-400">Stock down more than 2%</span>
            </div>
          </div>
        </div>
      </div>

      {selectedStock && (
        <AdvancedStockChart
          symbol={selectedStock}
          onClose={() => setSelectedStock(null)}
          darkMode={true}
        />
      )}
    </PageLayout>
  );
}
