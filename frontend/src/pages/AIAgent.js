/**
 * AI Agent Page - Autonomous Self-Thinking Trading Agent
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Brain, Play, Square, Pause, Rocket,
  TrendingUp, Target, Gauge
} from 'lucide-react';
import { PageLayout } from '../components/PageLayout';
import { Button, Badge, Spinner } from '../components/ui';
import { formatINR } from '../lib/utils';
import { toast } from '../hooks/use-toast';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { fetchWithAuth } from '../config/api';

// Get current user ID from localStorage
const getUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem('ms_user') || '{}');
    return user.id || user.email || 'default';
  } catch { return 'default'; }
};

// Sub-components
import { STATE_CONFIG } from '../components/ai-agent/constants';
import StatCard from '../components/ai-agent/StatCard';
import ConfigPanel from '../components/ai-agent/ConfigPanel';
import LatestDecision from '../components/ai-agent/LatestDecision';
import PositionsPanel from '../components/ai-agent/PositionsPanel';
import DecisionHistory from '../components/ai-agent/DecisionHistory';
import MarketSnapshotCard from '../components/ai-agent/MarketSnapshotCard';
import EventFeed from '../components/ai-agent/EventFeed';
import ThoughtLogPanel from '../components/ai-agent/ThoughtLogPanel';
import EvolvedParamsCard from '../components/ai-agent/EvolvedParamsCard';
import IdleView from '../components/ai-agent/IdleView';

// Map color names to Tailwind classes for dynamic state styling
const COLOR_HEX = {
  green: '#22c55e', red: '#ef4444', blue: '#3b82f6',
  yellow: '#eab308', amber: '#f59e0b', emerald: '#10b981',
  purple: '#a855f7', cyan: '#06b6d4', pink: '#ec4899',
  slate: '#64748b', gray: '#6b7280',
};
const getHex = (name) => COLOR_HEX[name] || COLOR_HEX.gray;

const POLL_ACTIVE = 3000;   // 3s when agent is running
const POLL_IDLE = 30000;    // 30s when idle/stopped

const AIAgent = () => {
  const [agentStatus, setAgentStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showThoughts, setShowThoughts] = useState(false);
  const [eventFilter, setEventFilter] = useState('ALL');
  const pollRef = useRef(null);

  const [config, setConfig] = useState({
    underlying: 'NIFTY',
    risk_level: 'moderate',
    max_capital: 500000,
    use_mock: true,
    auto_enter: true,
    auto_exit: true,
    auto_adjust: true,
    think_interval: 60,
    min_confidence: 65,
    num_lots: 1,
    max_positions: 3,
    adapt_enabled: true,
  });

  // Determine current poll interval based on agent state
  const getInterval = useCallback(() => {
    const active = agentStatus?.active;
    return active ? POLL_ACTIVE : POLL_IDLE;
  }, [agentStatus?.active]);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetchWithAuth(`/ai-agent/status?user_id=${getUserId()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.success) setAgentStatus(data.data);
    } catch (err) {
      console.error('Status fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const startAgent = async () => {
    setStarting(true);
    try {
      const res = await fetchWithAuth(`/ai-agent/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: getUserId(), ...config }),
      });
      const data = await res.json();
      if (data.success) {
        setAgentStatus(data.data);
        setShowConfig(false);
        toast({ title: 'Agent Launched', description: 'Autonomous trading agent is now running.', variant: 'default' });
      } else {
        toast({ title: 'Start Failed', description: data.message || 'Could not start agent.', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Start error:', err);
      toast({ title: 'Start Error', description: err.message || 'Network error starting agent.', variant: 'destructive' });
    } finally {
      setStarting(false);
    }
  };

  const stopAgent = async () => {
    setStopping(true);
    try {
      const res = await fetchWithAuth(`/ai-agent/stop?user_id=${getUserId()}`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setAgentStatus(prev => ({ ...prev, ...data.data, state: 'stopped', active: false }));
        toast({ title: 'Agent Stopped', description: 'All positions closed. Final report available.', variant: 'default' });
      } else {
        toast({ title: 'Stop Failed', description: data.message || 'Could not stop agent.', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Stop error:', err);
      toast({ title: 'Stop Error', description: err.message || 'Network error stopping agent.', variant: 'destructive' });
    } finally {
      setStopping(false);
    }
  };

  const pauseAgent = async () => {
    try {
      const res = await fetchWithAuth(`/ai-agent/pause?user_id=${getUserId()}`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        fetchStatus();
        toast({ title: 'Agent Paused', description: 'Monitoring continues, no new trades.', variant: 'default' });
      } else {
        toast({ title: 'Pause Failed', description: data.message || 'Could not pause.', variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Pause Error', description: err.message || 'Network error.', variant: 'destructive' });
    }
  };

  const resumeAgent = async () => {
    try {
      const res = await fetchWithAuth(`/ai-agent/resume?user_id=${getUserId()}`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        fetchStatus();
        toast({ title: 'Agent Resumed', description: 'Trading operations resumed.', variant: 'default' });
      } else {
        toast({ title: 'Resume Failed', description: data.message || 'Could not resume.', variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Resume Error', description: err.message || 'Network error.', variant: 'destructive' });
    }
  };

  // Smart polling: fast when active, slow when idle
  useEffect(() => {
    fetchStatus();

    const interval = getInterval();
    pollRef.current = setInterval(() => {
      if (!document.hidden) fetchStatus();
    }, interval);

    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [fetchStatus, getInterval]);

  const isActive = agentStatus?.active || false;
  const state = agentStatus?.state || 'idle';
  const stateConf = STATE_CONFIG[state] || STATE_CONFIG.idle;
  const stateColor = getHex(stateConf.color);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <Brain className="w-12 h-12 text-purple-400 mx-auto mb-4" />
            <p className="text-secondary">Initializing AI Agent...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/ai-agent')} path="/ai-agent" />

      <div className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center border"
                style={{
                  background: 'linear-gradient(to bottom right, rgba(168,85,247,0.2), rgba(236,72,153,0.2))',
                  borderColor: 'rgba(168,85,247,0.3)',
                }}
              >
                <Brain className="w-6 h-6 text-purple-300" />
              </div>
              {isActive && (
                <div
                  className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#09090b] animate-pulse"
                />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-primary">AI Trading Agent</h2>
                <span
                  className="inline-block text-[10px] font-bold text-white px-2 py-0.5 rounded-full"
                  style={{ background: 'linear-gradient(to right, #a855f7, #ec4899)' }}
                >
                  AUTONOMOUS
                </span>
              </div>
              <p className="text-xs text-secondary">
                Self-thinking · Self-adjusting · Multi-strategy
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* State indicator */}
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border"
              style={{
                backgroundColor: `${stateColor}15`,
                color: stateColor,
                borderColor: `${stateColor}33`,
              }}
            >
              {stateConf.pulse && (
                <span className="relative flex w-2 h-2">
                  <span
                    className="absolute w-full h-full rounded-full opacity-75 animate-ping"
                    style={{ backgroundColor: stateColor }}
                  />
                  <span
                    className="relative w-full h-full rounded-full"
                    style={{ backgroundColor: stateColor }}
                  />
                </span>
              )}
              <stateConf.icon className="w-4 h-4" />
              {stateConf.label}
            </div>

            {/* Action buttons */}
            {!isActive ? (
              <button
                onClick={() => setShowConfig(true)}
                disabled={starting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium text-sm transition-all disabled:opacity-50 cursor-pointer"
                style={{
                  background: starting
                    ? 'linear-gradient(to right, #7e22ce, #be185d)'
                    : 'linear-gradient(to right, #9333ea, #db2777)',
                }}
              >
                {starting ? <Spinner className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
                {starting ? 'Starting...' : 'Launch Agent'}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                {state === 'paused' ? (
                  <Button onClick={resumeAgent} size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white border-0">
                    <Play className="w-4 h-4 mr-1" /> Resume
                  </Button>
                ) : (
                  <Button onClick={pauseAgent} size="sm" className="bg-amber-500 hover:bg-amber-600 text-white border-0">
                    <Pause className="w-4 h-4 mr-1" /> Pause
                  </Button>
                )}
                <Button
                  onClick={stopAgent}
                  disabled={stopping}
                  size="sm"
                  className="bg-red-500 hover:bg-red-600 text-white border-0"
                >
                  {stopping ? <Spinner className="w-4 h-4 mr-1" /> : <Square className="w-4 h-4 mr-1" />} Stop
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showConfig && <ConfigPanel key="config-panel" config={config} setConfig={setConfig} onStart={startAgent} onClose={() => setShowConfig(false)} starting={starting} />}
      </AnimatePresence>

      {isActive || agentStatus?.cycle_count > 0 ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard title="Daily P&L" value={formatINR(agentStatus?.performance?.daily_pnl || 0)} icon={TrendingUp} color={(agentStatus?.performance?.daily_pnl || 0) >= 0 ? 'emerald' : 'red'} subtitle={`${agentStatus?.performance?.total_trades || 0} trades today`} />
            <StatCard title="Win Rate" value={`${agentStatus?.performance?.win_rate || 0}%`} icon={Target} color="blue" subtitle={`${agentStatus?.performance?.winning_trades || 0}W / ${agentStatus?.performance?.losing_trades || 0}L`} />
            <StatCard title="Confidence" value={`${agentStatus?.evolved_params?.confidence_threshold?.toFixed(0) || 65}%`} icon={Brain} color="purple" subtitle={`Cycle #${agentStatus?.cycle_count || 0}`} />
            <StatCard title="Positions" value={agentStatus?.active_positions?.length || 0} icon={Gauge} color="amber" subtitle={`Max: ${agentStatus?.config?.max_positions || 3}`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
            <div className="flex flex-col gap-4">
              <LatestDecision decision={agentStatus?.last_decision} snapshot={agentStatus?.market_snapshot} />
              <PositionsPanel positions={agentStatus?.active_positions || []} />
              <DecisionHistory decisions={agentStatus?.recent_decisions || []} onShowThoughts={() => setShowThoughts(!showThoughts)} />
            </div>
            <div className="flex flex-col gap-4">
              <MarketSnapshotCard snapshot={agentStatus?.market_snapshot} />
              <EventFeed events={agentStatus?.event_feed || []} filter={eventFilter} setFilter={setEventFilter} />
            </div>
          </div>

          <AnimatePresence>{showThoughts && <ThoughtLogPanel key="thought-log" agentStatus={agentStatus} />}</AnimatePresence>
          <EvolvedParamsCard params={agentStatus?.evolved_params} performance={agentStatus?.performance} />
        </div>
      ) : (
        <IdleView onLaunch={() => setShowConfig(true)} />
      )}
    </PageLayout>
  );
};

export default AIAgent;
