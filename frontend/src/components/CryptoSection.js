import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function CryptoSection({ darkMode }) {
  const [cryptoData, setCryptoData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCrypto, setSelectedCrypto] = useState(null);

  useEffect(() => {
    const fetchCrypto = async () => {
      try {
        const response = await fetch(`${API}/crypto/prices`);
        if (response.ok) {
          const data = await response.json();
          setCryptoData(data);
        }
      } catch (error) {
        console.error('Error fetching crypto:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCrypto();
    const interval = setInterval(fetchCrypto, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
        <div className="animate-pulse">
          <div className={`h-8 ${darkMode ? 'bg-white/10' : 'bg-gray-200'} rounded w-1/3 mb-4`}></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className={`h-24 ${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-xl`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className={`text-2xl font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          <span className="text-orange-500">₿</span> Cryptocurrency
        </h3>
        <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Live Data from CoinGecko
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto">
        {cryptoData.map((crypto) => (
          <div
            key={crypto.id}
            className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-all cursor-pointer`}
            onClick={() => setSelectedCrypto(crypto)}
            data-testid={`crypto-${crypto.symbol.toLowerCase()}`}
          >
            <div className="flex items-center gap-3 mb-3">
              <img 
                src={crypto.image} 
                alt={crypto.name} 
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {crypto.symbol}
                </p>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {crypto.name}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-end">
              <div>
                <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {crypto.price_formatted}
                </p>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Vol: ₹{(crypto.volume_24h / 10000000).toFixed(1)}Cr
                </p>
              </div>
              <div className="text-right">
                <p className={`font-bold flex items-center gap-1 ${
                  crypto.change_24h >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {crypto.change_24h >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {crypto.change_24h >= 0 ? '+' : ''}{crypto.change_24h?.toFixed(2)}%
                </p>
                <p className={`text-xs ${
                  crypto.change_7d >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  7d: {crypto.change_7d >= 0 ? '+' : ''}{crypto.change_7d?.toFixed(2)}%
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Crypto Detail Modal */}
      {selectedCrypto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedCrypto(null)}
          />
          <div className={`relative w-full max-w-2xl ${darkMode ? 'bg-slate-900' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <img 
                    src={selectedCrypto.image} 
                    alt={selectedCrypto.name} 
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {selectedCrypto.name}
                    </h2>
                    <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {selectedCrypto.symbol}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCrypto(null)}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'}`}
                >
                  Close
                </button>
              </div>

              {/* TradingView Crypto Chart */}
              <div className="h-[300px] rounded-xl overflow-hidden mb-6">
                <iframe
                  src={`https://s.tradingview.com/widgetembed/?frameElementId=crypto_chart&symbol=BINANCE:${selectedCrypto.symbol}USDT&interval=D&hidesidetoolbar=1&symboledit=0&saveimage=1&toolbarbg=f1f3f6&theme=${darkMode ? 'dark' : 'light'}&style=1&timezone=Asia/Kolkata`}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  title={`${selectedCrypto.symbol} Chart`}
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Price</p>
                  <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {selectedCrypto.price_formatted}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>24h Change</p>
                  <p className={`text-lg font-bold ${selectedCrypto.change_24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {selectedCrypto.change_24h >= 0 ? '+' : ''}{selectedCrypto.change_24h?.toFixed(2)}%
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>24h High</p>
                  <p className={`text-lg font-bold text-green-500`}>
                    ₹{selectedCrypto.high_24h?.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>24h Low</p>
                  <p className={`text-lg font-bold text-red-500`}>
                    ₹{selectedCrypto.low_24h?.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
