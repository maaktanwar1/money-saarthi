import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { 
  LineChart, Search, Star, StarOff, ArrowLeft, 
  TrendingUp, TrendingDown, Activity, BarChart3, Clock,
  Layers, Settings, Bell, ExternalLink, Plus, X,
  ChevronDown, Maximize2, Grid, List
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import TradingViewChart, { 
  TechnicalAnalysis, 
  FundamentalData, 
  MiniChart 
} from '../components/TradingViewChart';
import { useLivePrice, useWebSocketContext } from '../context/WebSocketContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Popular stocks for quick access
const POPULAR_STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries' },
  { symbol: 'TCS', name: 'Tata Consultancy Services' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank' },
  { symbol: 'INFY', name: 'Infosys' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank' },
  { symbol: 'SBIN', name: 'State Bank of India' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel' },
  { symbol: 'ITC', name: 'ITC Limited' },
  { symbol: 'AXISBANK', name: 'Axis Bank' },
  { symbol: 'LT', name: 'Larsen & Toubro' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors' },
];

// Index symbols
const INDICES = [
  { symbol: 'NIFTY', name: 'NIFTY 50' },
  { symbol: 'BANKNIFTY', name: 'Bank NIFTY' },
  { symbol: 'NIFTYIT', name: 'NIFTY IT' },
  { symbol: 'FINNIFTY', name: 'FIN NIFTY' },
];

// Stock Info Card Component
function StockInfoCard({ symbol, stockData, livePrice, darkMode }) {
  const price = livePrice?.price || stockData?.price;
  const change = livePrice?.change_pct || stockData?.change;
  const isPositive = (change || 0) >= 0;

  return (
    <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {symbol}
          </h3>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {stockData?.name || 'Loading...'}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            ₹{price?.toLocaleString('en-IN') || '---'}
          </p>
          <p className={`text-sm font-medium flex items-center justify-end gap-1 ${
            isPositive ? 'text-green-500' : 'text-red-500'
          }`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {isPositive ? '+' : ''}{change?.toFixed(2) || '0.00'}%
          </p>
        </div>
      </div>

      {/* OHLC Data */}
      <div className="grid grid-cols-4 gap-2 mt-3">
        <div className={`p-2 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-white'}`}>
          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Open</p>
          <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            ₹{stockData?.open?.toLocaleString('en-IN') || '---'}
          </p>
        </div>
        <div className={`p-2 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-white'}`}>
          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>High</p>
          <p className="text-sm font-medium text-green-500">
            ₹{stockData?.high?.toLocaleString('en-IN') || '---'}
          </p>
        </div>
        <div className={`p-2 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-white'}`}>
          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Low</p>
          <p className="text-sm font-medium text-red-500">
            ₹{stockData?.low?.toLocaleString('en-IN') || '---'}
          </p>
        </div>
        <div className={`p-2 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-white'}`}>
          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Prev</p>
          <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            ₹{stockData?.prev_close?.toLocaleString('en-IN') || '---'}
          </p>
        </div>
      </div>
    </div>
  );
}

// Watchlist Sidebar Component
function WatchlistSidebar({ watchlist, currentSymbol, onSelectSymbol, onRemove, darkMode }) {
  return (
    <div className={`rounded-xl overflow-hidden ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
      <div className={`px-4 py-3 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
        <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Watchlist</h3>
      </div>
      <div className="max-h-[400px] overflow-y-auto">
        {watchlist.length === 0 ? (
          <div className={`p-4 text-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No stocks in watchlist
          </div>
        ) : (
          watchlist.map(stock => (
            <button
              key={stock.symbol}
              onClick={() => onSelectSymbol(stock.symbol)}
              className={`w-full flex items-center justify-between px-4 py-3 border-b transition-all ${
                currentSymbol === stock.symbol
                  ? (darkMode ? 'bg-purple-500/20 border-purple-500/30' : 'bg-purple-100 border-purple-200')
                  : (darkMode ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-100')
              }`}
            >
              <div className="text-left">
                <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {stock.symbol}
                </p>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  ₹{stock.price?.toLocaleString('en-IN') || '---'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${
                  (stock.change || 0) >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {(stock.change || 0) >= 0 ? '+' : ''}{stock.change?.toFixed(2) || '0.00'}%
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(stock.symbol);
                  }}
                  className={`p-1 rounded ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-200'}`}
                >
                  <X className={`w-3 h-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                </button>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// Search Results Component
function SearchResults({ results, onSelect, darkMode }) {
  if (results.length === 0) return null;

  return (
    <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl overflow-hidden shadow-2xl z-50 ${
      darkMode ? 'bg-slate-800 border border-white/10' : 'bg-white border border-gray-200'
    }`}>
      <div className="max-h-[300px] overflow-y-auto">
        {results.map(stock => (
          <button
            key={stock.symbol}
            onClick={() => onSelect(stock.symbol)}
            className={`w-full flex items-center justify-between px-4 py-3 border-b transition-all ${
              darkMode ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-50'
            }`}
          >
            <div className="text-left">
              <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {stock.symbol}
              </p>
              <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {stock.name}
              </p>
            </div>
            <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              NSE
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AdvancedChartPage() {
  const { symbol: urlSymbol } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [symbol, setSymbol] = useState(urlSymbol || searchParams.get('symbol') || 'RELIANCE');
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [activeTab, setActiveTab] = useState('chart'); // chart, analysis, fundamentals
  const [showSidebar, setShowSidebar] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  
  const searchRef = useRef(null);
  
  // WebSocket for live price
  const wsContext = useWebSocketContext();
  const livePrice = useLivePrice(symbol);

  // Subscribe to live price
  useEffect(() => {
    if (wsContext?.subscribe && symbol) {
      wsContext.subscribe(symbol);
      return () => wsContext.unsubscribe?.(symbol);
    }
  }, [symbol, wsContext]);

  // Fetch stock data
  useEffect(() => {
    const fetchStockData = async () => {
      if (!symbol) return;
      setLoading(true);
      try {
        const response = await axios.get(`${API}/stock/${symbol}`);
        setStockData(response.data);
      } catch (error) {
        console.error('Error fetching stock data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStockData();
  }, [symbol]);

  // Load watchlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('chartWatchlist');
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading watchlist:', e);
      }
    }
  }, []);

  // Check if current symbol is in watchlist
  useEffect(() => {
    setIsInWatchlist(watchlist.some(s => s.symbol === symbol));
  }, [symbol, watchlist]);

  // Save watchlist to localStorage
  const saveWatchlist = useCallback((list) => {
    setWatchlist(list);
    localStorage.setItem('chartWatchlist', JSON.stringify(list));
  }, []);

  // Add to watchlist
  const addToWatchlist = useCallback(() => {
    if (!isInWatchlist && stockData) {
      const newList = [...watchlist, {
        symbol,
        name: stockData.name,
        price: stockData.price,
        change: stockData.change,
      }];
      saveWatchlist(newList);
    }
  }, [isInWatchlist, stockData, symbol, watchlist, saveWatchlist]);

  // Remove from watchlist
  const removeFromWatchlist = useCallback((sym) => {
    const newList = watchlist.filter(s => s.symbol !== sym);
    saveWatchlist(newList);
  }, [watchlist, saveWatchlist]);

  // Handle symbol change
  const handleSymbolChange = useCallback((newSymbol) => {
    setSymbol(newSymbol);
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
    navigate(`/chart/${newSymbol}`, { replace: true });
  }, [navigate]);

  // Search stocks
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const searchStocks = async () => {
      try {
        // Search in popular stocks and indices
        const query = searchQuery.toUpperCase();
        const localResults = [...POPULAR_STOCKS, ...INDICES.map(i => ({ symbol: i.symbol, name: i.name }))]
          .filter(s => 
            s.symbol.includes(query) || 
            s.name.toUpperCase().includes(query)
          );
        
        if (localResults.length > 0) {
          setSearchResults(localResults.slice(0, 10));
        } else {
          // Fallback: show the query as a potential symbol
          setSearchResults([{ symbol: query, name: 'Search NSE' }]);
        }
      } catch (error) {
        console.error('Search error:', error);
      }
    };

    const debounce = setTimeout(searchStocks, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  // Click outside to close search
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <PageLayout>
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className={`p-2 rounded-lg ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            
            {/* Search Bar */}
            <div ref={searchRef} className="relative">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                darkMode ? 'bg-white/5' : 'bg-gray-100'
              }`}>
                <Search className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearch(true);
                  }}
                  onFocus={() => setShowSearch(true)}
                  placeholder="Search stocks (e.g., RELIANCE, TCS)"
                  className={`bg-transparent outline-none w-[300px] ${
                    darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                  }`}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')}>
                    <X className={`w-4 h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                  </button>
                )}
              </div>
              
              {showSearch && searchResults.length > 0 && (
                <SearchResults 
                  results={searchResults} 
                  onSelect={handleSymbolChange} 
                  darkMode={darkMode} 
                />
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Symbol Buttons */}
            <div className="hidden lg:flex items-center gap-1">
              {INDICES.map(idx => (
                <button
                  key={idx.symbol}
                  onClick={() => handleSymbolChange(idx.symbol)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    symbol === idx.symbol
                      ? 'bg-purple-500 text-white'
                      : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
                  }`}
                >
                  {idx.name}
                </button>
              ))}
            </div>

            {/* Add to Watchlist */}
            <button
              onClick={isInWatchlist ? () => removeFromWatchlist(symbol) : addToWatchlist}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                isInWatchlist
                  ? 'bg-yellow-500/20 text-yellow-500'
                  : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
              }`}
            >
              {isInWatchlist ? <StarOff className="w-4 h-4" /> : <Star className="w-4 h-4" />}
              {isInWatchlist ? 'Remove' : 'Watch'}
            </button>

            {/* Toggle Sidebar */}
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className={`p-2 rounded-lg transition-all ${
                darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {showSidebar ? <Grid className="w-5 h-5" /> : <List className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setActiveTab('chart')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'chart'
                ? 'bg-purple-500 text-white'
                : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
            }`}
          >
            <LineChart className="w-4 h-4 inline mr-2" />
            Chart
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'analysis'
                ? 'bg-purple-500 text-white'
                : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
            }`}
          >
            <Activity className="w-4 h-4 inline mr-2" />
            Technical Analysis
          </button>
          <button
            onClick={() => setActiveTab('fundamentals')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'fundamentals'
                ? 'bg-purple-500 text-white'
                : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
            }`}
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            Fundamentals
          </button>
        </div>

        {/* Main Content */}
        <div className="flex gap-4">
          {/* Main Chart Area */}
          <div className="flex-1">
            {activeTab === 'chart' && (
              <TradingViewChart
                symbol={symbol}
                darkMode={darkMode}
                height={650}
                showToolbar={true}
                showControls={true}
                allowFullscreen={true}
              />
            )}

            {activeTab === 'analysis' && (
              <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                <div className={`px-4 py-3 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
                  <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Technical Analysis - {symbol}
                  </h2>
                </div>
                <TechnicalAnalysis symbol={symbol} darkMode={darkMode} height={600} />
              </div>
            )}

            {activeTab === 'fundamentals' && (
              <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                <div className={`px-4 py-3 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
                  <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Fundamental Data - {symbol}
                  </h2>
                </div>
                <FundamentalData symbol={symbol} darkMode={darkMode} height={600} />
              </div>
            )}
          </div>

          {/* Sidebar */}
          {showSidebar && (
            <div className="w-[320px] space-y-4">
              {/* Stock Info */}
              <StockInfoCard 
                symbol={symbol} 
                stockData={stockData} 
                livePrice={livePrice}
                darkMode={darkMode} 
              />

              {/* Quick Stocks */}
              <div className={`rounded-xl overflow-hidden ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={`px-4 py-3 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
                  <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Popular Stocks</h3>
                </div>
                <div className="max-h-[200px] overflow-y-auto">
                  {POPULAR_STOCKS.slice(0, 8).map(stock => (
                    <button
                      key={stock.symbol}
                      onClick={() => handleSymbolChange(stock.symbol)}
                      className={`w-full flex items-center justify-between px-4 py-2.5 border-b transition-all ${
                        symbol === stock.symbol
                          ? (darkMode ? 'bg-purple-500/20 border-purple-500/30' : 'bg-purple-100 border-purple-200')
                          : (darkMode ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-100')
                      }`}
                    >
                      <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {stock.symbol}
                      </span>
                      <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        {stock.name.slice(0, 15)}...
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Watchlist */}
              <WatchlistSidebar
                watchlist={watchlist}
                currentSymbol={symbol}
                onSelectSymbol={handleSymbolChange}
                onRemove={removeFromWatchlist}
                darkMode={darkMode}
              />

              {/* Mini Chart Preview */}
              {stockData && (
                <div className={`rounded-xl overflow-hidden ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <div className={`px-4 py-3 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
                    <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Mini Chart</h3>
                  </div>
                  <MiniChart symbol={symbol} height={150} darkMode={darkMode} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
