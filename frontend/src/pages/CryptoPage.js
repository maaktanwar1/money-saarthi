import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bitcoin, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function CryptoPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/crypto/prices`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching crypto:', error);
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
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#f7931a', opacity: 0.2 }}>
              <Bitcoin className="w-6 h-6" style={{ color: '#f7931a' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Cryptocurrency</h1>
              <p className="text-gray-400 text-sm">Live crypto prices from CoinGecko</p>
            </div>
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
            style={{ backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))' }}
            data-testid="refresh-crypto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Crypto Grid */}
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <RefreshCw className="w-8 h-8 animate-spin" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map((coin, idx) => {
              const isPositive = (coin.change_24h || 0) >= 0;
              // API returns price in INR, convert to USD for display
              const priceUSD = coin.price / 83;
              return (
                <div 
                  key={coin.id || idx}
                  className="p-5 rounded-2xl border border-white/10 transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
                  data-testid={`crypto-card-${coin.symbol}`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    {coin.image && (
                      <img src={coin.image} alt={coin.name} className="w-10 h-10 rounded-full" />
                    )}
                    <div>
                      <h3 className="font-bold">{coin.name}</h3>
                      <p className="text-sm text-gray-400 uppercase">{coin.symbol}</p>
                    </div>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold">
                        ${priceUSD?.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-sm text-gray-400">
                        {coin.price_formatted || `₹${coin.price?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1" style={{ 
                        color: isPositive ? 'var(--theme-positive, #22c55e)' : 'var(--theme-negative, #ef4444)' 
                      }}>
                        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span className="font-bold">
                          {isPositive ? '+' : ''}{coin.change_24h?.toFixed(2)}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">24h</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Market Cap</p>
                      <p className="font-medium">${(coin.market_cap / 1e9)?.toFixed(1)}B</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Volume 24h</p>
                      <p className="font-medium">${(coin.volume_24h / 1e9)?.toFixed(1)}B</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && data.length === 0 && (
          <div className="p-12 text-center text-gray-400 rounded-2xl border border-white/10" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
            No cryptocurrency data available
          </div>
        )}
      </div>
    </PageLayout>
  );
}
