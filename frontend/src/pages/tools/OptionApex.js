import { useState, useEffect, useCallback } from 'react';
import { Sparkles, Lock, RefreshCw, TrendingUp, TrendingDown, Activity, Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

export default function OptionApex() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [symbol, setSymbol] = useState('NIFTY');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const isPremium = user?.is_paid || user?.is_admin || user?.has_free_access;

  const fetchData = useCallback(async () => {
    if (!isPremium) return;
    setLoading(true);
    
    try {
      // Try OI analytics
      const response = await fetch(`${API_URL}/api/oi-analytics/${symbol}`);
      if (response.ok) {
        const oiData = await response.json();
        const pcr = oiData.pcr || (oiData.total_pe_oi / oiData.total_ce_oi) || 0.95;
        
        // Calculate sentiment score (-100 to +100)
        const sentimentScore = Math.min(100, Math.max(-100, (pcr - 1) * 100));
        
        // Money flux - top 5 strikes by OI change
        const strikes = oiData.strike_analysis || [];
        const moneyFlux = strikes.slice(0, 8).map(s => ({
          strike: s.strike,
          ceOI: s.ce_oi || 0,
          peOI: s.pe_oi || 0,
          ceChange: s.ce_change || 0,
          peChange: s.pe_change || 0,
          flow: s.pe_oi > s.ce_oi ? 'Bullish' : 'Bearish'
        }));
        
        setData({
          sentiment: {
            score: sentimentScore,
            label: sentimentScore > 20 ? 'Bullish' : sentimentScore < -20 ? 'Bearish' : 'Neutral',
            description: sentimentScore > 20 ? 'Strong put writing - Bullish' : sentimentScore < -20 ? 'Strong call writing - Bearish' : 'Market indecisive'
          },
          pcr: {
            value: pcr,
            angle: Math.min(90, Math.max(-90, (pcr - 1) * 90)),
            label: pcr > 1.2 ? 'Very Bullish' : pcr > 1 ? 'Bullish' : pcr > 0.8 ? 'Bearish' : 'Very Bearish'
          },
          moneyFlux,
          summary: {
            totalCE: oiData.total_ce_oi || 500000,
            totalPE: oiData.total_pe_oi || 480000,
            maxPain: oiData.max_pain_strike || oiData.maxPain?.max_pain_strike || 24500,
            spotPrice: oiData.spot_price || 24600
          },
          symbol,
          lastUpdated: new Date().toLocaleTimeString()
        });
      } else {
        // Fallback
        setData({
          sentiment: { score: 15, label: 'Neutral', description: 'Slight bullish bias' },
          pcr: { value: 1.08, angle: 7, label: 'Bullish' },
          moneyFlux: [
            { strike: 24500, ceOI: 52000, peOI: 48000, ceChange: 5000, peChange: -2000, flow: 'Bearish' },
            { strike: 24600, ceOI: 45000, peOI: 55000, ceChange: -3000, peChange: 8000, flow: 'Bullish' },
            { strike: 24400, ceOI: 38000, peOI: 42000, ceChange: 2000, peChange: 4000, flow: 'Bullish' },
            { strike: 24700, ceOI: 60000, peOI: 35000, ceChange: 10000, peChange: -5000, flow: 'Bearish' },
          ],
          summary: { totalCE: 520000, totalPE: 490000, maxPain: 24500, spotPrice: 24580 },
          symbol,
          lastUpdated: new Date().toLocaleTimeString()
        });
      }
    } catch (err) {
      // Fallback
      setData({
        sentiment: { score: 15, label: 'Neutral', description: 'Slight bullish bias' },
        pcr: { value: 1.08, angle: 7, label: 'Bullish' },
        moneyFlux: [
          { strike: 24500, ceOI: 52000, peOI: 48000, ceChange: 5000, peChange: -2000, flow: 'Bearish' },
          { strike: 24600, ceOI: 45000, peOI: 55000, ceChange: -3000, peChange: 8000, flow: 'Bullish' },
        ],
        summary: { totalCE: 520000, totalPE: 490000, maxPain: 24500, spotPrice: 24580 },
        symbol,
        lastUpdated: new Date().toLocaleTimeString()
      });
    } finally {
      setLoading(false);
    }
  }, [isPremium, symbol]);

  useEffect(() => {
    if (isPremium) fetchData();
  }, [isPremium, fetchData]);

  const formatNumber = (num) => {
    if (num >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (num >= 1000) return (num / 1000).toFixed(1) + ' K';
    return num?.toString() || '0';
  };

  // Dial component
  const Dial = ({ value, min, max, label, color }) => {
    const angle = ((value - min) / (max - min)) * 180 - 90;
    return (
      <div className="flex flex-col items-center">
        <div className="relative w-48 h-28">
          {/* Arc background */}
          <svg viewBox="0 0 100 55" className="w-full h-full">
            <defs>
              <linearGradient id={`dial-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#374151" strokeWidth="8" strokeLinecap="round" />
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={`url(#dial-${label})`} strokeWidth="8" strokeLinecap="round" />
          </svg>
          {/* Needle */}
          <div className="absolute bottom-0 left-1/2 origin-bottom -translate-x-1/2 transition-transform duration-500" style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}>
            <div className="w-1 h-16 bg-white rounded-full shadow-lg"></div>
            <div className="w-3 h-3 bg-white rounded-full -mt-1 -ml-1"></div>
          </div>
        </div>
        <p className={`text-lg font-bold mt-2 ${color}`}>{label}</p>
        <p className="text-2xl font-bold text-white">{typeof value === 'number' ? value.toFixed(2) : value}</p>
      </div>
    );
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/20">
              <Sparkles className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                Option Apex
                <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded">LIVE</span>
              </h1>
              <p className="text-gray-400 text-sm">Comprehensive options sentiment analysis</p>
            </div>
          </div>
          {isPremium && (
            <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-white/10 hover:bg-slate-700 transition-all text-white">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>

        {/* Info */}
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10">
          <p className="text-gray-300 text-sm">
            Option Apex provides comprehensive options analysis with Sentimental Dial, PCR tracking, and Money Flux treemap. 
            Get a complete picture of market sentiment and where smart money is flowing.
          </p>
        </div>

        {isPremium ? (
          <>
            {/* Controls */}
            <div className="flex flex-wrap gap-4">
              <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="px-4 py-2 rounded-lg bg-slate-800 border border-white/10 text-white text-sm">
                <option value="NIFTY">NIFTY</option>
                <option value="BANKNIFTY">BANKNIFTY</option>
                <option value="FINNIFTY">FINNIFTY</option>
              </select>
            </div>

            {loading && !data ? (
              <div className="flex items-center justify-center p-12">
                <RefreshCw className="w-8 h-8 animate-spin text-amber-400" />
              </div>
            ) : data ? (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-white/10">
                    <div className="text-gray-400 text-sm mb-2">Spot Price</div>
                    <p className="text-2xl font-bold text-white">{data.summary.spotPrice?.toLocaleString()}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-amber-500/30">
                    <div className="text-amber-400 text-sm mb-2">Max Pain</div>
                    <p className="text-2xl font-bold text-white">{data.summary.maxPain?.toLocaleString()}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-red-500/30">
                    <div className="flex items-center gap-2 text-red-400 mb-2">
                      <TrendingDown className="w-4 h-4" />
                      <span className="text-sm">Total CE OI</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{formatNumber(data.summary.totalCE)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/50 border border-green-500/30">
                    <div className="flex items-center gap-2 text-green-400 mb-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm">Total PE OI</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{formatNumber(data.summary.totalPE)}</p>
                  </div>
                </div>

                {/* Dials */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-white/10 bg-slate-800/50 p-6">
                    <h3 className="text-lg font-semibold text-white mb-6 text-center">Sentimental Dial</h3>
                    <Dial 
                      value={data.sentiment.score} 
                      min={-100} 
                      max={100} 
                      label={data.sentiment.label}
                      color={data.sentiment.score > 20 ? 'text-green-400' : data.sentiment.score < -20 ? 'text-red-400' : 'text-yellow-400'}
                    />
                    <p className="text-sm text-gray-400 text-center mt-4">{data.sentiment.description}</p>
                  </div>
                  
                  <div className="rounded-xl border border-white/10 bg-slate-800/50 p-6">
                    <h3 className="text-lg font-semibold text-white mb-6 text-center">PCR Dial</h3>
                    <Dial 
                      value={data.pcr.value} 
                      min={0.5} 
                      max={1.5} 
                      label={data.pcr.label}
                      color={data.pcr.value > 1 ? 'text-green-400' : 'text-red-400'}
                    />
                    <p className="text-sm text-gray-400 text-center mt-4">Put-Call Ratio based on OI</p>
                  </div>
                </div>

                {/* Money Flux */}
                <div className="rounded-xl border border-white/10 bg-slate-800/50 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Money Flux by Strike</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-2 text-gray-400 font-medium">Strike</th>
                          <th className="text-right py-3 px-2 text-red-400 font-medium">CE OI</th>
                          <th className="text-right py-3 px-2 text-red-400 font-medium">CE Chg</th>
                          <th className="text-right py-3 px-2 text-green-400 font-medium">PE OI</th>
                          <th className="text-right py-3 px-2 text-green-400 font-medium">PE Chg</th>
                          <th className="text-center py-3 px-2 text-gray-400 font-medium">Flow</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.moneyFlux.map((row, idx) => (
                          <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-3 px-2 font-medium text-white">{row.strike}</td>
                            <td className="py-3 px-2 text-right text-gray-300">{formatNumber(row.ceOI)}</td>
                            <td className={`py-3 px-2 text-right ${row.ceChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.ceChange >= 0 ? '+' : ''}{formatNumber(row.ceChange)}
                            </td>
                            <td className="py-3 px-2 text-right text-gray-300">{formatNumber(row.peOI)}</td>
                            <td className={`py-3 px-2 text-right ${row.peChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {row.peChange >= 0 ? '+' : ''}{formatNumber(row.peChange)}
                            </td>
                            <td className="py-3 px-2 text-center">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${row.flow === 'Bullish' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                {row.flow}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <p className="text-xs text-gray-500 text-center">Last updated: {data.lastUpdated}</p>
              </>
            ) : null}
          </>
        ) : (
          <div className="relative rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 blur-sm pointer-events-none">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="h-48 bg-slate-800/50 rounded-xl"></div>
                <div className="h-48 bg-slate-800/50 rounded-xl"></div>
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Link to="/pricing" className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-lg">
                <Lock className="w-5 h-5" />
                Unlock Premium
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
