import { useState, useEffect, useCallback, useRef } from 'react';
import { createChart, ColorType, CrosshairMode, CandlestickSeries, LineSeries, BarSeries, AreaSeries, HistogramSeries } from 'lightweight-charts';
import { 
  CandlestickChart, LineChart, BarChart2, Clock, Activity,
  ChevronDown, Layers, RefreshCw, Maximize2, Minimize2,
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Timeframe configurations
const TIMEFRAMES = [
  { id: '1m', label: '1m', name: '1 Minute', interval: '1m' },
  { id: '5m', label: '5m', name: '5 Minutes', interval: '5m' },
  { id: '15m', label: '15m', name: '15 Minutes', interval: '15m' },
  { id: '30m', label: '30m', name: '30 Minutes', interval: '30m' },
  { id: '1h', label: '1H', name: '1 Hour', interval: '60m' },
  { id: '4h', label: '4H', name: '4 Hours', interval: '4h' },
  { id: '1d', label: '1D', name: 'Daily', interval: '1d' },
  { id: '1wk', label: '1W', name: 'Weekly', interval: '1wk' },
  { id: '1mo', label: '1M', name: 'Monthly', interval: '1mo' },
];

// Chart style configurations
const CHART_STYLES = [
  { id: 'candlestick', name: 'Candles', icon: CandlestickChart },
  { id: 'line', name: 'Line', icon: LineChart },
  { id: 'bar', name: 'Bars', icon: BarChart2 },
  { id: 'area', name: 'Area', icon: Activity },
];

// Technical indicators
const INDICATORS = [
  { id: 'volume', name: 'Volume', short: 'VOL' },
  { id: 'sma20', name: 'SMA 20', short: 'SMA20' },
  { id: 'sma50', name: 'SMA 50', short: 'SMA50' },
  { id: 'sma200', name: 'SMA 200', short: 'SMA200' },
  { id: 'ema12', name: 'EMA 12', short: 'EMA12' },
  { id: 'ema26', name: 'EMA 26', short: 'EMA26' },
  { id: 'bb', name: 'Bollinger Bands', short: 'BB' },
];

// Calculate SMA
function calculateSMA(data, period) {
  const result = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    result.push({
      time: data[i].time,
      value: sum / period,
    });
  }
  return result;
}

// Calculate EMA
function calculateEMA(data, period) {
  const result = [];
  const multiplier = 2 / (period + 1);
  
  // First EMA is SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  let ema = sum / period;
  result.push({ time: data[period - 1].time, value: ema });
  
  for (let i = period; i < data.length; i++) {
    ema = (data[i].close - ema) * multiplier + ema;
    result.push({ time: data[i].time, value: ema });
  }
  return result;
}

// Calculate Bollinger Bands
function calculateBollingerBands(data, period = 20, stdDev = 2) {
  const upper = [];
  const lower = [];
  const middle = [];
  
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    const sma = sum / period;
    
    let variance = 0;
    for (let j = 0; j < period; j++) {
      variance += Math.pow(data[i - j].close - sma, 2);
    }
    const std = Math.sqrt(variance / period);
    
    middle.push({ time: data[i].time, value: sma });
    upper.push({ time: data[i].time, value: sma + std * stdDev });
    lower.push({ time: data[i].time, value: sma - std * stdDev });
  }
  
  return { upper, middle, lower };
}

