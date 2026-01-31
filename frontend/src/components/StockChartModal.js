import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createChart, ColorType, CrosshairMode, CandlestickSeries, LineSeries, BarSeries, HistogramSeries } from 'lightweight-charts';
import { 
  X, TrendingUp, TrendingDown, Activity, ExternalLink, 
  Clock, CandlestickChart, LineChart, BarChart2, Maximize2,
  ChevronDown, Layers, Bell, Star, StarOff, RefreshCw
} from 'lucide-react';
import { useLivePrice, useWebSocketContext } from '../context/WebSocketContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Timeframe options
const TIMEFRAMES = [
  { id: '1m', label: '1m' },
  { id: '5m', label: '5m' },
  { id: '15m', label: '15m' },
  { id: '1h', label: '1H' },
  { id: '1d', label: '1D' },
  { id: '1wk', label: '1W' },
];

// Chart style options
const CHART_STYLES = [
  { id: 'candlestick', name: 'Candles', icon: CandlestickChart },
  { id: 'line', name: 'Line', icon: LineChart },
  { id: 'bar', name: 'Bars', icon: BarChart2 },
];

// Popular indicators
const INDICATORS = [
  { id: 'volume', name: 'Volume', short: 'VOL' },
  { id: 'sma20', name: 'SMA 20', short: 'SMA20' },
  { id: 'ema12', name: 'EMA 12', short: 'EMA12' },
];

// Calculate SMA
function calculateSMA(data, period) {
  const result = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    result.push({ time: data[i].time, value: sum / period });
  }
  return result;
}

// Calculate EMA
function calculateEMA(data, period) {
  const result = [];
  const multiplier = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) sum += data[i].close;
  let ema = sum / period;
  result.push({ time: data[period - 1].time, value: ema });
  for (let i = period; i < data.length; i++) {
    ema = (data[i].close - ema) * multiplier + ema;
    result.push({ time: data[i].time, value: ema });
  }
  return result;
}

