import React from 'react';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import { ConnectionStatus } from '../hooks/useWebSocket';

/**
 * Connection status indicator component
 * Shows real-time WebSocket connection status
 */
export function ConnectionIndicator({ status, className = '' }) {
  const getStatusConfig = () => {
    switch (status) {
      case ConnectionStatus.CONNECTED:
        return {
          icon: Wifi,
          color: 'text-green-500',
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500/30',
          pulse: true,
          text: 'Live'
        };
      case ConnectionStatus.CONNECTING:
      case ConnectionStatus.RECONNECTING:
        return {
          icon: Loader2,
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/30',
          pulse: false,
          spin: true,
          text: status === ConnectionStatus.RECONNECTING ? 'Reconnecting...' : 'Connecting...'
        };
      case ConnectionStatus.ERROR:
        return {
          icon: WifiOff,
          color: 'text-red-500',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/30',
          pulse: false,
          text: 'Error'
        };
      default:
        return {
          icon: WifiOff,
          color: 'text-gray-500',
          bgColor: 'bg-gray-500/10',
          borderColor: 'border-gray-500/30',
          pulse: false,
          text: 'Offline'
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div 
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border ${config.bgColor} ${config.borderColor} ${className}`}
    >
      <span className="relative flex h-2 w-2">
        {config.pulse && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.color.replace('text-', 'bg-')} opacity-75`}></span>
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.color.replace('text-', 'bg-')}`}></span>
      </span>
      <Icon className={`h-3.5 w-3.5 ${config.color} ${config.spin ? 'animate-spin' : ''}`} />
      <span className={`text-xs font-medium ${config.color}`}>{config.text}</span>
    </div>
  );
}

/**
 * Live price display component with real-time updates
 */
export function LivePrice({ price, previousPrice, symbol, showChange = true }) {
  if (!price) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-20"></div>
      </div>
    );
  }

  const priceChange = price.change || 0;
  const priceChangePct = price.change_pct || 0;
  const isPositive = priceChange >= 0;
  const changeColor = isPositive ? 'text-green-500' : 'text-red-500';

  return (
    <div className="flex items-center gap-2">
      <span className="font-semibold text-lg dark:text-white">
        ₹{price.price?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
      {showChange && (
        <span className={`text-sm ${changeColor}`}>
          {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{priceChangePct.toFixed(2)}%)
        </span>
      )}
    </div>
  );
}

/**
 * Mini ticker showing real-time price
 */
export function MiniTicker({ price, symbol }) {
  if (!price) return null;

  const isPositive = (price.change || 0) >= 0;
  const bgColor = isPositive ? 'bg-green-500/10' : 'bg-red-500/10';
  const textColor = isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded ${bgColor}`}>
      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{symbol}</span>
      <span className={`text-xs font-semibold ${textColor}`}>
        ₹{price.price?.toFixed(2)}
      </span>
      <span className={`text-[10px] ${textColor}`}>
        {isPositive ? '↑' : '↓'}{Math.abs(price.change_pct || 0).toFixed(2)}%
      </span>
    </div>
  );
}

/**
 * Detailed price card with OHLC data
 */
export function PriceCard({ price, symbol }) {
  if (!price) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 animate-pulse">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-24 mb-2"></div>
        <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-32 mb-4"></div>
        <div className="grid grid-cols-2 gap-2">
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  const isPositive = (price.change || 0) >= 0;
  const changeColor = isPositive ? 'text-green-500' : 'text-red-500';
  const changeBg = isPositive ? 'bg-green-500/10' : 'bg-red-500/10';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{symbol}</h3>
          <p className="text-xs text-gray-500">NSE</p>
        </div>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
      </div>

      {/* Price */}
      <div className="mb-4">
        <span className="text-2xl font-bold text-gray-900 dark:text-white">
          ₹{price.price?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <span className={`ml-2 px-2 py-0.5 rounded text-sm font-medium ${changeColor} ${changeBg}`}>
          {isPositive ? '+' : ''}{price.change?.toFixed(2)} ({isPositive ? '+' : ''}{price.change_pct?.toFixed(2)}%)
        </span>
      </div>

      {/* OHLC Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Open</span>
          <span className="font-medium dark:text-white">₹{price.open?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Prev Close</span>
          <span className="font-medium dark:text-white">₹{price.prev_close?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">High</span>
          <span className="font-medium text-green-500">₹{price.high?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Low</span>
          <span className="font-medium text-red-500">₹{price.low?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between col-span-2">
          <span className="text-gray-500">Volume</span>
          <span className="font-medium dark:text-white">
            {price.volume?.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Bid/Ask */}
      {price.bid && price.ask && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between text-xs">
            <span className="text-green-500">Bid: ₹{price.bid?.toFixed(2)}</span>
            <span className="text-red-500">Ask: ₹{price.ask?.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-2 text-xs text-gray-400 text-right">
        Updated: {new Date(price.timestamp).toLocaleTimeString('en-IN')}
      </div>
    </div>
  );
}

export default ConnectionIndicator;
