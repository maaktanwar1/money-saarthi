import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Circle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function MarketTicker() {
  const [tickerData, setTickerData] = useState([]);
  const [marketStatus, setMarketStatus] = useState(null);

  useEffect(() => {
    const fetchTickerData = async () => {
      try {
        const response = await fetch(`${API}/ticker-data`);
        const data = await response.json();
        setTickerData(data);
      } catch (error) {
        console.error('Error fetching ticker data:', error);
      }
    };

    const fetchMarketStatus = async () => {
      try {
        const response = await fetch(`${API}/nse/market-status`);
        const data = await response.json();
        setMarketStatus(data);
      } catch (error) {
        console.error('Error fetching market status:', error);
      }
    };

    fetchTickerData();
    fetchMarketStatus();
    const tickerInterval = setInterval(fetchTickerData, 30000);
    const statusInterval = setInterval(fetchMarketStatus, 60000);
    return () => {
      clearInterval(tickerInterval);
      clearInterval(statusInterval);
    };
  }, []);

  // Check if Capital Market is open - API returns marketState array
  const isMarketOpen = marketStatus?.marketState?.some(m => 
    m.market === 'Capital Market' && m.marketStatus === 'Open'
  ) || marketStatus?.markets?.some(m => 
    m.market === 'Capital Market' && m.marketStatus === 'Open'
  );

  if (tickerData.length === 0) return null;

  // Duplicate data for seamless scrolling
  const duplicatedData = [...tickerData, ...tickerData, ...tickerData];

  return (
    <div 
      className="overflow-hidden backdrop-blur-xl transition-colors duration-300 relative z-10"
      style={{ 
        backgroundColor: 'var(--theme-surface)',
        borderBottom: '1px solid var(--theme-border)'
      }}
    >
      <div className="ticker-container flex items-center">
        {/* Market Status Indicator */}
        <div 
          className="flex items-center gap-2 px-4 py-2.5 border-r"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          <Circle 
            className={`w-2.5 h-2.5 ${isMarketOpen ? 'text-green-500 animate-pulse' : 'text-red-500'}`} 
            fill="currentColor" 
          />
          <span 
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: isMarketOpen ? 'var(--theme-positive)' : 'var(--theme-negative)' }}
          >
            {isMarketOpen ? 'LIVE' : 'CLOSED'}
          </span>
        </div>
        
        <div className="ticker-track-wrapper overflow-hidden flex-1">
          <div className="ticker-track">
            {duplicatedData.map((item, idx) => (
            <div
              key={idx}
              className="ticker-item flex items-center gap-2 px-5 py-2.5"
            >
              <span 
                className="font-semibold text-sm"
                style={{ color: 'var(--theme-text)' }}
              >
                {item.symbol}
              </span>
              <span 
                className="font-medium text-sm"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                {typeof item.price === 'number' ? item.price.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : item.price}
              </span>
              <span 
                className="flex items-center gap-1 font-semibold text-sm"
                style={{ color: item.is_positive ? 'var(--theme-positive)' : 'var(--theme-negative)' }}
              >
                {item.is_positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {item.is_positive ? '+' : ''}{typeof item.change === 'number' ? item.change.toFixed(2) : item.change}%
              </span>
              <span 
                className="mx-3 text-sm"
                style={{ color: 'var(--theme-border)' }}
              >
                •
              </span>
            </div>
          ))}
        </div>
        </div>
      </div>
      
      <style jsx>{`
        .ticker-container {
          width: 100%;
        }
        .ticker-track-wrapper {
          overflow: hidden;
        }
        .ticker-track {
          display: flex;
          animation: scroll 40s linear infinite;
          width: fit-content;
        }
        .ticker-item {
          white-space: nowrap;
        }
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
        .ticker-track:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
