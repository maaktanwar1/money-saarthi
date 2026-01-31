import { useState, useEffect } from 'react';
import axios from 'axios';
import { List, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import AdvancedStockChart from '../components/AdvancedStockChart';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function FNOStocks() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedSector, setExpandedSector] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/fno-stocks-list`);
      setData(response.data.sectors || {});
    } catch (error) {
      console.error('Error fetching F&O stocks:', error);
    } finally {
      setLoading(false);
    }
  };

  const sectors = Object.keys(data);

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--theme-primary, #8b5cf6)', opacity: 0.2 }}>
              <List className="w-6 h-6" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">F&O Stocks</h1>
              <p className="text-gray-400 text-sm">All F&O eligible stocks organized by sector</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
            style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}
            data-testid="refresh-fno"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <p className="text-sm text-gray-400">Total Sectors</p>
            <p className="text-2xl font-bold">{sectors.length}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <p className="text-sm text-gray-400">Total Stocks</p>
            <p className="text-2xl font-bold">{Object.values(data).reduce((acc, sector) => acc + (sector?.stocks?.length || (Array.isArray(sector) ? sector.length : 0)), 0)}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
          </div>
        ) : (
          <div className="space-y-3">
            {sectors.map(sector => (
              <div 
                key={sector}
                className="rounded-2xl border border-white/10 overflow-hidden"
                style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
              >
                {/* Sector Header */}
                <button
                  onClick={() => setExpandedSector(expandedSector === sector ? null : sector)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                  data-testid={`sector-toggle-${sector}`}
                >
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg">{sector}</h3>
                    <span className="px-2 py-1 rounded-full text-xs" style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}>
                      {data[sector]?.stocks?.length || (Array.isArray(data[sector]) ? data[sector].length : 0)} stocks
                    </span>
                  </div>
                  {expandedSector === sector ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </button>

                {/* Stock List */}
                {expandedSector === sector && (
                  <div className="px-4 pb-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {(data[sector]?.stocks || data[sector] || []).map((stock, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedStock(stock.symbol)}
                          className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left"
                          data-testid={`stock-${stock.symbol}`}
                        >
                          <p className="font-medium">{stock.symbol?.replace('.NS', '')}</p>
                          <p className="text-sm text-gray-400">{stock.name || stock.symbol}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && sectors.length === 0 && (
          <div className="p-12 text-center text-gray-400 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            No F&O stocks data available
          </div>
        )}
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