// Main Advanced Chart Component
export default function TradingViewChart({ 
  symbol = 'RELIANCE', 
  darkMode = true,
  height = 600,
  showToolbar = true,
  showControls = true,
  allowFullscreen = true,
  defaultInterval = '1d',
  defaultStyle = 'candlestick',
  onSymbolChange = null,
}) {
  const [interval, setIntervalState] = useState(defaultInterval);
  const [chartStyle, setChartStyle] = useState(defaultStyle);
  const [indicators, setIndicators] = useState(['volume']);
  const [showIndicatorPanel, setShowIndicatorPanel] = useState(false);
  const [showStyleMenu, setShowStyleMenu] = useState(false);
  const [showTimeframeMenu, setShowTimeframeMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(null);
  
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const mainSeriesRef = useRef(null);
  const volumeSeriesRef = useRef(null);
  const indicatorSeriesRef = useRef({});

  // Clean symbol
  const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '').replace('NSE:', '');
  const yahooSymbol = `${cleanSymbol}.NS`;

  // Fetch chart data
  const fetchChartData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/chart-data/${yahooSymbol}?interval=${interval}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch chart data');
      }
      
      const data = await response.json();
      
      if (data.candles && data.candles.length > 0) {
        // Convert to lightweight-charts format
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
            ? (darkMode ? 'rgba(34, 197, 94, 0.5)' : 'rgba(34, 197, 94, 0.7)')
            : (darkMode ? 'rgba(239, 68, 68, 0.5)' : 'rgba(239, 68, 68, 0.7)'),
        }));
        
        setChartData(ohlcData);
        setVolumeData(volData);
        
        // Set current price
        const lastCandle = data.candles[data.candles.length - 1];
        const firstCandle = data.candles[0];
        setCurrentPrice(lastCandle.close);
        setPriceChange(((lastCandle.close - firstCandle.close) / firstCandle.close * 100).toFixed(2));
      }
    } catch (err) {
      console.error('Error fetching chart data:', err);
      setError('Failed to load chart data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [yahooSymbol, interval, darkMode]);

  // Fetch data on mount and when interval changes
  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  // Create and update chart
  useEffect(() => {
    if (!chartContainerRef.current || chartData.length === 0) return;

    // Clear previous chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height - (showControls ? 60 : 0),
      layout: {
        background: { type: ColorType.Solid, color: darkMode ? '#0f172a' : '#ffffff' },
        textColor: darkMode ? '#94a3b8' : '#475569',
      },
      grid: {
        vertLines: { color: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        horzLines: { color: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: darkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
          width: 1,
          style: 2,
        },
        horzLine: {
          color: darkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
          width: 1,
          style: 2,
        },
      },
      rightPriceScale: {
        borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
        scaleMargins: {
          top: 0.1,
          bottom: indicators.includes('volume') ? 0.25 : 0.1,
        },
      },
      timeScale: {
        borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    // Add main series based on chart style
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
    } else if (chartStyle === 'line') {
      mainSeries = chart.addSeries(LineSeries, {
        color: '#8b5cf6',
        lineWidth: 2,
      });
    } else if (chartStyle === 'bar') {
      mainSeries = chart.addSeries(BarSeries, {
        upColor: '#22c55e',
        downColor: '#ef4444',
      });
    } else if (chartStyle === 'area') {
      mainSeries = chart.addSeries(AreaSeries, {
        topColor: 'rgba(139, 92, 246, 0.4)',
        bottomColor: 'rgba(139, 92, 246, 0.0)',
        lineColor: '#8b5cf6',
        lineWidth: 2,
      });
    }

    mainSeriesRef.current = mainSeries;

    // Set data
    if (chartStyle === 'line' || chartStyle === 'area') {
      mainSeries.setData(chartData.map(d => ({ time: d.time, value: d.close })));
    } else {
      mainSeries.setData(chartData);
    }

    // Add volume if selected
    if (indicators.includes('volume') && volumeData.length > 0) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'volume' },
        priceScaleId: '',
        scaleMargins: {
          top: 0.85,
          bottom: 0,
        },
      });
      volumeSeries.setData(volumeData);
      volumeSeriesRef.current = volumeSeries;
    }

    // Add indicator overlays
    const newIndicatorSeries = {};

    if (indicators.includes('sma20') && chartData.length >= 20) {
      const sma = calculateSMA(chartData, 20);
      const series = chart.addSeries(LineSeries, {
        color: '#f59e0b',
        lineWidth: 1,
        title: 'SMA 20',
      });
      series.setData(sma);
      newIndicatorSeries.sma20 = series;
    }

    if (indicators.includes('sma50') && chartData.length >= 50) {
      const sma = calculateSMA(chartData, 50);
      const series = chart.addSeries(LineSeries, {
        color: '#06b6d4',
        lineWidth: 1,
        title: 'SMA 50',
      });
      series.setData(sma);
      newIndicatorSeries.sma50 = series;
    }

    if (indicators.includes('sma200') && chartData.length >= 200) {
      const sma = calculateSMA(chartData, 200);
      const series = chart.addSeries(LineSeries, {
        color: '#ec4899',
        lineWidth: 1,
        title: 'SMA 200',
      });
      series.setData(sma);
      newIndicatorSeries.sma200 = series;
    }

    if (indicators.includes('ema12') && chartData.length >= 12) {
      const ema = calculateEMA(chartData, 12);
      const series = chart.addSeries(LineSeries, {
        color: '#10b981',
        lineWidth: 1,
        title: 'EMA 12',
      });
      series.setData(ema);
      newIndicatorSeries.ema12 = series;
    }

    if (indicators.includes('ema26') && chartData.length >= 26) {
      const ema = calculateEMA(chartData, 26);
      const series = chart.addSeries(LineSeries, {
        color: '#f43f5e',
        lineWidth: 1,
        title: 'EMA 26',
      });
      series.setData(ema);
      newIndicatorSeries.ema26 = series;
    }

    if (indicators.includes('bb') && chartData.length >= 20) {
      const bb = calculateBollingerBands(chartData, 20, 2);
      const upperSeries = chart.addSeries(LineSeries, {
        color: 'rgba(139, 92, 246, 0.5)',
        lineWidth: 1,
        title: 'BB Upper',
      });
      const lowerSeries = chart.addSeries(LineSeries, {
        color: 'rgba(139, 92, 246, 0.5)',
        lineWidth: 1,
        title: 'BB Lower',
      });
      const middleSeries = chart.addSeries(LineSeries, {
        color: 'rgba(139, 92, 246, 0.8)',
        lineWidth: 1,
        lineStyle: 2,
        title: 'BB Middle',
      });
      upperSeries.setData(bb.upper);
      lowerSeries.setData(bb.lower);
      middleSeries.setData(bb.middle);
      newIndicatorSeries.bbUpper = upperSeries;
      newIndicatorSeries.bbLower = lowerSeries;
      newIndicatorSeries.bbMiddle = middleSeries;
    }

    indicatorSeriesRef.current = newIndicatorSeries;

    // Fit content
    chart.timeScale().fitContent();

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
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
  }, [chartData, volumeData, chartStyle, indicators, darkMode, height, showControls]);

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

  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    const container = chartContainerRef.current?.parentElement;
    if (!document.fullscreenElement && container) {
      container.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Get current style and timeframe names
  const currentStyle = CHART_STYLES.find(s => s.id === chartStyle);
  const currentTimeframe = TIMEFRAMES.find(t => t.id === interval);

  return (
    <div 
      className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-slate-900' : 'bg-white'} ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {/* Control Bar */}
      {showControls && (
        <div className={`flex items-center justify-between px-4 py-2 border-b ${darkMode ? 'border-white/10 bg-slate-800/50' : 'border-gray-200 bg-gray-50'}`}>
          {/* Left Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Symbol Display */}
            <div className="flex items-center gap-2">
              <div className={`px-3 py-1.5 rounded-lg font-bold ${darkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700'}`}>
                {cleanSymbol}
              </div>
              {currentPrice && (
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                  {priceChange && (
                    <span className={`flex items-center text-sm font-medium ${Number(priceChange) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {Number(priceChange) >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      {priceChange}%
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Timeframe Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowTimeframeMenu(!showTimeframeMenu);
                  setShowStyleMenu(false);
                  setShowIndicatorPanel(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  darkMode 
                    ? 'bg-white/5 hover:bg-white/10 text-gray-300' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                <Clock className="w-4 h-4" />
                {currentTimeframe?.label || '1D'}
                <ChevronDown className="w-3 h-3" />
              </button>
              
              {showTimeframeMenu && (
                <div className={`absolute top-full left-0 mt-1 py-1 rounded-lg shadow-xl z-50 min-w-[140px] ${
                  darkMode ? 'bg-slate-800 border border-white/10' : 'bg-white border border-gray-200'
                }`}>
                  {TIMEFRAMES.map(tf => (
                    <button
                      key={tf.id}
                      onClick={() => {
                        setIntervalState(tf.id);
                        setShowTimeframeMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm ${
                        interval === tf.id 
                          ? (darkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700')
                          : (darkMode ? 'hover:bg-white/5 text-gray-300' : 'hover:bg-gray-100 text-gray-700')
                      }`}
                    >
                      <span>{tf.name}</span>
                      <span className={`font-mono text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{tf.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Chart Style Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowStyleMenu(!showStyleMenu);
                  setShowTimeframeMenu(false);
                  setShowIndicatorPanel(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  darkMode 
                    ? 'bg-white/5 hover:bg-white/10 text-gray-300' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {currentStyle && <currentStyle.icon className="w-4 h-4" />}
                {currentStyle?.name || 'Candles'}
                <ChevronDown className="w-3 h-3" />
              </button>
              
              {showStyleMenu && (
                <div className={`absolute top-full left-0 mt-1 py-1 rounded-lg shadow-xl z-50 min-w-[140px] ${
                  darkMode ? 'bg-slate-800 border border-white/10' : 'bg-white border border-gray-200'
                }`}>
                  {CHART_STYLES.map(style => (
                    <button
                      key={style.id}
                      onClick={() => {
                        setChartStyle(style.id);
                        setShowStyleMenu(false);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm ${
                        chartStyle === style.id 
                          ? (darkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700')
                          : (darkMode ? 'hover:bg-white/5 text-gray-300' : 'hover:bg-gray-100 text-gray-700')
                      }`}
                    >
                      <style.icon className="w-4 h-4" />
                      <span>{style.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Indicators Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowIndicatorPanel(!showIndicatorPanel);
                  setShowStyleMenu(false);
                  setShowTimeframeMenu(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  showIndicatorPanel
                    ? 'bg-purple-500 text-white'
                    : (darkMode ? 'bg-white/5 hover:bg-white/10 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700')
                }`}
              >
                <Layers className="w-4 h-4" />
                Indicators
                {indicators.length > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    showIndicatorPanel ? 'bg-white/20' : 'bg-purple-500 text-white'
                  }`}>
                    {indicators.length}
                  </span>
                )}
              </button>

              {showIndicatorPanel && (
                <div className={`absolute top-full left-0 mt-1 py-1 rounded-lg shadow-xl z-50 min-w-[180px] ${
                  darkMode ? 'bg-slate-800 border border-white/10' : 'bg-white border border-gray-200'
                }`}>
                  {INDICATORS.map(ind => (
                    <button
                      key={ind.id}
                      onClick={() => toggleIndicator(ind.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm ${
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

          {/* Right Controls */}
          <div className="flex items-center gap-1">
            {/* Refresh */}
            <button
              onClick={fetchChartData}
              className={`p-2 rounded-lg transition-all ${
                darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-200 text-gray-600'
              }`}
              title="Refresh Chart"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Fullscreen */}
            {allowFullscreen && (
              <button
                onClick={toggleFullscreen}
                className={`p-2 rounded-lg transition-all ${
                  darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-200 text-gray-600'
                }`}
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Chart Container */}
      <div 
        ref={chartContainerRef}
        style={{ height: isFullscreen ? 'calc(100vh - 60px)' : height - (showControls ? 60 : 0) }}
        className="relative"
      >
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
            <div className="flex flex-col items-center gap-2">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
              <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Loading chart...</span>
            </div>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className={`text-center p-6 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
              <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{error}</p>
              <button
                onClick={fetchChartData}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Mini Chart Widget (for cards and small displays)
export function MiniChart({ symbol, height = 150, darkMode = true }) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const [loading, setLoading] = useState(true);
  
  const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '').replace('NSE:', '');
  const yahooSymbol = `${cleanSymbol}.NS`;

  useEffect(() => {
    let isMounted = true;

    const fetchAndRender = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/chart-data/${yahooSymbol}?interval=1d&range=1mo`);
        
        if (!response.ok) throw new Error('Failed to fetch');
        
        const data = await response.json();
        
        if (!isMounted || !chartContainerRef.current || !data.candles?.length) return;
        
        // Clear previous
        if (chartRef.current) {
          chartRef.current.remove();
        }
        
        const chart = createChart(chartContainerRef.current, {
          width: chartContainerRef.current.clientWidth,
          height: height,
          layout: {
            background: { type: ColorType.Solid, color: 'transparent' },
            textColor: darkMode ? '#64748b' : '#94a3b8',
          },
          grid: {
            vertLines: { visible: false },
            horzLines: { visible: false },
          },
          rightPriceScale: { visible: false },
          timeScale: { visible: false },
          handleScroll: false,
          handleScale: false,
          crosshair: { mode: CrosshairMode.Hidden },
        });
        
        chartRef.current = chart;
        
        const lineData = data.candles.map(c => ({
          time: Math.floor(new Date(c.timestamp).getTime() / 1000),
          value: c.close,
        }));
        
        const isPositive = lineData[lineData.length - 1].value >= lineData[0].value;
        
        const series = chart.addSeries(AreaSeries, {
          topColor: isPositive ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)',
          bottomColor: isPositive ? 'rgba(34, 197, 94, 0.0)' : 'rgba(239, 68, 68, 0.0)',
          lineColor: isPositive ? '#22c55e' : '#ef4444',
          lineWidth: 2,
        });
        
        series.setData(lineData);
        chart.timeScale().fitContent();
        
        setLoading(false);
      } catch (err) {
        console.error('MiniChart error:', err);
        setLoading(false);
      }
    };

    fetchAndRender();

    return () => {
      isMounted = false;
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [yahooSymbol, height, darkMode]);

  return (
    <div ref={chartContainerRef} style={{ height }} className="rounded-lg overflow-hidden relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}

// Symbol Info Widget
export function SymbolInfo({ symbol, darkMode = true }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '').replace('NSE:', '');
  
  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/stock/${cleanSymbol}`);
        if (response.ok) {
          const info = await response.json();
          setData(info);
        }
      } catch (err) {
        console.error('SymbolInfo error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchInfo();
  }, [cleanSymbol]);
  
  if (loading) {
    return (
      <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'} animate-pulse`}>
        <div className="h-8 w-32 bg-gray-600 rounded mb-2" />
        <div className="h-6 w-24 bg-gray-600 rounded" />
      </div>
    );
  }
  
  if (!data) return null;
  
  const isPositive = (data.change || 0) >= 0;
  
  return (
    <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          {cleanSymbol}
        </h3>
        <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          NSE
        </span>
      </div>
      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        {data.name || data.company_name || cleanSymbol}
      </p>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          ₹{(data.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
        <span className={`flex items-center text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
          {isPositive ? '+' : ''}{(data.change || 0).toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

// Technical Analysis Widget
export function TechnicalAnalysis({ symbol, darkMode = true }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '').replace('NSE:', '');
  
  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/stock/${cleanSymbol}`);
        if (response.ok) {
          const info = await response.json();
          setData(info);
        }
      } catch (err) {
        console.error('TechnicalAnalysis error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalysis();
  }, [cleanSymbol]);
  
  if (loading) {
    return (
      <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-40 bg-gray-600 rounded" />
          <div className="grid grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-gray-600 rounded" />)}
          </div>
        </div>
      </div>
    );
  }
  
  const metrics = [
    { label: 'Open', value: data?.open ? `₹${data.open.toLocaleString('en-IN')}` : '-' },
    { label: 'High', value: data?.high ? `₹${data.high.toLocaleString('en-IN')}` : '-' },
    { label: 'Low', value: data?.low ? `₹${data.low.toLocaleString('en-IN')}` : '-' },
    { label: 'Prev Close', value: data?.prev_close ? `₹${data.prev_close.toLocaleString('en-IN')}` : '-' },
    { label: '52W High', value: data?.year_high ? `₹${data.year_high.toLocaleString('en-IN')}` : '-' },
    { label: '52W Low', value: data?.year_low ? `₹${data.year_low.toLocaleString('en-IN')}` : '-' },
    { label: 'Volume', value: data?.volume ? data.volume.toLocaleString('en-IN') : '-' },
    { label: 'Avg Volume', value: data?.avg_volume ? data.avg_volume.toLocaleString('en-IN') : '-' },
  ];
  
  return (
    <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        Technical Overview
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className={`p-3 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-white'}`}>
            <p className={`text-xs mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{m.label}</p>
            <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{m.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Fundamental Data Widget
export function FundamentalData({ symbol, darkMode = true }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const cleanSymbol = symbol.replace('.NS', '').replace('.BO', '').replace('NSE:', '');
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/stock/${cleanSymbol}`);
        if (response.ok) {
          const info = await response.json();
          setData(info);
        }
      } catch (err) {
        console.error('FundamentalData error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [cleanSymbol]);
  
  if (loading) {
    return (
      <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-40 bg-gray-600 rounded" />
          <div className="grid grid-cols-2 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-16 bg-gray-600 rounded" />)}
          </div>
        </div>
      </div>
    );
  }
  
  const fundamentals = [
    { label: 'Market Cap', value: data?.market_cap ? `₹${(data.market_cap / 10000000).toFixed(2)} Cr` : '-' },
    { label: 'P/E Ratio', value: data?.pe_ratio ? data.pe_ratio.toFixed(2) : '-' },
    { label: 'P/B Ratio', value: data?.pb_ratio ? data.pb_ratio.toFixed(2) : '-' },
    { label: 'EPS', value: data?.eps ? `₹${data.eps.toFixed(2)}` : '-' },
    { label: 'Dividend Yield', value: data?.dividend_yield ? `${(data.dividend_yield * 100).toFixed(2)}%` : '-' },
    { label: 'Book Value', value: data?.book_value ? `₹${data.book_value.toFixed(2)}` : '-' },
  ];
  
  return (
    <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
      <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        Fundamentals
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {fundamentals.map((f, i) => (
          <div key={i} className={`p-3 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-white'}`}>
            <p className={`text-xs mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{f.label}</p>
            <p className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{f.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Market Overview Widget
export function MarketOverview({ darkMode = true }) {
  const [indices, setIndices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/market/indices`);
        if (response.ok) {
          const data = await response.json();
          setIndices(data.slice(0, 6));
        }
      } catch (err) {
        console.error('MarketOverview error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchIndices();
  }, []);
  
  if (loading) {
    return (
      <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
        <div className="animate-pulse space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-12 bg-gray-600 rounded" />)}
        </div>
      </div>
    );
  }
  
  return (
    <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'}`}>
      <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        Market Overview
      </h3>
      <div className="space-y-2">
        {indices.map((idx, i) => {
          const isPositive = (idx.change || 0) >= 0;
          return (
            <div key={i} className={`flex items-center justify-between p-2 rounded-lg ${darkMode ? 'bg-slate-700' : 'bg-white'}`}>
              <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {idx.symbol || idx.name}
              </span>
              <div className="flex items-center gap-2">
                <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {(idx.price || idx.value || 0).toLocaleString('en-IN')}
                </span>
                <span className={`text-xs ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                  {isPositive ? '+' : ''}{(idx.change || 0).toFixed(2)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
