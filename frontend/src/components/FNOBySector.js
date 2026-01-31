import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, ChevronDown, ChevronUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function FNOBySector({ darkMode, onStockClick }) {
  const [sectorData, setSectorData] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedSector, setExpandedSector] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API}/scanners/fno-by-sector`);
        if (response.ok) {
          const data = await response.json();
          setSectorData(data);
        }
      } catch (error) {
        console.error('Error fetching FNO by sector:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const toggleSector = (sector) => {
    setExpandedSector(expandedSector === sector ? null : sector);
  };

  if (loading) {
    return (
      <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
        <div className="animate-pulse">
          <div className={`h-8 ${darkMode ? 'bg-white/10' : 'bg-gray-200'} rounded w-1/3 mb-4`}></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`h-16 ${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-xl`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const sectors = Object.entries(sectorData);

  return (
    <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
      <h3 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        F&O Stocks by Sector
      </h3>
      
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {sectors.map(([sector, data]) => (
          <div 
            key={sector}
            className={`${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} rounded-xl overflow-hidden transition-all`}
          >
            {/* Sector Header */}
            <button
              onClick={() => toggleSector(sector)}
              className="w-full p-4 flex items-center justify-between"
              data-testid={`sector-${sector.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  data.trend === 'Bullish' 
                    ? 'bg-green-500/20' 
                    : 'bg-red-500/20'
                }`}>
                  {data.trend === 'Bullish' 
                    ? <TrendingUp className="w-5 h-5 text-green-500" />
                    : <TrendingDown className="w-5 h-5 text-red-500" />
                  }
                </div>
                <div className="text-left">
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{sector}</p>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {data.stocks?.length || 0} stocks
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <span className={`text-lg font-bold ${
                  data.avg_change >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {data.avg_change >= 0 ? '+' : ''}{data.avg_change?.toFixed(2)}%
                </span>
                {expandedSector === sector 
                  ? <ChevronUp className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                  : <ChevronDown className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                }
              </div>
            </button>
            
            {/* Stocks List */}
            {expandedSector === sector && data.stocks && (
              <div className={`border-t ${darkMode ? 'border-white/10' : 'border-gray-200'} p-4`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {data.stocks.map((stock) => (
                    <button
                      key={stock.symbol}
                      onClick={() => onStockClick && onStockClick(stock.symbol)}
                      className={`p-3 rounded-lg ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-white hover:bg-gray-50'} transition-all text-left`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {stock.symbol}
                          </p>
                          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} truncate max-w-[120px]`}>
                            {stock.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                            ₹{stock.price?.toLocaleString('en-IN')}
                          </p>
                          <p className={`text-sm font-bold ${
                            stock.change >= 0 ? 'text-green-500' : 'text-red-500'
                          }`}>
                            {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        .glass-dark {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .glass-light {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(0, 0, 0, 0.1);
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}
