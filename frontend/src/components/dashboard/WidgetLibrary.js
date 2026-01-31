import React, { useState, useEffect, useCallback } from 'react';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import {
  TrendingUp, TrendingDown, BarChart2, Grid3X3, Globe, Gauge,
  Zap, Target, ArrowUp, ArrowDown, Layers, PieChart, List,
  Crosshair, Activity, Percent, Star, Briefcase, Bell, History,
  Newspaper, MessageSquare, Users, Calendar, FileText, LineChart,
  Grid, RefreshCw, Calculator, Scale, DollarSign, Bitcoin, Package,
  Clock, Timer, Home, BookOpen, Filter, Rocket, Plus
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Icon mapping
const ICON_MAP = {
  TrendingUp, TrendingDown, BarChart2, Grid3X3, Globe, Gauge,
  Zap, Target, ArrowUp, ArrowDown, Layers, PieChart, List,
  Crosshair, Activity, Percent, Star, Briefcase, Bell, History,
  Newspaper, MessageSquare, Users, Calendar, FileText, LineChart,
  Grid, RefreshCw, Calculator, Scale, DollarSign, Bitcoin, Package,
  Clock, Timer, Home, BookOpen, Filter, Rocket, Plus
};

// Widget component implementations
export const MarketIndicesWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/ticker-data`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return <div className="p-3 text-center" style={{ color: '#8E8E93' }}>Loading...</div>;

  return (
    <div className="p-3 h-full">
      <div className="grid grid-cols-3 gap-2 h-full">
        {data.slice(0, 6).map((item, i) => (
          <div key={i} className="p-2 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
            <div className="text-xs" style={{ color: '#8E8E93' }}>{item.symbol}</div>
            <div className="font-bold text-sm" style={{ color: '#FFFFFF' }}>₹{item.lastPrice?.toLocaleString()}</div>
            <div className={`text-xs ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {item.change >= 0 ? '+' : ''}{item.pChange?.toFixed(2)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TopGainersWidget = ({ config }) => {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/nse/gainers-losers`);
        if (res.ok) {
          const result = await res.json();
          setData(result.gainers?.slice(0, 8) || []);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="space-y-1">
        {data.map((stock, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div>
              <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{stock.symbol}</div>
              <div className="text-xs" style={{ color: '#8E8E93' }}>₹{stock.ltp?.toLocaleString()}</div>
            </div>
            <Badge className="bg-green-500/20 text-green-400">+{stock.pChange?.toFixed(2)}%</Badge>
          </div>
        ))}
        {data.length === 0 && <div className="text-center py-4" style={{ color: '#8E8E93' }}>Loading...</div>}
      </div>
    </div>
  );
};

export const TopLosersWidget = ({ config }) => {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/nse/gainers-losers`);
        if (res.ok) {
          const result = await res.json();
          setData(result.losers?.slice(0, 8) || []);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="space-y-1">
        {data.map((stock, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div>
              <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{stock.symbol}</div>
              <div className="text-xs" style={{ color: '#8E8E93' }}>₹{stock.ltp?.toLocaleString()}</div>
            </div>
            <Badge className="bg-red-500/20 text-red-400">{stock.pChange?.toFixed(2)}%</Badge>
          </div>
        ))}
        {data.length === 0 && <div className="text-center py-4" style={{ color: '#8E8E93' }}>Loading...</div>}
      </div>
    </div>
  );
};

export const WatchlistWidget = ({ config }) => {
  const [watchlist, setWatchlist] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userId = localStorage.getItem('userId') || 'default';
        const res = await fetch(`${API_BASE}/api/watchlist/${userId}`);
        if (res.ok) {
          const result = await res.json();
          setWatchlist(result.stocks?.slice(0, 10) || []);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Star className="h-4 w-4 text-yellow-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Watchlist</span>
      </div>
      <div className="space-y-1">
        {watchlist.map((stock, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{stock.symbol}</div>
            <div className={`text-xs ${(stock.change || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ₹{stock.price?.toLocaleString() || '-'}
            </div>
          </div>
        ))}
        {watchlist.length === 0 && (
          <div className="text-center py-4 text-sm" style={{ color: '#8E8E93' }}>No stocks in watchlist</div>
        )}
      </div>
    </div>
  );
};

export const LiveNewsWidget = ({ config }) => {
  const [news, setNews] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/news/live-feed?limit=10`);
        if (res.ok) {
          const result = await res.json();
          setNews(result.news || []);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Newspaper className="h-4 w-4 text-blue-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Live News</span>
      </div>
      <div className="space-y-2">
        {news.slice(0, 6).map((item, i) => (
          <div key={i} className="p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div className="text-sm" style={{ color: '#FFFFFF' }}>{item.headline}</div>
            <div className="text-xs mt-1 flex items-center gap-2" style={{ color: '#8E8E93' }}>
              <span>{item.source}</span>
              <span>•</span>
              <span>{item.time}</span>
            </div>
          </div>
        ))}
        {news.length === 0 && <div className="text-center py-4" style={{ color: '#8E8E93' }}>Loading news...</div>}
      </div>
    </div>
  );
};

export const OIAnalysisWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/tools/oi-compass?index=NIFTY`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  if (!data) return <div className="p-3 text-center" style={{ color: '#8E8E93' }}>Loading...</div>;

  return (
    <div className="p-3 h-full">
      <div className="flex items-center gap-2 mb-3">
        <Layers className="h-4 w-4 text-purple-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>OI Analysis - {data.index}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>Spot Price</div>
          <div className="font-bold" style={{ color: '#FFFFFF' }}>₹{data.spot_price?.toLocaleString()}</div>
        </div>
        <div className="p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>ATM Strike</div>
          <div className="font-bold" style={{ color: '#FFFFFF' }}>{data.atm_strike}</div>
        </div>
        <div className="p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>PCR</div>
          <div className="font-bold" style={{ color: data.pcr > 1 ? '#30D158' : '#FF453A' }}>{data.pcr?.toFixed(2)}</div>
        </div>
        <div className="p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>Max Pain</div>
          <div className="font-bold" style={{ color: '#FFFFFF' }}>{data.max_pain || '-'}</div>
        </div>
      </div>
    </div>
  );
};

export const PCRRatioWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/tools/oi-compass?index=NIFTY`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const pcr = data?.pcr || 0;
  const sentiment = pcr > 1.2 ? 'Bullish' : pcr < 0.8 ? 'Bearish' : 'Neutral';
  const color = pcr > 1.2 ? '#30D158' : pcr < 0.8 ? '#FF453A' : '#FFD60A';

  return (
    <div className="p-3 h-full flex flex-col items-center justify-center">
      <PieChart className="h-8 w-8 mb-2" style={{ color }} />
      <div className="text-3xl font-bold" style={{ color }}>{pcr.toFixed(2)}</div>
      <div className="text-sm" style={{ color: '#8E8E93' }}>PCR Ratio</div>
      <Badge className="mt-2" style={{ backgroundColor: `${color}20`, color }}>{sentiment}</Badge>
    </div>
  );
};

export const VIXGaugeWidget = ({ config }) => {
  const [vix, setVix] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/ticker-data`);
        if (res.ok) {
          const data = await res.json();
          const vixData = data.find(d => d.symbol === 'INDIA VIX');
          if (vixData) setVix(vixData);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const vixValue = vix?.lastPrice || 0;
  const sentiment = vixValue > 20 ? 'Fear' : vixValue < 12 ? 'Greed' : 'Neutral';
  const color = vixValue > 20 ? '#FF453A' : vixValue < 12 ? '#30D158' : '#FFD60A';

  return (
    <div className="p-3 h-full flex flex-col items-center justify-center">
      <Gauge className="h-8 w-8 mb-2" style={{ color }} />
      <div className="text-3xl font-bold" style={{ color }}>{vixValue.toFixed(2)}</div>
      <div className="text-sm" style={{ color: '#8E8E93' }}>India VIX</div>
      <Badge className="mt-2" style={{ backgroundColor: `${color}20`, color }}>{sentiment}</Badge>
    </div>
  );
};

export const FIIDIIFlowWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/fii-dii/cash`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  if (!data) return <div className="p-3 text-center" style={{ color: '#8E8E93' }}>Loading...</div>;

  const todayFII = data.today?.fii_net || 0;
  const todayDII = data.today?.dii_net || 0;

  return (
    <div className="p-3 h-full">
      <div className="flex items-center gap-2 mb-3">
        <Users className="h-4 w-4 text-cyan-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>FII/DII Flow</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 rounded text-center" style={{ backgroundColor: todayFII >= 0 ? 'rgba(48,209,88,0.15)' : 'rgba(255,69,58,0.15)' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>FII Net</div>
          <div className="font-bold" style={{ color: todayFII >= 0 ? '#30D158' : '#FF453A' }}>
            {todayFII >= 0 ? '+' : ''}₹{(todayFII / 100).toFixed(0)}Cr
          </div>
        </div>
        <div className="p-2 rounded text-center" style={{ backgroundColor: todayDII >= 0 ? 'rgba(48,209,88,0.15)' : 'rgba(255,69,58,0.15)' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>DII Net</div>
          <div className="font-bold" style={{ color: todayDII >= 0 ? '#30D158' : '#FF453A' }}>
            {todayDII >= 0 ? '+' : ''}₹{(todayDII / 100).toFixed(0)}Cr
          </div>
        </div>
      </div>
    </div>
  );
};

export const HighVolumeWidget = ({ config }) => {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/scanners/high-volume`);
        if (res.ok) {
          const result = await res.json();
          setData(result.results?.slice(0, 6) || []);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Zap className="h-4 w-4 text-yellow-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>High Volume</span>
      </div>
      <div className="space-y-1">
        {data.map((stock, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{stock.symbol}</div>
            <Badge variant="outline">{stock.volume_ratio?.toFixed(1)}x</Badge>
          </div>
        ))}
        {data.length === 0 && <div className="text-center py-4" style={{ color: '#8E8E93' }}>Loading...</div>}
      </div>
    </div>
  );
};

export const ExpiryCountdownWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/calendar/fno-expiry`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const nextExpiry = data?.nextExpiry;

  return (
    <div className="p-3 h-full flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Timer className="h-4 w-4 text-yellow-400" />
        <span className="text-sm" style={{ color: '#8E8E93' }}>F&O Expiry</span>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold" style={{ color: '#FFD60A' }}>{nextExpiry?.daysUntil || '-'} days</div>
        <div className="text-xs" style={{ color: '#8E8E93' }}>{nextExpiry?.type || '-'}</div>
      </div>
    </div>
  );
};

export const NextHolidayWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/calendar/holidays?year=${new Date().getFullYear()}`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const nextHoliday = data?.nextHoliday;

  return (
    <div className="p-3 h-full flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-red-400" />
        <span className="text-sm" style={{ color: '#8E8E93' }}>Next Holiday</span>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold" style={{ color: '#FF453A' }}>{nextHoliday?.daysUntil || '-'} days</div>
        <div className="text-xs truncate max-w-20" style={{ color: '#8E8E93' }}>{nextHoliday?.name || '-'}</div>
      </div>
    </div>
  );
};

export const CryptoPricesWidget = ({ config }) => {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/crypto/prices`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Bitcoin className="h-4 w-4 text-orange-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Crypto</span>
      </div>
      <div className="space-y-1">
        {data.slice(0, 6).map((coin, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{coin.symbol}</div>
            <div className="text-right">
              <div className="text-xs" style={{ color: '#FFFFFF' }}>${coin.price?.toLocaleString()}</div>
              <div className={`text-xs ${coin.change_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {coin.change_24h >= 0 ? '+' : ''}{coin.change_24h?.toFixed(2)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SwingSignalsWidget = ({ config }) => {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/tools/swing-spectrum`);
        if (res.ok) {
          const result = await res.json();
          setData([...(result.strong_buy || []).slice(0, 3), ...(result.strong_sell || []).slice(0, 3)]);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Target className="h-4 w-4 text-purple-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Swing Signals</span>
      </div>
      <div className="space-y-1">
        {data.map((stock, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{stock.symbol}</div>
            <Badge className={stock.signal === 'STRONG BUY' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
              {stock.signal}
            </Badge>
          </div>
        ))}
        {data.length === 0 && <div className="text-center py-4" style={{ color: '#8E8E93' }}>Loading...</div>}
      </div>
    </div>
  );
};

export const AlertsActiveWidget = ({ config }) => {
  const [alerts, setAlerts] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const sessionId = localStorage.getItem('session_id');
        const res = await fetch(`${API_BASE}/api/alerts?status=active`, {
          credentials: 'include',
          headers: sessionId ? { 'X-Session-ID': sessionId } : {}
        });
        if (res.ok) {
          const result = await res.json();
          setAlerts(Array.isArray(result) ? result.slice(0, 5) : []);
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Bell className="h-4 w-4 text-orange-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Active Alerts</span>
      </div>
      <div className="space-y-1">
        {alerts.map((alert, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: '#2C2C2E' }}>
            <div>
              <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>{alert.symbol}</div>
              <div className="text-xs" style={{ color: '#8E8E93' }}>{alert.condition} ₹{alert.price}</div>
            </div>
            <Badge variant="outline" className="text-orange-400">Active</Badge>
          </div>
        ))}
        {alerts.length === 0 && <div className="text-center py-4" style={{ color: '#8E8E93' }}>No active alerts</div>}
      </div>
    </div>
  );
};

export const MarketSentimentWidget = ({ config }) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/news/social-sentiment`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const sentiment = data?.overallSentiment || { score: 0, label: 'Neutral' };
  const color = sentiment.score > 0.3 ? '#30D158' : sentiment.score < -0.3 ? '#FF453A' : '#FFD60A';

  return (
    <div className="p-3 h-full flex flex-col items-center justify-center">
      <MessageSquare className="h-8 w-8 mb-2" style={{ color }} />
      <div className="text-2xl font-bold" style={{ color }}>{(sentiment.score * 100).toFixed(0)}%</div>
      <div className="text-sm" style={{ color: '#8E8E93' }}>Social Sentiment</div>
      <Badge className="mt-2" style={{ backgroundColor: `${color}20`, color }}>{sentiment.label}</Badge>
    </div>
  );
};

export const SectorHeatmapWidget = ({ config }) => {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/sector-insights`);
        if (res.ok) setData(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="p-2 h-full overflow-auto">
      <div className="flex items-center gap-2 mb-2">
        <Grid3X3 className="h-4 w-4 text-blue-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Sector Heatmap</span>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {data.slice(0, 9).map((sector, i) => {
          const change = sector.change || 0;
          const bgColor = change >= 1 ? 'rgba(48,209,88,0.3)' : change >= 0 ? 'rgba(48,209,88,0.15)' : 
                         change <= -1 ? 'rgba(255,69,58,0.3)' : 'rgba(255,69,58,0.15)';
          return (
            <div key={i} className="p-2 rounded text-center" style={{ backgroundColor: bgColor }}>
              <div className="text-xs truncate" style={{ color: '#FFFFFF' }}>{sector.sector?.slice(0, 10)}</div>
              <div className={`text-sm font-bold ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {change >= 0 ? '+' : ''}{change.toFixed(1)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const QuickCalcWidget = ({ config }) => {
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  
  const total = (parseFloat(qty) || 0) * (parseFloat(price) || 0);

  return (
    <div className="p-3 h-full">
      <div className="flex items-center gap-2 mb-3">
        <Calculator className="h-4 w-4 text-green-400" />
        <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Quick Calculator</span>
      </div>
      <div className="space-y-2">
        <input
          type="number"
          placeholder="Quantity"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="w-full p-2 rounded text-sm"
          style={{ backgroundColor: '#2C2C2E', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' }}
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full p-2 rounded text-sm"
          style={{ backgroundColor: '#2C2C2E', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' }}
        />
        <div className="p-2 rounded text-center" style={{ backgroundColor: '#2C2C2E' }}>
          <div className="text-xs" style={{ color: '#8E8E93' }}>Total Value</div>
          <div className="font-bold" style={{ color: '#30D158' }}>₹{total.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
};

// Default placeholder widget
export const PlaceholderWidget = ({ widgetType, config }) => (
  <div className="p-3 h-full flex flex-col items-center justify-center" style={{ color: '#8E8E93' }}>
    <Grid className="h-8 w-8 mb-2 opacity-50" />
    <div className="text-sm">{widgetType}</div>
    <div className="text-xs">Widget coming soon</div>
  </div>
);

// Widget registry mapping type to component
export const WIDGET_COMPONENTS = {
  'market-indices': MarketIndicesWidget,
  'top-gainers': TopGainersWidget,
  'top-losers': TopLosersWidget,
  'watchlist': WatchlistWidget,
  'live-news': LiveNewsWidget,
  'oi-analysis': OIAnalysisWidget,
  'pcr-ratio': PCRRatioWidget,
  'vix-gauge': VIXGaugeWidget,
  'fii-dii-flow': FIIDIIFlowWidget,
  'high-volume': HighVolumeWidget,
  'expiry-countdown': ExpiryCountdownWidget,
  'next-holiday': NextHolidayWidget,
  'crypto-prices': CryptoPricesWidget,
  'swing-signals': SwingSignalsWidget,
  'alerts-active': AlertsActiveWidget,
  'market-sentiment': MarketSentimentWidget,
  'sector-heatmap': SectorHeatmapWidget,
  'quick-calc': QuickCalcWidget,
};

// Get widget component
export const getWidgetComponent = (type) => {
  return WIDGET_COMPONENTS[type] || PlaceholderWidget;
};

// Get icon component
export const getWidgetIcon = (iconName) => {
  return ICON_MAP[iconName] || Grid;
};

export default { WIDGET_COMPONENTS, getWidgetComponent, getWidgetIcon };
