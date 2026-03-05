// AI Agent — Live Event Feed with filter tabs
import { useState } from 'react';
import {
  Power, Rocket, Square, Eye, Brain, Zap, Sparkles,
  RotateCw, Shield, AlertCircle, Settings, Clock, XCircle,
  Pause, Play, Terminal, MessageSquare
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui';

const EVENT_TYPES = ['ALL', 'THINK', 'ACT', 'REFLECT', 'ADAPT', 'SAFETY', 'ERROR'];

const EVENT_ICONS = {
  SYSTEM: Power,
  START: Rocket,
  STOP: Square,
  OBSERVE: Eye,
  THINK: Brain,
  ACT: Zap,
  REFLECT: Sparkles,
  ADAPT: RotateCw,
  SAFETY: Shield,
  ERROR: AlertCircle,
  WARN: AlertCircle,
  CONFIG: Settings,
  IDLE: Clock,
  EXIT: XCircle,
  PAUSE: Pause,
  RESUME: Play,
};

const getEventIconColor = (type) => {
  switch (type) {
    case 'ERROR': return '#f87171';
    case 'SAFETY': return '#fbbf24';
    case 'ACT': return '#34d399';
    case 'THINK': return '#c084fc';
    case 'ADAPT': return '#22d3ee';
    default: return '#64748b';
  }
};

const EventFeed = ({ events, filter, setFilter }) => {
  const filtered = filter === 'ALL' ? events : events.filter(e => e.type === filter);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          Live Feed
          <span className="text-[10px] text-zinc-600 font-normal ml-auto">
            {filtered.length} events
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {/* Filter tabs */}
        <div className="flex gap-1 mb-3 flex-wrap">
          {EVENT_TYPES.map(t => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`text-[10px] px-2 py-1 rounded-md cursor-pointer transition-all duration-200 font-inherit ${
                filter === t
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-zinc-500 bg-transparent border-none hover:text-zinc-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Events list */}
        <div className="flex flex-col gap-1 max-h-[400px] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <span className="text-xs text-zinc-600 py-4 text-center block">
              No events yet
            </span>
          ) : (
            filtered.slice(0, 50).map((evt, i) => {
              const EvtIcon = EVENT_ICONS[evt.type] || MessageSquare;
              const iconColor = getEventIconColor(evt.type);
              return (
                <div
                  key={i}
                  className="flex items-start gap-2 py-1.5 border-b border-slate-700/20 last:border-b-0"
                >
                  <EvtIcon style={{ width: 14, height: 14, marginTop: 2, flexShrink: 0, color: iconColor }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-zinc-600 font-mono">
                        {evt.time ? new Date(evt.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''}
                      </span>
                      <span className="text-[11px] font-medium text-zinc-400 overflow-hidden text-ellipsis whitespace-nowrap">
                        {evt.title}
                      </span>
                    </div>
                    {evt.detail && (
                      <p className="text-[10px] text-zinc-600 mt-0.5 overflow-hidden line-clamp-2">
                        {evt.detail}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default EventFeed;