export default function StockChartModal({ symbol, onClose, darkMode = true }) {
  const navigate = useNavigate();
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [interval, setIntervalState] = useState('1d');
  const [chartStyle, setChartStyle] = useState('candlestick');
  const [indicators, setIndicators] = useState(['volume']);
  const [showIndicators, setShowIndicators] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  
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
    const fetchStockDetail = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BACKEND_URL}/api/stock/${symbol}`);
        if (response.ok) {
          const data = await response.json();
          setStockData(data);
        }
      } catch (error) {
        console.error('Error fetching stock detail:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStockDetail();
  }, [symbol]);

  // Fetch chart data
  const fetchChartData = useCallback(async () => {
    try {
      const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '');
      const response = await fetch(`${BACKEND_URL}/api/chart-data/${cleanSymbol}.NS?interval=${interval}`);
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.candles && data.candles.length > 0) {
          const ohlcData = data.candles.map(c => ({
            time: Math.floor(new Date(c.timestamp).getTime() / 1000),
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          }));
          
          const volData = data.candles.map(c => ({
            time: Math.floor(new Date(c.timestamp).getTime() / 1000),
            value: c.volume,
            color: c.close >= c.open 
              ? 'rgba(34, 197, 94, 0.5)'
              : 'rgba(239, 68, 68, 0.5)',
          }));
          
          setChartData(ohlcData);
          setVolumeData(volData);
        }
      }
    } catch (error) {
      console.error('Error fetching chart data:', error);
    }
  }, [symbol, interval]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  // Create chart
  useEffect(() => {
    if (!chartContainerRef.current || chartData.length === 0) return;

    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 400,
      layout: {
        background: { type: ColorType.Solid, color: darkMode ? '#0f172a' : '#ffffff' },
        textColor: darkMode ? '#94a3b8' : '#475569',
      },
      grid: {
        vertLines: { color: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        horzLines: { color: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: {
        borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
        scaleMargins: { top: 0.1, bottom: indicators.includes('volume') ? 0.25 : 0.1 },
      },
      timeScale: {
        borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
        timeVisible: true,
      },
    });

    chartRef.current = chart;

    // Add main series
    let mainSeries;
    if (chartStyle === 'candlestick') {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderUpColor: '#22c55e',
        borderDownColor: '#ef4444',
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
      });
      mainSeries.setData(chartData);
    } else if (chartStyle === 'line') {
      mainSeries = chart.addSeries(LineSeries, { color: '#8b5cf6', lineWidth: 2 });
      mainSeries.setData(chartData.map(d => ({ time: d.time, value: d.close })));
    } else if (chartStyle === 'bar') {
      mainSeries = chart.addSeries(BarSeries, { upColor: '#22c55e', downColor: '#ef4444' });
      mainSeries.setData(chartData);
    }

    // Add volume
    if (indicators.includes('volume') && volumeData.length > 0) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'volume' },
        priceScaleId: '',
        scaleMargins: { top: 0.85, bottom: 0 },
      });
      volumeSeries.setData(volumeData);
    }

    // Add SMA
    if (indicators.includes('sma20') && chartData.length >= 20) {
      const sma = calculateSMA(chartData, 20);
      const series = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1 });
      series.setData(sma);
    }

    // Add EMA
    if (indicators.includes('ema12') && chartData.length >= 12) {
      const ema = calculateEMA(chartData, 12);
      const series = chart.addSeries(LineSeries, { color: '#10b981', lineWidth: 1 });
      series.setData(ema);
    }

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [chartData, volumeData, chartStyle, indicators, darkMode]);

  // Check watchlist
  useEffect(() => {
    const watchlist = JSON.parse(localStorage.getItem('chartWatchlist') || '[]');
    setIsInWatchlist(watchlist.some(s => s.symbol === symbol));
  }, [symbol]);

  // Toggle indicator
  const toggleIndicator = useCallback((indicatorId) => {
    setIndicators(prev => {
      if (prev.includes(indicatorId)) {
        return prev.filter(i => i !== indicatorId);
      } else {
        return [...prev, indicatorId];
      }
    });
  }, []);

  // Toggle watchlist
  const toggleWatchlist = useCallback(() => {
    const watchlist = JSON.parse(localStorage.getItem('chartWatchlist') || '[]');
    if (isInWatchlist) {
      const newList = watchlist.filter(s => s.symbol !== symbol);
      localStorage.setItem('chartWatchlist', JSON.stringify(newList));
      setIsInWatchlist(false);
    } else {
      const newList = [...watchlist, { 
        symbol, 
        name: stockData?.name,
        price: stockData?.price,
        change: stockData?.change 
      }];
      localStorage.setItem('chartWatchlist', JSON.stringify(newList));
      setIsInWatchlist(true);
    }
  }, [isInWatchlist, symbol, stockData]);

  // Open advanced chart
  const openAdvancedChart = useCallback(() => {
    onClose();
    navigate(`/chart/${symbol}`);
  }, [navigate, symbol, onClose]);

  // Get live or static price
  const price = livePrice?.price || stockData?.price;
  const change = livePrice?.change_pct || stockData?.change;
  const isPositive = (change || 0) >= 0;

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={`relative w-full max-w-5xl ${darkMode ? 'bg-slate-900' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-4 py-3 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
              <Activity className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {symbol.replace('.NS', '')}
                </h2>
                {price && (
                  <>
                    <span className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      ₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className={`flex items-center text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                      {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                      {isPositive ? '+' : ''}{(change || 0).toFixed(2)}%
                    </span>
                    {livePrice && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </>
                )}
              </div>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {stockData?.name || 'Loading...'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleWatchlist}
              className={`p-2 rounded-lg transition-all ${
                isInWatchlist
                  ? 'bg-yellow-500/20 text-yellow-500'
                  : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
              }`}
              title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
            >
              {isInWatchlist ? <Star className="w-5 h-5 fill-current" /> : <StarOff className="w-5 h-5" />}
            </button>
            <button
              onClick={() => window.open(`https://www.tradingview.com/chart/?symbol=NSE:${symbol.replace('.NS', '')}`, '_blank')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                darkMode ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              }`}
              title="Open in TradingView"
            >
              <ExternalLink className="w-4 h-4" />
              TradingView
            </button>
            <button
              onClick={openAdvancedChart}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                darkMode ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
              }`}
            >
              <Maximize2 className="w-4 h-4" />
              Full Chart
            </button>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-all ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-200 text-gray-600'}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className={`flex items-center justify-between px-4 py-2 border-b ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
          <div className="flex items-center gap-2">
            {/* Timeframe */}
            <div className="flex items-center gap-1">
              {TIMEFRAMES.map(tf => (
                <button
                  key={tf.id}
                  onClick={() => setIntervalState(tf.id)}
                  className={`px-2.5 py-1 rounded text-sm font-medium transition-all ${
                    interval === tf.id
                      ? 'bg-purple-500 text-white'
                      : (darkMode ? 'text-gray-400 hover:bg-white/10' : 'text-gray-600 hover:bg-gray-100')
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            <div className={`w-px h-6 ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`} />

            {/* Chart Style */}
            <div className="flex items-center gap-1">
              {CHART_STYLES.map(style => (
                <button
                  key={style.id}
                  onClick={() => setChartStyle(style.id)}
                  className={`p-2 rounded-lg transition-all ${
                    chartStyle === style.id
                      ? 'bg-purple-500 text-white'
                      : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
                  }`}
                  title={style.name}
                >
                  <style.icon className="w-4 h-4" />
                </button>
              ))}
            </div>

            {/* Indicators */}
            <div className="relative">
              <button
                onClick={() => setShowIndicators(!showIndicators)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  showIndicators
                    ? 'bg-purple-500 text-white'
                    : (darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')
                }`}
              >
                <Layers className="w-4 h-4" />
                Indicators
                {indicators.length > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    showIndicators ? 'bg-white/20' : 'bg-purple-500 text-white'
                  }`}>
                    {indicators.length}
                  </span>
                )}
              </button>

              {showIndicators && (
                <div className={`absolute top-full left-0 mt-2 py-2 rounded-xl shadow-xl z-50 min-w-[180px] ${
                  darkMode ? 'bg-slate-800 border border-white/10' : 'bg-white border border-gray-200'
                }`}>
                  {INDICATORS.map(ind => (
                    <button
                      key={ind.id}
                      onClick={() => toggleIndicator(ind.id)}
                      className={`w-full flex items-center justify-between px-4 py-2 text-sm ${
                        indicators.includes(ind.id)
                          ? (darkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700')
                          : (darkMode ? 'hover:bg-white/5 text-gray-300' : 'hover:bg-gray-100 text-gray-700')
                      }`}
                    >
                      <span>{ind.name}</span>
                      {indicators.includes(ind.id) && <span className="text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={fetchChartData}
            className={`p-2 rounded-lg transition-all ${
              darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-200 text-gray-600'
            }`}
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Chart */}
        <div ref={chartContainerRef} className="h-[400px] relative">
          {chartData.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
                <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Loading chart...</span>
              </div>
            </div>
          )}
        </div>

        {/* Stock Info Footer */}
        {stockData && (
          <div className={`px-4 py-3 border-t ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
            <div className="grid grid-cols-6 gap-4 text-center">
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Open</p>
                <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  ₹{(stockData.open || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>High</p>
                <p className="font-semibold text-green-500">
                  ₹{(stockData.high || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Low</p>
                <p className="font-semibold text-red-500">
                  ₹{(stockData.low || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Prev Close</p>
                <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  ₹{(stockData.prev_close || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Volume</p>
                <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {(stockData.volume || 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>EMA 50</p>
                <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  ₹{(stockData.ema_50 || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
