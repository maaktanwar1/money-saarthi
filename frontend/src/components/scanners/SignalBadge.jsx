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
      bg: 'bg-green-500/20',
      text: 'text-green-400',
      border: 'border-green-500/30',
      icon: '↑',
    },
    STRONG_BUY: {
      bg: 'bg-green-500/30',
      text: 'text-green-300',
      border: 'border-green-500/40',
      icon: '⬆',
    },
    SHORT: {
      bg: 'bg-red-500/20',
      text: 'text-red-400',
      border: 'border-red-500/30',
      icon: '↓',
    },
    STRONG_SHORT: {
      bg: 'bg-red-500/30',
      text: 'text-red-300',
      border: 'border-red-500/40',
      icon: '⬇',
    },
    BOUNCE: {
      bg: 'bg-blue-500/20',
      text: 'text-blue-400',
      border: 'border-blue-500/30',
      icon: '↩',
    },
    HOLD: {
      bg: 'bg-white/10',
      text: 'text-gray-300',
      border: 'border-white/20',
      icon: '—',
    },
    WATCH: {
      bg: 'bg-yellow-500/20',
      text: 'text-yellow-400',
      border: 'border-yellow-500/30',
      icon: '👁',
    },
    CAUTION: {
      bg: 'bg-orange-500/20',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
      icon: '⚠',
    },
    BULLISH: {
      bg: 'bg-green-500/20',
      text: 'text-green-400',
      border: 'border-green-500/30',
      icon: '🐂',
    },
    BEARISH: {
      bg: 'bg-red-500/20',
      text: 'text-red-400',
      border: 'border-red-500/30',
      icon: '🐻',
    },
    NEUTRAL: {
      bg: 'bg-yellow-500/20',
      text: 'text-yellow-400',
      border: 'border-yellow-500/30',
      icon: '↔',
    },
    ACCUMULATION: {
      bg: 'bg-green-500/20',
      text: 'text-green-400',
      border: 'border-green-500/30',
      icon: '📈',
    },
    DISTRIBUTION: {
      bg: 'bg-red-500/20',
      text: 'text-red-400',
      border: 'border-red-500/30',
      icon: '📉',
    },
    BREAKOUT_ALERT: {
      bg: 'bg-purple-500/20',
      text: 'text-purple-400',
      border: 'border-purple-500/30',
      icon: '🚀',
    },
    CLIMAX_MOVE: {
      bg: 'bg-orange-500/20',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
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
