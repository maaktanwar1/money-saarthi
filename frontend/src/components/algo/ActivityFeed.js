/**
 * Activity Feed - Real-time event log for trading bots
 * Shows bot events, trades, adjustments, and AI decisions
 */
import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Play, Square, ArrowUpRight, ArrowDownRight, RefreshCw,
  Brain, AlertCircle, Activity
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../ui';
import { formatINR } from '../../lib/utils';

const COLOR_MAP = {
  success: { dot: 'bg-emerald-500/20', icon: 'text-emerald-500' },
  error: { dot: 'bg-red-500/20', icon: 'text-red-500' },
  info: { dot: 'bg-blue-500/20', icon: 'text-blue-500' },
  secondary: { dot: 'bg-purple-500/20', icon: 'text-purple-500' },
  warning: { dot: 'bg-amber-500/20', icon: 'text-amber-500' },
};

const EVENT_TYPES = {
  bot_start: { icon: Play, color: 'success', label: 'Bot Started' },
  bot_stop: { icon: Square, color: 'error', label: 'Bot Stopped' },
  trade_buy: { icon: ArrowUpRight, color: 'success', label: 'Buy' },
  trade_sell: { icon: ArrowDownRight, color: 'error', label: 'Sell' },
  adjustment: { icon: RefreshCw, color: 'info', label: 'Adjustment' },
  ai_decision: { icon: Brain, color: 'secondary', label: 'AI Decision' },
  alert: { icon: AlertCircle, color: 'warning', label: 'Alert' },
};

const ActivityFeed = ({ events = [], className }) => {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom on new events
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events.length]);

  return (
    <Card className={className}>
      <CardHeader className="pb-1">
        <CardTitle>
          <div className="flex items-center gap-2 text-base">
            <Activity className="w-5 h-5 text-indigo-500" />
            Activity Feed
            <Badge variant="secondary" className="ml-auto">
              {events.length} events
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div ref={scrollRef} className="max-h-[350px] overflow-y-auto pr-1">
          {events.length === 0 ? (
            <div className="h-32 flex items-center justify-center text-[#a1a1aa]">
              <div className="text-center">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#a1a1aa]" />
                <p className="text-sm">No activity yet</p>
                <span className="mt-1 text-xs text-[#71717a] block">
                  Events will appear here when bots are running
                </span>
              </div>
            </div>
          ) : (
            <div className="relative pl-8">
              {/* Vertical timeline line */}
              <div className="absolute left-3 top-0 bottom-0 w-px bg-zinc-800" />

              {events.map((event, i) => {
                const config = EVENT_TYPES[event.type] || EVENT_TYPES.alert;
                const Icon = config.icon;
                const colors = COLOR_MAP[config.color] || COLOR_MAP.warning;

                return (
                  <motion.div
                    key={event.id || i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.5) }}
                    className="relative mb-3"
                  >
                    {/* Timeline dot */}
                    <div
                      className={`absolute -left-5 w-6 h-6 rounded-full flex items-center justify-center ${colors.dot}`}
                    >
                      <Icon className={`w-3 h-3 ${colors.icon}`} />
                    </div>

                    {/* Event content */}
                    <div className="bg-white/[0.04] rounded-lg p-3 transition-colors duration-200 hover:bg-white/[0.08]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[#fafafa]">{config.label}</p>
                        <span className="text-[0.625rem] text-[#a1a1aa] whitespace-nowrap">
                          {event.timestamp
                            ? new Date(event.timestamp).toLocaleTimeString('en-IN', {
                                hour: '2-digit', minute: '2-digit', second: '2-digit'
                              })
                            : ''
                          }
                        </span>
                      </div>
                      {event.message && (
                        <p className="mt-1 text-xs text-[#a1a1aa]">
                          {event.message}
                        </p>
                      )}
                      {event.pnl !== undefined && (
                        <span
                          className={`text-xs font-mono font-medium ${
                            event.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'
                          }`}
                        >
                          {event.pnl >= 0 ? '+' : ''}{formatINR(event.pnl)}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(ActivityFeed);
