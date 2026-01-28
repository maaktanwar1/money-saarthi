// frontend/src/components/scanners/SignalBadge.jsx
/**
 * Signal Badge Component
 * Reusable badge for displaying trading signals
 */

import React, { memo } from 'react';

const SignalBadge = memo(({ 
  signal, 
  size = 'md', 
  showIcon = true,
  className = '' 
}) => {
  const signalConfig = {
    BUY: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-800 dark:text-green-300',
      border: 'border-green-200 dark:border-green-700',
      icon: '↑',
    },
    STRONG_BUY: {
      bg: 'bg-green-200 dark:bg-green-800/40',
      text: 'text-green-900 dark:text-green-200',
      border: 'border-green-300 dark:border-green-600',
      icon: '⬆',
    },
    SHORT: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'text-red-800 dark:text-red-300',
      border: 'border-red-200 dark:border-red-700',
      icon: '↓',
    },
    STRONG_SHORT: {
      bg: 'bg-red-200 dark:bg-red-800/40',
      text: 'text-red-900 dark:text-red-200',
      border: 'border-red-300 dark:border-red-600',
      icon: '⬇',
    },
    BOUNCE: {
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      text: 'text-blue-800 dark:text-blue-300',
      border: 'border-blue-200 dark:border-blue-700',
      icon: '↩',
    },
    HOLD: {
      bg: 'bg-gray-100 dark:bg-gray-700',
      text: 'text-gray-800 dark:text-gray-300',
      border: 'border-gray-200 dark:border-gray-600',
      icon: '—',
    },
    WATCH: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      text: 'text-yellow-800 dark:text-yellow-300',
      border: 'border-yellow-200 dark:border-yellow-700',
      icon: '👁',
    },
    CAUTION: {
      bg: 'bg-orange-100 dark:bg-orange-900/30',
      text: 'text-orange-800 dark:text-orange-300',
      border: 'border-orange-200 dark:border-orange-700',
      icon: '⚠',
    },
    BULLISH: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-800 dark:text-green-300',
      border: 'border-green-200 dark:border-green-700',
      icon: '🐂',
    },
    BEARISH: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'text-red-800 dark:text-red-300',
      border: 'border-red-200 dark:border-red-700',
      icon: '🐻',
    },
    NEUTRAL: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      text: 'text-yellow-800 dark:text-yellow-300',
      border: 'border-yellow-200 dark:border-yellow-700',
      icon: '↔',
    },
    ACCUMULATION: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-800 dark:text-green-300',
      border: 'border-green-200 dark:border-green-700',
      icon: '📈',
    },
    DISTRIBUTION: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'text-red-800 dark:text-red-300',
      border: 'border-red-200 dark:border-red-700',
      icon: '📉',
    },
    BREAKOUT_ALERT: {
      bg: 'bg-purple-100 dark:bg-purple-900/30',
      text: 'text-purple-800 dark:text-purple-300',
      border: 'border-purple-200 dark:border-purple-700',
      icon: '🚀',
    },
    CLIMAX_MOVE: {
      bg: 'bg-orange-100 dark:bg-orange-900/30',
      text: 'text-orange-800 dark:text-orange-300',
      border: 'border-orange-200 dark:border-orange-700',
      icon: '⚡',
    },
  };

  const config = signalConfig[signal] || signalConfig.HOLD;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const displayText = signal?.replace(/_/g, ' ');

  return (
    <span
      className={`
        inline-flex items-center gap-1 
        rounded-full font-medium border
        ${config.bg} ${config.text} ${config.border}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {showIcon && <span>{config.icon}</span>}
      {displayText}
    </span>
  );
});

SignalBadge.displayName = 'SignalBadge';

export default SignalBadge;
