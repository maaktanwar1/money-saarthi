import { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, RefreshCw, Clock, CheckCircle, AlertTriangle, Server, Zap } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function CacheStatus({ minimal = false }) {
  const [cacheInfo, setCacheInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCacheStatus();
    // Auto-refresh status every 10 seconds to show countdown
    const interval = setInterval(fetchCacheStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchCacheStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/cache/status`);
      setCacheInfo(response.data.cache_info);
      setError(null);
    } catch (err) {
      console.error('Error fetching cache status:', err);
      setError('Cache unavailable');
    } finally {
      setLoading(false);
    }
  };

  const refreshCache = async (force = false) => {
    try {
      setRefreshing(true);
      const response = await axios.post(`${API}/cache/refresh?force=${force}`);
      setCacheInfo(response.data.result.cache_info);
      setError(null);
    } catch (err) {
      console.error('Error refreshing cache:', err);
      setError('Failed to refresh cache');
    } finally {
      setRefreshing(false);
    }
  };

  // Format seconds into mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (minimal) {
    // Minimal version for header/sidebar
    return (
      <div className="flex items-center gap-2 text-xs">
        {cacheInfo?.is_valid ? (
          <span className="flex items-center gap-1 text-green-400">
            <CheckCircle className="w-3 h-3" />
            {cacheInfo.stock_count} stocks • {formatTime(cacheInfo.seconds_remaining || 0)}
          </span>
        ) : (
          <span className="flex items-center gap-1 text-yellow-400">
            <AlertTriangle className="w-3 h-3" />
            Refreshing...
          </span>
        )}
        {cacheInfo?.auto_refresh && (
          <Zap className="w-3 h-3 text-blue-400" title="Auto-refresh active" />
        )}
      </div>
    );
  }

  // Full version
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/20">
            <Database className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">FNO Data Cache</h3>
            <p className="text-xs text-gray-400">
              {cacheInfo?.auto_refresh 
                ? `🔄 Refreshes every ${cacheInfo.refresh_interval_minutes || 3} min • Persists ${cacheInfo.persist_days || 5} days` 
                : 'Manual refresh mode'}
            </p>
          </div>
        </div>
        <button
          onClick={() => refreshCache(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh Now'}
        </button>
      </div>

      {error ? (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      ) : loading && !cacheInfo ? (
        <div className="flex items-center justify-center p-4">
          <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : cacheInfo ? (
        <div className="space-y-3">
          {/* Status */}
          <div className="flex items-center gap-2">
            {cacheInfo.is_valid ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-green-400 font-medium">Cache Valid</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-400 font-medium">Cache Expired</span>
              </>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                <Server className="w-3 h-3" />
                Stocks Cached
              </div>
              <p className="text-xl font-bold text-white">{cacheInfo.stock_count || 0}</p>
            </div>
            
            <div className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                <Clock className="w-3 h-3" />
                Last Updated
              </div>
              <p className="text-sm font-medium text-white">
                {cacheInfo.last_fetch_formatted || 'Never'}
              </p>
            </div>
            
            <div className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                <Clock className="w-3 h-3" />
                Next Refresh
              </div>
              <p className="text-xl font-bold text-white">
                {cacheInfo.seconds_until_refresh > 0 ? formatTime(cacheInfo.seconds_until_refresh) : '0:00'}
              </p>
            </div>
            
            <div className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                <Database className="w-3 h-3" />
                Data Persists
              </div>
              <p className="text-sm font-medium text-white">
                {cacheInfo.days_remaining > 0 ? `${cacheInfo.days_remaining} days` : 'Expired'}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          {cacheInfo.is_valid && cacheInfo.seconds_until_refresh > 0 && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Next refresh in {formatTime(cacheInfo.seconds_until_refresh)}</span>
                <span>{Math.round((cacheInfo.minutes_until_refresh / (cacheInfo.refresh_interval_minutes || 3)) * 100)}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-green-500 to-blue-500 transition-all"
                  style={{ width: `${(cacheInfo.minutes_until_refresh / (cacheInfo.refresh_interval_minutes || 3)) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Fetching Status */}
          {cacheInfo.is_fetching && (
            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Data fetch in progress...
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
