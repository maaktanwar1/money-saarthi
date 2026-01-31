import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, RefreshCw, TrendingUp, TrendingDown, AlertCircle, PieChart } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function SectorRotation() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API}/scanners/sector-rotation`);
      // Handle both array and object responses
      const sectorData = Array.isArray(response.data) ? response.data : (response.data?.sectors || []);
      setData(sectorData);
    } catch (error) {
      console.error('Error fetching sector rotation:', error);
      setError('Failed to load sector rotation data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--theme-secondary, #ec4899)', opacity: 0.2 }}>
              <BarChart3 className="w-6 h-6" style={{ color: 'var(--theme-secondary, #ec4899)' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Sector Rotation</h1>
              <p className="text-gray-400 text-sm">Track sector-wise market performance</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
            style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}
            data-testid="refresh-sectors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-300">{error}</span>
          </div>
        )}

        {/* Sector Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
          </div>
        ) : data.length > 0 ? (
          <div className="grid grid-cols-3 gap-4">
            {data.map((sector, idx) => {
              // Handle both string and number formats for change
              const changeVal = typeof sector.change === 'number' ? sector.change : parseFloat(String(sector.change).replace('%', '').replace('+', '')) || 0;
              const isPositive = changeVal >= 0;
              const changeStr = typeof sector.change === 'number' 
                ? `${isPositive ? '+' : ''}${changeVal.toFixed(2)}%`
                : sector.change || '0%';
              const barWidth = Math.min((Math.abs(changeVal) / 5) * 100, 100);
              
              return (
                <div 
                  key={sector.name || idx}
                  className="p-5 rounded-2xl border border-white/10 transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
                  data-testid={`sector-card-${sector.name}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-lg">{sector.name}</h3>
                    {isPositive ? (
                      <TrendingUp className="w-5 h-5" style={{ color: 'var(--theme-positive, #22c55e)' }} />
                    ) : (
                      <TrendingDown className="w-5 h-5" style={{ color: 'var(--theme-negative, #ef4444)' }} />
                    )}
                  </div>
                  
                  <div className="text-2xl font-bold mb-2" style={{ 
                    color: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)' 
                  }}>
                    {changeStr}
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${barWidth}%`,
                        backgroundColor: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)'
                      }}
                    />
                  </div>
                  
                  <div className="mt-3 flex justify-between text-sm text-gray-400">
                    <span>Trend: {sector.trend || '-'}</span>
                    <span>Strength: {sector.strength || '-'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && data.length === 0 && !error && (
          <div className="p-12 text-center rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            <PieChart className="w-12 h-12 mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400">No sector data available</p>
            <p className="text-gray-500 text-sm mt-2">Click refresh to fetch sector rotation data</p>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
