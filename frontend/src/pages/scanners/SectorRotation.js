import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import PageLayout from '../../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

export default function SectorRotation() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/scanners/sector-rotation`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching sector rotation:', error);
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

        {/* Sector Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

        {!loading && data.length === 0 && (
          <div className="p-12 text-center text-gray-400 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            No sector data available
          </div>
        )}
      </div>
    </PageLayout>
  );
}
