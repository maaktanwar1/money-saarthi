import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { 
  X, TrendingUp, TrendingDown, Activity, ExternalLink, 
  Clock, CandlestickChart, LineChart, BarChart2, Maximize2, Minimize2,
  ChevronDown, Layers, Bell, Star, RefreshCw, Settings, Target,
  ArrowUpRight, ArrowDownRight, Zap, AlertTriangle, Eye, EyeOff
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Timeframe options
const TIMEFRAMES = [
  { id: '1', label: '1m', interval: '1' },
  { id: '5', label: '5m', interval: '5' },
  { id: '15', label: '15m', interval: '15' },
  { id: '60', label: '1H', interval: '60' },
  { id: 'D', label: '1D', interval: 'D' },
  { id: 'W', label: '1W', interval: 'W' },
];

// LuxAlgo-style indicator signals
const IndicatorSignal = memo(({ type, value, label }) => {
  const getStyle = () => {
    switch(type) {
      case 'BUY': return { bg: 'rgba(34, 197, 94, 0.2)', border: '#22c55e', text: '#22c55e' };
      case 'SELL': return { bg: 'rgba(239, 68, 68, 0.2)', border: '#ef4444', text: '#ef4444' };
      case 'BULLISH': return { bg: 'rgba(34, 197, 94, 0.15)', border: '#22c55e', text: '#22c55e' };
      case 'BEARISH': return { bg: 'rgba(239, 68, 68, 0.15)', border: '#ef4444', text: '#ef4444' };
      default: return { bg: 'rgba(156, 163, 175, 0.2)', border: '#9ca3af', text: '#9ca3af' };
    }
  };
  const style = getStyle();
  
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ backgroundColor: style.bg, border: `1px solid ${style.border}` }}>
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-sm font-bold" style={{ color: style.text }}>{value}</span>
    </div>
  );
});

// Smart Money Concepts Panel
const SmartMoneyPanel = memo(({ symbol, data }) => {
  if (!data) return null;
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
      <div className="text-center p-2">
        <div className="text-xs text-gray-400 mb-1">Order Block</div>
        <div className={`text-sm font-bold ${data.orderBlock?.type === 'BULLISH' ? 'text-green-400' : 'text-red-400'}`}>
          {data.orderBlock?.level || '--'}
        </div>
        <div className="text-[10px] text-gray-500">{data.orderBlock?.type || 'N/A'}</div>
      </div>
      <div className="text-center p-2">
        <div className="text-xs text-gray-400 mb-1">Fair Value Gap</div>
        <div className={`text-sm font-bold ${data.fvg?.type === 'BULLISH' ? 'text-green-400' : 'text-red-400'}`}>
          {data.fvg?.range || '--'}
        </div>
        <div className="text-[10px] text-gray-500">{data.fvg?.filled ? 'Filled' : 'Open'}</div>
      </div>
      <div className="text-center p-2">
        <div className="text-xs text-gray-400 mb-1">Liquidity Zone</div>
        <div className="text-sm font-bold text-yellow-400">
          {data.liquidity?.level || '--'}
        </div>
        <div className="text-[10px] text-gray-500">{data.liquidity?.type || 'N/A'}</div>
      </div>
      <div className="text-center p-2">
        <div className="text-xs text-gray-400 mb-1">Market Structure</div>
        <div className={`text-sm font-bold ${data.structure === 'BULLISH' ? 'text-green-400' : data.structure === 'BEARISH' ? 'text-red-400' : 'text-gray-400'}`}>
          {data.structure || 'N/A'}
        </div>
        <div className="text-[10px] text-gray-500">{data.structureBreak || ''}</div>
      </div>
    </div>
  );
});

