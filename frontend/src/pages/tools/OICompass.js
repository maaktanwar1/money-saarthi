import React, { useState, useCallback, useMemo } from 'react';
import { Compass, TrendingUp, TrendingDown, RefreshCw, Target, BarChart2, Layers, ArrowUp, ArrowDown, Activity } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import { useOICompass } from '../../hooks/useScannerDataEnhanced';
import { CardSkeleton, TableSkeleton, ChartSkeleton } from '../../components/skeletons';
import { VirtualTable } from '../../components/VirtualList';

export default function OICompass() {
  const [index, setIndex] = useState('NIFTY');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const { data, isLoading, isFetching, refetch, error } = useOICompass({
    symbol: index,
    autoRefresh,
  });

  // Memoize expensive computations
  const maxOI = useMemo(() => {
    if (!data?.strikes) return 1;
    return Math.max(...data.strikes.map(s => Math.max(s.call_oi || 0, s.put_oi || 0)));
  }, [data?.strikes]);

  // Table columns for VirtualTable
  const columns = useMemo(() => [
    { 
      key: 'call_oi', 
      header: 'Call OI', 
      width: '100px',
      render: (val) => <span className="text-green-400">{(val/1000).toFixed(0)}K</span>
    },
    { 
      key: 'call_oi_change', 
      header: 'Call Chg', 
      width: '90px',
      render: (val) => (
        <span className={val > 0 ? 'text-green-400' : 'text-red-400'}>
          {val > 0 ? '+' : ''}{(val/1000).toFixed(1)}K
        </span>
      )
    },
    { 
      key: 'strike', 
      header: 'STRIKE', 
      width: '100px',
      align: 'center',
      render: (val, row) => (
        <span className={`font-bold ${val === data?.atm_strike ? 'text-yellow-400' : 'text-white'}`}>
          {val} {val === data?.atm_strike && <span className="text-xs">ATM</span>}
        </span>
      )
    },
    { 
      key: 'put_oi_change', 
      header: 'Put Chg', 
      width: '90px',
      align: 'right',
      render: (val) => (
        <span className={val > 0 ? 'text-green-400' : 'text-red-400'}>
          {val > 0 ? '+' : ''}{(val/1000).toFixed(1)}K
        </span>
      )
    },
    { 
      key: 'put_oi', 
      header: 'Put OI', 
      width: '100px',
      align: 'right',
      render: (val) => <span className="text-red-400">{(val/1000).toFixed(0)}K</span>
    },
    { 
      key: 'pcr_strike', 
      header: 'PCR', 
      width: '80px',
      align: 'right',
      render: (val) => <span className="text-purple-400">{val}</span>
    },
  ], [data?.atm_strike]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500/20 to-yellow-500/20">
              <Compass className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">OI Compass</h1>
              <p className="text-gray-400 text-sm">Navigate Market Direction with Open Interest Analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              Auto Refresh
            </label>
            <button
              onClick={handleRefresh}
              disabled={isFetching}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Index Selection */}
        <div className="flex gap-2 mb-6">
          {['NIFTY', 'BANKNIFTY'].map(idx => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`px-6 py-3 rounded-xl font-bold transition-all ${
                index === idx
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              {idx}
            </button>
          ))}
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 mb-6 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
            Error loading data: {error.message}
            <button onClick={handleRefresh} className="ml-4 underline">Retry</button>
          </div>
        )}

        {isLoading ? (
          /* Skeleton Loading State */
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
            </div>
            <CardSkeleton showChart />
            <ChartSkeleton height={200} />
            <TableSkeleton rows={10} columns={6} />
          </div>
        ) : data && (
          <div className="space-y-6">
            {/* Spot & ATM Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
                <p className="text-xs text-gray-400 mb-1">Spot Price</p>
                <p className="text-2xl font-bold text-yellow-400">₹{data.spot_price?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10">
                <p className="text-xs text-gray-400 mb-1">ATM Strike</p>
                <p className="text-2xl font-bold text-blue-400">{data.atm_strike}</p>
              </div>
              <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/10">
                <p className="text-xs text-gray-400 mb-1">PCR</p>
                <p className="text-2xl font-bold text-purple-400">{data.summary?.pcr}</p>
              </div>
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10">
                <p className="text-xs text-gray-400 mb-1">Max Pain</p>
                <p className="text-2xl font-bold text-cyan-400">{data.summary?.max_pain}</p>
              </div>
            </div>

            {/* Direction Compass */}
            <div className={`p-6 rounded-2xl border ${
              data.summary?.pcr_signal?.includes('BULLISH') 
                ? 'border-green-500/30 bg-gradient-to-br from-green-500/10 to-emerald-500/5' 
                : data.summary?.pcr_signal?.includes('BEARISH')
                ? 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-rose-500/5'
                : 'border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-amber-500/5'
            }`}>
              <div className="flex items-center gap-4 mb-4">
                <Compass className="w-8 h-8 text-amber-400" />
                <div>
                  <p className="text-sm text-gray-400">Market Direction Signal</p>
                  <p className={`text-2xl font-bold ${
                    data.summary?.pcr_signal?.includes('BULLISH') ? 'text-green-400' :
                    data.summary?.pcr_signal?.includes('BEARISH') ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {data.summary?.pcr_signal}
                  </p>
                </div>
              </div>
              <p className="text-gray-300">{data.summary?.pcr_interpretation}</p>
            </div>

            {/* Support & Resistance from OI */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10">
                <div className="flex items-center gap-3 mb-2">
                  <ArrowUp className="w-6 h-6 text-red-400" />
                  <span className="font-bold text-lg">Resistance Zone</span>
                </div>
                <p className="text-3xl font-bold text-red-400">{data.summary?.resistance}</p>
                <p className="text-sm text-gray-400 mt-1">Max Call OI Strike</p>
                <p className="text-xs text-gray-500 mt-2">
                  Heavy call writing at this level suggests strong resistance. Market may face selling pressure here.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-green-500/30 bg-green-500/10">
                <div className="flex items-center gap-3 mb-2">
                  <ArrowDown className="w-6 h-6 text-green-400" />
                  <span className="font-bold text-lg">Support Zone</span>
                </div>
                <p className="text-3xl font-bold text-green-400">{data.summary?.support}</p>
                <p className="text-sm text-gray-400 mt-1">Max Put OI Strike</p>
                <p className="text-xs text-gray-500 mt-2">
                  Heavy put writing at this level suggests strong support. Market may find buying interest here.
                </p>
              </div>
            </div>

            {/* Expected Range */}
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-400" />
                Expected Trading Range (Based on OI)
              </h3>
              <div className="relative h-16">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full" />
                
                {/* Support marker */}
                <div 
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{ left: '10%' }}
                >
                  <div className="w-4 h-8 bg-green-500 rounded" />
                  <p className="text-xs text-center mt-1 text-green-400">{data.expected_range?.lower}</p>
                </div>
                
                {/* Spot marker */}
                <div 
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{ left: '50%', transform: 'translateX(-50%) translateY(-50%)' }}
                >
                  <div className="w-6 h-6 bg-yellow-400 rounded-full animate-pulse shadow-lg" />
                  <p className="text-xs text-center mt-1 text-yellow-400 font-bold">{data.spot_price}</p>
                </div>
                
                {/* Resistance marker */}
                <div 
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{ right: '10%' }}
                >
                  <div className="w-4 h-8 bg-red-500 rounded" />
                  <p className="text-xs text-center mt-1 text-red-400">{data.expected_range?.upper}</p>
                </div>
              </div>
            </div>

            {/* OI Buildup Signals */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold flex items-center gap-2">
                  <Target className="w-5 h-5 text-amber-400" />
                  OI Buildup Signals (Strike-wise)
                </h3>
              </div>
              <div className="divide-y divide-white/5">
                {data.buildup_analysis?.slice(0, 8).map((item, idx) => (
                  <div key={idx} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-lg">{item.strike}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.type === 'CALL WRITING' 
                          ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                          : 'bg-green-500/20 text-green-400 border border-green-500/50'
                      }`}>
                        {item.type}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${item.signal === 'RESISTANCE' ? 'text-red-400' : 'text-green-400'}`}>
                        {item.signal}
                      </p>
                      <p className="text-xs text-gray-400">
                        +{(item.change / 1000).toFixed(1)}K contracts
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* OI Distribution Chart */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-amber-400" />
                  Complete OI Distribution
                </h3>
              </div>
              <div className="p-4 overflow-x-auto">
                <div className="flex items-end gap-1 min-w-max h-52">
                  {data.strikes?.map((strike, idx) => {
                    const maxOI = Math.max(...data.strikes.map(s => Math.max(s.call_oi, s.put_oi)));
                    const callHeight = (strike.call_oi / maxOI) * 100;
                    const putHeight = (strike.put_oi / maxOI) * 100;
                    const isATM = strike.strike === data.atm_strike;
                    const isSupport = strike.strike === data.summary?.support;
                    const isResistance = strike.strike === data.summary?.resistance;
                    
                    return (
                      <div key={idx} className="flex flex-col items-center gap-1 w-10 group relative">
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-2 hidden group-hover:block z-10">
                          <div className="bg-gray-900 border border-white/20 rounded-lg p-2 text-xs whitespace-nowrap">
                            <p className="font-bold mb-1">{strike.strike}</p>
                            <p className="text-green-400">Call: {(strike.call_oi/1000).toFixed(0)}K</p>
                            <p className="text-red-400">Put: {(strike.put_oi/1000).toFixed(0)}K</p>
                            <p className="text-purple-400">PCR: {strike.pcr_strike}</p>
                          </div>
                        </div>
                        
                        <div className="flex gap-0.5 h-44 items-end">
                          <div 
                            className={`w-4 rounded-t transition-all cursor-pointer ${
                              isResistance ? 'bg-red-400' : 'bg-green-500 hover:bg-green-400'
                            }`}
                            style={{ height: `${callHeight}%` }}
                          />
                          <div 
                            className={`w-4 rounded-t transition-all cursor-pointer ${
                              isSupport ? 'bg-green-400' : 'bg-red-500 hover:bg-red-400'
                            }`}
                            style={{ height: `${putHeight}%` }}
                          />
                        </div>
                        <span className={`text-[10px] ${
                          isATM ? 'text-yellow-400 font-bold' : 
                          isSupport ? 'text-green-400 font-bold' :
                          isResistance ? 'text-red-400 font-bold' : 'text-gray-500'
                        }`}>
                          {strike.strike}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-green-500" />
                    <span className="text-sm text-gray-400">Call OI</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-red-500" />
                    <span className="text-sm text-gray-400">Put OI</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-yellow-400" />
                    <span className="text-sm text-gray-400">ATM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* OI Data Table - Virtualized */}
            <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-400" />
                  Detailed OI Data ({data.strikes?.length || 0} strikes)
                </h3>
              </div>
              {data.strikes && data.strikes.length > 0 ? (
                <VirtualTable
                  items={data.strikes}
                  columns={columns}
                  rowHeight={48}
                  containerHeight={400}
                  emptyMessage="No strike data available"
                />
              ) : (
                <div className="p-8 text-center text-gray-400">No strike data available</div>
              )}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
