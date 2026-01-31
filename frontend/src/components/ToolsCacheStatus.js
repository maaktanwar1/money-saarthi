/**
 * ToolsCacheStatus - Display all tools organized by cache type
 * 
 * Two cache types:
 * 1. BATCH CACHE (3-min refresh) - For scanners and analytical tools
 * 2. REALTIME CACHE (30-sec refresh) - For tick-by-tick data tools
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  RefreshCw, 
  Clock, 
  Zap, 
  Database, 
  BarChart2, 
  TrendingUp,
  Activity,
  LineChart,
  Search,
  AlertTriangle,
  CheckCircle,
  Layers
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app/api';

const ToolsCacheStatus = () => {
  const [toolsData, setToolsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [realtimeCacheStatus, setRealtimeCacheStatus] = useState(null);
  const [batchCacheStatus, setBatchCacheStatus] = useState(null);

  const fetchToolsList = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/tools/list`);
      if (response.ok) {
        const data = await response.json();
        setToolsData(data);
      } else {
        setError('Failed to fetch tools list');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCacheStatuses = async () => {
    try {
      // Fetch realtime cache status
      const realtimeRes = await fetch(`${API_BASE_URL}/cache/realtime/status`);
      if (realtimeRes.ok) {
        const data = await realtimeRes.json();
        setRealtimeCacheStatus(data);
      }

      // Fetch batch cache status
      const batchRes = await fetch(`${API_BASE_URL}/cache/status`);
      if (batchRes.ok) {
        const data = await batchRes.json();
        setBatchCacheStatus(data);
      }
    } catch (err) {
      console.error('Error fetching cache statuses:', err);
    }
  };

  useEffect(() => {
    fetchToolsList();
    fetchCacheStatuses();
    
    // Auto-refresh cache statuses every 30 seconds
    const interval = setInterval(fetchCacheStatuses, 30000);
    return () => clearInterval(interval);
  }, []);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'scanners':
        return <Search className="h-4 w-4" />;
      case 'analysis_tools':
        return <BarChart2 className="h-4 w-4" />;
      case 'market_data':
        return <TrendingUp className="h-4 w-4" />;
      case 'live_pricing':
        return <Zap className="h-4 w-4" />;
      case 'options_tools':
        return <Activity className="h-4 w-4" />;
      case 'alerts_watchlist':
        return <AlertTriangle className="h-4 w-4" />;
      case 'charts':
        return <LineChart className="h-4 w-4" />;
      case 'reference_data':
        return <Database className="h-4 w-4" />;
      default:
        return <Layers className="h-4 w-4" />;
    }
  };

  const formatRefreshRate = (refreshSec) => {
    if (refreshSec < 60) {
      return `${refreshSec}s`;
    }
    return `${Math.floor(refreshSec / 60)}m`;
  };

  if (loading) {
    return (
      <Card className="w-full bg-zinc-900 border-zinc-800">
        <CardContent className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-3 text-zinc-400">Loading tools cache configuration...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full bg-zinc-900 border-zinc-800">
        <CardContent className="py-6">
          <div className="text-red-500 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Error: {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cache Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Batch Cache Status */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              Batch Cache (3-min refresh)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Status:</span>
                <Badge variant={batchCacheStatus?.cache_loaded ? "success" : "secondary"}>
                  {batchCacheStatus?.cache_loaded ? "Active" : "Loading"}
                </Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Stocks Cached:</span>
                <span className="text-white font-medium">{batchCacheStatus?.total_stocks || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Persist Duration:</span>
                <span className="text-white">5 days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Refresh Interval:</span>
                <span className="text-white">3 minutes</span>
              </div>
              {batchCacheStatus?.last_refresh && (
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Last Refresh:</span>
                  <span className="text-white text-xs">
                    {new Date(batchCacheStatus.last_refresh).toLocaleTimeString()}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Realtime Cache Status */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Realtime Cache (30-sec refresh)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Status:</span>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Items Cached:</span>
                <span className="text-white font-medium">{realtimeCacheStatus?.total_items || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">TTL:</span>
                <span className="text-white">30 seconds</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Memory Only:</span>
                <span className="text-white">Yes</span>
              </div>
              {realtimeCacheStatus?.cache_keys && (
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Active Keys:</span>
                  <span className="text-white text-xs truncate max-w-32">
                    {realtimeCacheStatus.cache_keys.length} items
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tools by Cache Type */}
      {toolsData && (
        <div className="space-y-6">
          {/* Batch Cache Tools (3-min) */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-500" />
                Batch Cache Tools
                <Badge variant="outline" className="ml-2 text-blue-500 border-blue-500">
                  3-min refresh
                </Badge>
              </CardTitle>
              <p className="text-sm text-zinc-400">
                These tools use batch data that refreshes every 3 minutes. Ideal for scanners and analysis tools.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(toolsData.batch_cache || {}).map(([category, tools]) => (
                  <div key={category} className="bg-zinc-800 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-white flex items-center gap-2 mb-3">
                      {getCategoryIcon(category)}
                      {category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      <Badge variant="secondary" className="ml-auto">{tools.length}</Badge>
                    </h4>
                    <div className="space-y-1">
                      {tools.map((tool, idx) => (
                        <div key={idx} className="text-xs text-zinc-400 py-1 px-2 bg-zinc-900 rounded flex items-center">
                          <CheckCircle className="h-3 w-3 text-blue-500 mr-2" />
                          {tool}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Realtime Cache Tools (30-sec) */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Realtime Cache Tools
                <Badge variant="outline" className="ml-2 text-yellow-500 border-yellow-500">
                  30-sec refresh
                </Badge>
              </CardTitle>
              <p className="text-sm text-zinc-400">
                These tools need near-realtime data and use 30-second cache for fast loading while staying fresh.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(toolsData.realtime_cache || {}).map(([category, tools]) => (
                  <div key={category} className="bg-zinc-800 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-white flex items-center gap-2 mb-3">
                      {getCategoryIcon(category)}
                      {category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      <Badge variant="secondary" className="ml-auto">{tools.length}</Badge>
                    </h4>
                    <div className="space-y-1">
                      {tools.map((tool, idx) => (
                        <div key={idx} className="text-xs text-zinc-400 py-1 px-2 bg-zinc-900 rounded flex items-center">
                          <Zap className="h-3 w-3 text-yellow-500 mr-2" />
                          {tool}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Static Cache Tools */}
          {toolsData.static_cache && Object.keys(toolsData.static_cache).length > 0 && (
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-green-500" />
                  Static Cache Tools
                  <Badge variant="outline" className="ml-2 text-green-500 border-green-500">
                    24-hour cache
                  </Badge>
                </CardTitle>
                <p className="text-sm text-zinc-400">
                  Reference data that rarely changes. Cached for 24 hours.
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(toolsData.static_cache || {}).map(([category, tools]) => (
                    <div key={category} className="bg-zinc-800 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-white flex items-center gap-2 mb-3">
                        {getCategoryIcon(category)}
                        {category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        <Badge variant="secondary" className="ml-auto">{tools.length}</Badge>
                      </h4>
                      <div className="space-y-1">
                        {tools.map((tool, idx) => (
                          <div key={idx} className="text-xs text-zinc-400 py-1 px-2 bg-zinc-900 rounded flex items-center">
                            <Database className="h-3 w-3 text-green-500 mr-2" />
                            {tool}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Summary Stats */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Cache Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-zinc-800 rounded-lg">
                  <div className="text-2xl font-bold text-blue-500">
                    {toolsData.total_batch_tools || 0}
                  </div>
                  <div className="text-xs text-zinc-400">Batch Cache Tools</div>
                </div>
                <div className="text-center p-3 bg-zinc-800 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-500">
                    {toolsData.total_realtime_tools || 0}
                  </div>
                  <div className="text-xs text-zinc-400">Realtime Cache Tools</div>
                </div>
                <div className="text-center p-3 bg-zinc-800 rounded-lg">
                  <div className="text-2xl font-bold text-green-500">
                    {toolsData.total_static_tools || 0}
                  </div>
                  <div className="text-xs text-zinc-400">Static Cache Tools</div>
                </div>
                <div className="text-center p-3 bg-zinc-800 rounded-lg">
                  <div className="text-2xl font-bold text-white">
                    {(toolsData.total_batch_tools || 0) + 
                     (toolsData.total_realtime_tools || 0) + 
                     (toolsData.total_static_tools || 0)}
                  </div>
                  <div className="text-xs text-zinc-400">Total Tools</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Refresh Button */}
      <div className="flex justify-end gap-2">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => {
            fetchToolsList();
            fetchCacheStatuses();
          }}
          className="border-zinc-700 hover:bg-zinc-800"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>
    </div>
  );
};

export default ToolsCacheStatus;