// Combined Signal Summary
const SignalSummary = memo(({ signals }) => {
  if (!signals) return null;
  
  const overallSignal = signals.overall || 'NEUTRAL';
  const confidence = signals.confidence || 0;
  
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl" 
      style={{ 
        backgroundColor: overallSignal === 'BUY' ? 'rgba(34, 197, 94, 0.1)' : overallSignal === 'SELL' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(156, 163, 175, 0.1)',
        border: `1px solid ${overallSignal === 'BUY' ? 'rgba(34, 197, 94, 0.3)' : overallSignal === 'SELL' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)'}`
      }}>
      <div className="flex items-center gap-3">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
          overallSignal === 'BUY' ? 'bg-green-500/20' : overallSignal === 'SELL' ? 'bg-red-500/20' : 'bg-gray-500/20'
        }`}>
          {overallSignal === 'BUY' ? <TrendingUp className="w-7 h-7 text-green-400" /> : 
           overallSignal === 'SELL' ? <TrendingDown className="w-7 h-7 text-red-400" /> : 
           <Activity className="w-7 h-7 text-gray-400" />}
        </div>
        <div>
          <div className={`text-2xl font-bold ${
            overallSignal === 'BUY' ? 'text-green-400' : overallSignal === 'SELL' ? 'text-red-400' : 'text-gray-400'
          }`}>
            {overallSignal}
          </div>
          <div className="text-xs text-gray-400">Combined Signal</div>
        </div>
      </div>
      
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-400">Confidence</span>
          <span className="text-sm font-bold">{confidence}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              overallSignal === 'BUY' ? 'bg-green-500' : overallSignal === 'SELL' ? 'bg-red-500' : 'bg-gray-500'
            }`}
            style={{ width: `${confidence}%` }}
          />
        </div>
      </div>
      
      <div className="hidden sm:flex flex-col gap-1">
        {signals.components?.slice(0, 3).map((comp, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className={`w-2 h-2 rounded-full ${comp.signal === 'BUY' ? 'bg-green-400' : comp.signal === 'SELL' ? 'bg-red-400' : 'bg-gray-400'}`} />
            <span className="text-gray-400">{comp.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
});

export default function AdvancedStockChart({ 
  symbol, 
  onClose, 
  darkMode = true,
  showModal = true,
  height = 500
}) {
  const [interval, setInterval] = useState('D');
  const [stockData, setStockData] = useState(null);
  const [signals, setSignals] = useState(null);
  const [smartMoney, setSmartMoney] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showIndicators, setShowIndicators] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);
  const widgetRef = useRef(null);

  const cleanSymbol = symbol?.replace('.NS', '').replace('.BO', '').replace('NSE:', '') || 'RELIANCE';

  // Fetch stock data and signals
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch stock data
        let stockRes = null;
        try {
          const stockResponse = await fetch(`${BACKEND_URL}/api/stock/${cleanSymbol}`);
          if (stockResponse.ok) {
            stockRes = await stockResponse.json();
          }
        } catch (e) {
          console.log('Stock fetch error:', e);
        }
        
        // Fetch signals data
        let signalRes = null;
        try {
          const signalResponse = await fetch(`${BACKEND_URL}/api/stock/${cleanSymbol}/signals`);
          if (signalResponse.ok) {
            signalRes = await signalResponse.json();
          }
        } catch (e) {
          console.log('Signals fetch error:', e);
        }
        
        setStockData(stockRes);
        
        // Use backend signals if available, otherwise generate locally
        if (signalRes && signalRes.overall) {
          setSignals(signalRes);
          setSmartMoney(signalRes.smartMoney);
        } else if (stockRes) {
          const generatedSignals = generateSignals(stockRes);
          setSignals(generatedSignals);
          setSmartMoney(generateSmartMoneyData(stockRes));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (symbol) fetchData();
  }, [symbol, cleanSymbol]);

  // Generate LuxAlgo-style signals from stock data
  const generateSignals = (data) => {
    if (!data) return null;
    
    const change = data.change || 0;
    const changePercent = data.changePercent || 0;
    const volume = data.volume || 0;
    const avgVolume = data.avgVolume || volume;
    const rsi = data.rsi || 50;
    const volumeRatio = avgVolume > 0 ? volume / avgVolume : 1;
    
    // Smart Money Concepts scoring
    let score = 0;
    const components = [];
    
    // 1. Trend Analysis (EMA alignment)
    if (data.price > data.ema20 && data.ema20 > data.ema50) {
      score += 25;
      components.push({ name: 'EMA Trend', signal: 'BUY' });
    } else if (data.price < data.ema20 && data.ema20 < data.ema50) {
      score -= 25;
      components.push({ name: 'EMA Trend', signal: 'SELL' });
    } else {
      components.push({ name: 'EMA Trend', signal: 'NEUTRAL' });
    }
    
    // 2. RSI Analysis
    if (rsi > 30 && rsi < 70) {
      if (rsi > 50) {
        score += 15;
        components.push({ name: 'RSI', signal: 'BUY' });
      } else {
        score -= 10;
        components.push({ name: 'RSI', signal: 'SELL' });
      }
    } else if (rsi <= 30) {
      score += 20; // Oversold = potential buy
      components.push({ name: 'RSI', signal: 'BUY' });
    } else {
      score -= 20; // Overbought = potential sell
      components.push({ name: 'RSI', signal: 'SELL' });
    }
    
    // 3. Volume Confirmation
    if (volumeRatio > 1.5 && changePercent > 0) {
      score += 20;
      components.push({ name: 'Volume', signal: 'BUY' });
    } else if (volumeRatio > 1.5 && changePercent < 0) {
      score -= 20;
      components.push({ name: 'Volume', signal: 'SELL' });
    } else {
      components.push({ name: 'Volume', signal: 'NEUTRAL' });
    }
    
    // 4. Price Action
    if (changePercent > 1) {
      score += 15;
      components.push({ name: 'Price Action', signal: 'BUY' });
    } else if (changePercent < -1) {
      score -= 15;
      components.push({ name: 'Price Action', signal: 'SELL' });
    } else {
      components.push({ name: 'Price Action', signal: 'NEUTRAL' });
    }
    
    // 5. Support/Resistance proximity
    const distToSupport = data.support ? ((data.price - data.support) / data.price) * 100 : 5;
    const distToResistance = data.resistance ? ((data.resistance - data.price) / data.price) * 100 : 5;
    
    if (distToSupport < 2) {
      score += 10;
      components.push({ name: 'Support', signal: 'BUY' });
    } else if (distToResistance < 2) {
      score -= 10;
      components.push({ name: 'Resistance', signal: 'SELL' });
    }
    
    // Calculate overall signal
    let overall = 'NEUTRAL';
    if (score >= 40) overall = 'BUY';
    else if (score >= 20) overall = 'BUY';
    else if (score <= -40) overall = 'SELL';
    else if (score <= -20) overall = 'SELL';
    
    const confidence = Math.min(100, Math.max(0, 50 + score));
    
    return { overall, confidence, score, components };
  };

  // Generate Smart Money Concepts data
  const generateSmartMoneyData = (data) => {
    if (!data) return null;
    
    const price = data.price || 0;
    const high = data.dayHigh || price * 1.02;
    const low = data.dayLow || price * 0.98;
    const change = data.changePercent || 0;
    
    return {
      orderBlock: {
        type: change > 0 ? 'BULLISH' : 'BEARISH',
        level: change > 0 ? Math.round(low * 100) / 100 : Math.round(high * 100) / 100
      },
      fvg: {
        type: change > 0 ? 'BULLISH' : 'BEARISH',
        range: `${Math.round(low)}-${Math.round(high)}`,
        filled: Math.abs(change) < 1
      },
      liquidity: {
        type: change > 0 ? 'Buy Side' : 'Sell Side',
        level: change > 0 ? Math.round(high * 1.01) : Math.round(low * 0.99)
      },
      structure: change > 1 ? 'BULLISH' : change < -1 ? 'BEARISH' : 'RANGING',
      structureBreak: Math.abs(change) > 2 ? 'Break of Structure' : ''
    };
  };

  // Open TradingView in new tab
  const openTradingView = () => {
    window.open(`https://www.tradingview.com/chart/?symbol=NSE:${cleanSymbol}`, '_blank');
  };

  // TradingView embed URL for iframe (works better for Indian stocks)
  const getTradingViewEmbedUrl = () => {
    return `https://www.tradingview.com/widgetembed/?frameElementId=tradingview_widget&symbol=NSE:${cleanSymbol}&interval=${interval}&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=f1f3f6&studies=[]&theme=${darkMode ? 'dark' : 'light'}&style=1&timezone=Asia/Kolkata&withdateranges=1&showpopupbutton=1&studies_overrides={}&overrides={}&enabled_features=[]&disabled_features=[]&locale=en`;
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (!symbol) return null;

  const chartContainerId = `tradingview_${cleanSymbol.replace(/[^a-zA-Z0-9]/g, '')}`;

  const content = (
    <div className={`flex flex-col h-full ${isFullscreen ? 'fixed inset-0 z-50' : ''}`} 
      style={{ backgroundColor: darkMode ? '#0f172a' : '#ffffff' }}>
      
      {/* Header */}
      <div className="flex items-center justify-between p-3 sm:p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-blue-500/20">
            <CandlestickChart className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold">{cleanSymbol}</h2>
              {stockData?.price && (
                <span className={`text-base sm:text-lg font-bold ${stockData.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ₹{stockData.price?.toLocaleString()}
                </span>
              )}
            </div>
            {stockData && (
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span className={stockData.change >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {stockData.change >= 0 ? '+' : ''}{stockData.change?.toFixed(2)} 
                  ({stockData.changePercent?.toFixed(2)}%)
                </span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-400">Vol: {(stockData.volume / 100000)?.toFixed(2)}L</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Timeframe Selector */}
          <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
            {TIMEFRAMES.map(tf => (
              <button
                key={tf.id}
                onClick={() => setInterval(tf.interval)}
                className={`px-2 py-1 text-xs rounded transition-all ${
                  interval === tf.interval
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setShowIndicators(!showIndicators)}
            className={`p-2 rounded-lg transition-all ${showIndicators ? 'bg-purple-500/20 text-purple-400' : 'text-gray-400 hover:bg-white/10'}`}
            title="Toggle Indicators Panel"
          >
            {showIndicators ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg text-gray-400 hover:bg-white/10 transition-all"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
      
      {/* Mobile Timeframe Selector */}
      <div className="sm:hidden flex items-center gap-1 p-2 overflow-x-auto" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
        {TIMEFRAMES.map(tf => (
          <button
            key={tf.id}
            onClick={() => setInterval(tf.interval)}
            className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap transition-all ${
              interval === tf.interval
                ? 'bg-purple-500 text-white'
                : 'text-gray-400 bg-white/5'
            }`}
          >
            {tf.label}
          </button>
        ))}
      </div>

      {/* Signal Summary */}
      {showIndicators && signals && (
        <div className="p-3 sm:p-4">
          <SignalSummary signals={signals} />
        </div>
      )}
      
      {/* Smart Money Panel */}
      {showIndicators && smartMoney && (
        <div className="px-3 sm:px-4 pb-3">
          <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
            <Zap className="w-3 h-3 text-purple-400" />
            Smart Money Concepts
          </div>
          <SmartMoneyPanel symbol={cleanSymbol} data={smartMoney} />
        </div>
      )}

      {/* TradingView Chart - Using iframe for better NSE support */}
      <div className="flex-1 min-h-0 p-2 sm:p-4">
        <div className="relative w-full rounded-xl overflow-hidden bg-[#131722]"
          style={{ height: isFullscreen ? 'calc(100vh - 300px)' : `${height}px` }}>
          {/* TradingView Advanced Chart iframe */}
          <iframe
            src={`https://www.tradingview.com/widgetembed/?frameElementId=tradingview_chart&symbol=NSE:${cleanSymbol}&interval=${interval}&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=${darkMode ? '131722' : 'f1f3f6'}&studies=RSI@tv-basicstudies&theme=${darkMode ? 'dark' : 'light'}&style=1&timezone=Asia%2FKolkata&withdateranges=1&showpopupbutton=1`}
            className="w-full h-full border-0"
            allowFullScreen
            title={`${cleanSymbol} Chart`}
          />
          
          {/* Overlay button to open TradingView */}
          <button
            onClick={openTradingView}
            className="absolute top-2 right-2 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs bg-purple-600/90 text-white hover:bg-purple-500 transition-all shadow-lg z-10"
          >
            <ExternalLink className="w-3 h-3" />
            Open Full Chart
          </button>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="p-3 sm:p-4 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all">
            <Target className="w-4 h-4" />
            <span className="hidden sm:inline">Set Alert</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all">
            <Star className="w-4 h-4" />
            <span className="hidden sm:inline">Watchlist</span>
          </button>
        </div>
        
        <button
          onClick={openTradingView}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
        >
          <ExternalLink className="w-4 h-4" />
          Open in TradingView
        </button>
      </div>
    </div>
  );

  // Modal wrapper
  if (showModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm">
        <div 
          className={`w-full rounded-2xl overflow-hidden shadow-2xl ${isFullscreen ? 'h-full' : 'max-w-6xl max-h-[95vh]'}`}
          style={{ backgroundColor: darkMode ? '#0f172a' : '#ffffff' }}
        >
          {content}
        </div>
      </div>
    );
  }

  return content;
}
