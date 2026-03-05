/**
 * Algo Trading Page - AI-Powered Trading Bots
 * Clean, modern design with live trading functionality
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Play, Square, Settings, TrendingUp, TrendingDown,
  Activity, Target, Shield, Zap, BarChart3, Brain,
  AlertCircle, CheckCircle2, Clock,
  RefreshCw, ChevronRight, ChevronDown,
  Wallet, Link, Unlink, ArrowUpRight,
  ArrowDownRight, Sparkles, Crown, Info, Coins
} from 'lucide-react';
import { PageLayout, PageHeader } from '../components/PageLayout';
import {
  Card, CardHeader, CardTitle, CardContent,
  Button, Badge, Input, Spinner
} from '../components/ui';
import { formatINR, fetchAPI } from '../lib/utils';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { API_BASE_URL, fetchWithAuth } from '../config/api';
import { toast } from '../hooks/use-toast';
import { useConfirm } from '../hooks/useConfirm';
import { getTokenBalance, checkCanUseTokens } from '../services/tokenService';
import PnLChart from '../components/algo/PnLChart';
import RiskAnalytics from '../components/algo/RiskAnalytics';
import StrategyShowcase from '../components/algo/StrategyShowcase';
import ActivityFeed from '../components/algo/ActivityFeed';

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS & CONFIGURATIONS
// ═══════════════════════════════════════════════════════════════════════════════

const POLL_INTERVAL = 5000; // 5 seconds

const BOT_CONFIGS = {
  vwap: {
    id: 'vwap',
    name: 'VWAP Momentum Bot',
    description: 'Auto-trades stocks showing strong momentum signals above/below VWAP',
    icon: TrendingUp,
    gradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    color: 'blue',
    features: ['Momentum Detection', 'Auto Position Sizing', 'Trailing Stop Loss'],
    riskLevel: 'Medium',
    winRate: '68%*',
    avgReturn: '+2.1%*',
    disclaimer: '*Based on backtested data. Past performance \u2260 future results.',
    tokenAction: 'bot_start',
    tokenCost: 15,
  },
  strangle: {
    id: 'strangle',
    name: 'QuantStrangle AI Bot',
    description: 'Claude-powered delta-neutral strangle with 15\u03B4 entry & 30\u03B4 adjustments',
    icon: Brain,
    gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    color: 'purple',
    features: ['Claude 4.5 AI', '15-Delta Entry', 'Auto Adjustments at 30\u03B4'],
    riskLevel: 'Medium-High',
    winRate: '72%*',
    avgReturn: '+1.8%*',
    disclaimer: '*Based on backtested data. Past performance \u2260 future results.',
    isPremium: true,
    tokenAction: 'bot_start_ai_hedging',
    tokenCost: 60,
  },
  delta: {
    id: 'delta',
    name: 'Delta Neutral Bot',
    description: 'Iron Condor, Butterfly & Strangle strategies with auto-adjustments \u2014 choose your risk profile',
    icon: Shield,
    gradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
    color: 'emerald',
    features: ['4 Strategy Modes', 'Defined Risk Options', 'Daily & Weekly', 'Auto Adjustments', 'Trailing Profit'],
    riskLevel: 'Low-Medium',
    winRate: '78%*',
    avgReturn: '+2-4%*',
    disclaimer: '*Based on backtested data. Past performance \u2260 future results.',
    tokenAction: 'bot_start_hedging',
    tokenCost: 40,
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

const AlgoTrading = () => {
  const navigate = useNavigate();
  const [ConfirmEl, confirm] = useConfirm();

  // ─────────────────────────────────────────────────────────────────────────────
  // STATE
  // ─────────────────────────────────────────────────────────────────────────────

  // Broker Connection
  const [brokerConnected, setBrokerConnected] = useState(false);
  const [brokerToken, setBrokerToken] = useState('');
  const [clientId, setClientId] = useState('');
  const [isSandbox, setIsSandbox] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [connectingBroker, setConnectingBroker] = useState(false);
  const [brokerInfo, setBrokerInfo] = useState(null);
  const [selectedBroker, setSelectedBroker] = useState('dhan');

  // Bot States
  const [vwapBot, setVwapBot] = useState({ running: false, loading: false, status: null });
  const [strangleBot, setStrangleBot] = useState({ running: false, loading: false, status: null });
  const [deltaBot, setDeltaBot] = useState({ running: false, loading: false, status: null });

  // Bot Configurations
  const [vwapConfig, setVwapConfig] = useState({
    capital: 100000, riskPerTrade: 1, maxPositions: 3,
    targetPercent: 2, stopLossPercent: 1, trailingStopPercent: 0.5
  });

  const [strangleConfig, setStrangleConfig] = useState({
    underlying: 'NIFTY', numLots: 1, entryDelta: 15,
    adjustmentDelta: 30, rollTargetDelta: 15, profitTargetPct: 50,
    maxLossMultiplier: 2, useAI: true, aiConfidenceThreshold: 70,
    maxAdjustmentsPerDay: 3, entryTime: '09:30', exitTime: '15:15'
  });

  const [deltaConfig, setDeltaConfig] = useState({
    underlying: 'NIFTY', lotSize: 65, maxDeltaDrift: 0.1, hedgeThreshold: 0.05,
    strategyMode: 'iron_condor', timeframe: 'weekly', entryDelta: 16,
    wingWidth: 200, profitTargetPct: 50, trailingProfit: true,
    ivEntryMin: 25, maxAdjustmentsPerDay: 3,
  });

  // UI State
  const [expandedBot, setExpandedBot] = useState(null);
  const [tradeHistory, setTradeHistory] = useState([]);
  const [totalPnL, setTotalPnL] = useState(0);
  const [todayPnL, setTodayPnL] = useState(0);
  const [activePositions, setActivePositions] = useState(0);

  // Token State
  const [tokenBalance, setTokenBalance] = useState(0);
  const [isAdminUser, setIsAdminUser] = useState(false);

  // P&L Chart State
  const [pnlHistory, setPnlHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ms_pnl_history') || '[]'); } catch { return []; }
  });

  // Activity Feed State
  const [activityEvents, setActivityEvents] = useState([]);

  // ─────────────────────────────────────────────────────────────────────────────
  // CHECK BROKER CONNECTION ON MOUNT
  // ─────────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    const savedToken = sessionStorage.getItem('ms_broker_token') || localStorage.getItem('ms_broker_token');
    const savedBroker = localStorage.getItem('ms_connected_broker');
    const savedClientId = localStorage.getItem('ms_client_id');
    const savedSandbox = localStorage.getItem('ms_is_sandbox') === 'true';

    if (localStorage.getItem('ms_broker_token')) {
      sessionStorage.setItem('ms_broker_token', localStorage.getItem('ms_broker_token'));
      localStorage.removeItem('ms_broker_token');
    }

    if (savedToken && savedBroker) {
      setBrokerToken(savedToken);
      setClientId(savedClientId || '');
      setIsSandbox(savedSandbox);
      setBrokerConnected(true);
      setBrokerInfo({ broker: savedBroker, sandbox: savedSandbox });
      setSelectedBroker(savedBroker);
    }

    const loadBalance = async () => {
      try {
        const res = await getTokenBalance();
        setTokenBalance(res.balance || 0);
        setIsAdminUser(res.is_admin || res.unlimited || false);
      } catch (e) { /* ignore */ }
    };
    loadBalance();
  }, []);

  const checkBotTokens = async (cost = 15) => {
    if (isAdminUser) return true;
    try {
      const res = await getTokenBalance();
      const balance = res.balance || 0;
      setTokenBalance(balance);
      if (balance < cost) {
        toast({ title: 'Insufficient Tokens', description: `You need ${cost} tokens to start this bot. Current balance: ${balance}. Go to Profile \u2192 AI Tokens to recharge.`, variant: 'destructive' });
        return false;
      }
      return true;
    } catch (e) {
      toast({ title: 'Token Check Failed', description: 'Could not verify token balance. Please check your connection and try again.', variant: 'destructive' });
      return false;
    }
  };

  const deductBotTokens = async (action = 'bot_start') => {
    if (isAdminUser) return;
    try {
      const userId = JSON.parse(localStorage.getItem('ms_user') || '{}').email || 'anonymous';
      const res = await fetchAPI('/ai/tokens/use', {
        method: 'POST',
        headers: { 'X-User-Id': userId },
        body: JSON.stringify({ action })
      });
      if (res.success) setTokenBalance(res.remaining_balance);
    } catch (e) {
      console.error('Token deduction failed:', e);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // BROKER CONNECTION
  // ─────────────────────────────────────────────────────────────────────────────

  const connectBroker = async () => {
    if (!brokerToken.trim()) {
      toast({ title: 'Error', description: `Please enter your ${selectedBroker === 'upstox' ? 'Upstox' : 'Dhan'} access token`, variant: 'destructive' });
      return;
    }
    if (selectedBroker === 'dhan' && isSandbox && !clientId.trim()) {
      toast({ title: 'Error', description: 'Please enter your Sandbox Client ID', variant: 'destructive' });
      return;
    }

    setConnectingBroker(true);
    const requestBody = {
      access_token: brokerToken,
      client_id: (selectedBroker === 'dhan' && isSandbox) ? clientId : undefined,
      sandbox: selectedBroker === 'dhan' ? isSandbox : false
    };

    const validatePath = selectedBroker === 'upstox' ? '/upstox/validate-token' : '/dhan/validate-token';

    try {
      const response = await fetchWithAuth(validatePath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });
      const data = await response.json();

      if (data.valid) {
        sessionStorage.setItem('ms_broker_token', brokerToken);
        localStorage.setItem('ms_connected_broker', selectedBroker);
        localStorage.setItem('ms_client_id', clientId || data.client_id || '');
        localStorage.setItem('ms_is_sandbox', (selectedBroker === 'dhan' && isSandbox) ? 'true' : 'false');
        setBrokerConnected(true);
        setBrokerInfo({ broker: selectedBroker, sandbox: selectedBroker === 'dhan' && isSandbox, ...data });
        setShowTokenInput(false);
        const brokerName = selectedBroker === 'upstox' ? 'Upstox' : 'Dhan';
        toast({ title: 'Connected', description: (selectedBroker === 'dhan' && isSandbox) ? 'Sandbox mode connected!' : `${brokerName} connected successfully!` });
        fetchBotStatuses();
      } else {
        toast({ title: 'Invalid Token', description: data.error || 'Token validation failed', variant: 'destructive' });
      }
    } catch (error) {
      console.error('Connection error:', error);
      toast({ title: 'Connection Failed', description: error.message, variant: 'destructive' });
    }
    setConnectingBroker(false);
  };

  const disconnectBroker = () => {
    sessionStorage.removeItem('ms_broker_token');
    localStorage.removeItem('ms_connected_broker');
    localStorage.removeItem('ms_client_id');
    localStorage.removeItem('ms_is_sandbox');
    setBrokerConnected(false);
    setBrokerToken('');
    setClientId('');
    setIsSandbox(false);
    setBrokerInfo(null);
    setSelectedBroker('dhan');
    setVwapBot({ running: false, loading: false, status: null });
    setStrangleBot({ running: false, loading: false, status: null });
    setDeltaBot({ running: false, loading: false, status: null });
    toast({ title: 'Disconnected', description: 'Broker disconnected' });
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // FETCH BOT STATUSES
  // ─────────────────────────────────────────────────────────────────────────────

  const fetchBotStatuses = useCallback(async () => {
    if (!brokerConnected) return;
    let vwapData = {}, strangleData = {}, deltaData = {};
    try {
      const [vwapRes, strangleRes, deltaRes] = await Promise.allSettled([
        fetchWithAuth('/trade-algo/vwap-bot/status'),
        fetchWithAuth('/trade-algo/ai-delta-strangle/status'),
        fetchWithAuth('/trade-algo/delta-neutral/status'),
      ]);
      if (vwapRes.status === 'fulfilled' && vwapRes.value.ok) {
        vwapData = await vwapRes.value.json();
        setVwapBot(prev => ({ ...prev, running: vwapData.status === 'running', status: vwapData }));
      }
      if (strangleRes.status === 'fulfilled' && strangleRes.value.ok) {
        strangleData = await strangleRes.value.json();
        setStrangleBot(prev => ({ ...prev, running: strangleData.bot_status === 'running' || strangleData.status === 'active', status: strangleData }));
      }
      if (deltaRes.status === 'fulfilled' && deltaRes.value.ok) {
        deltaData = await deltaRes.value.json();
        setDeltaBot(prev => ({ ...prev, running: deltaData.is_running || deltaData.running || deltaData.status === 'active', status: deltaData }));
      }

      const allPositions = (vwapData.positions?.length || 0) + (strangleData.positions?.length || 0) + (deltaData.positions?.length || 0);
      setActivePositions(allPositions);

      const allTrades = [...(vwapData.trades || []), ...(strangleData.trade_history || []), ...(deltaData.trades || [])].sort((a, b) => new Date(b.timestamp || b.time) - new Date(a.timestamp || a.time));
      setTradeHistory(allTrades.slice(0, 20));

      const total = (vwapData.total_pnl || 0) + (strangleData.total_pnl || 0) + (deltaData.total_pnl || 0);
      setTotalPnL(total);
      const today = (vwapData.today_pnl || 0) + (strangleData.today_pnl || 0) + (deltaData.today_pnl || 0);
      setTodayPnL(today);

      const now = new Date();
      const timeLabel = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const newPoint = { time: timeLabel, pnl: total, vwap: vwapData.total_pnl || 0, strangle: strangleData.total_pnl || 0, delta: deltaData.total_pnl || 0 };
      setPnlHistory(prev => {
        const updated = [...prev, newPoint].slice(-100);
        if (updated.length % 6 === 0) { try { localStorage.setItem('ms_pnl_history', JSON.stringify(updated)); } catch {} }
        return updated;
      });
    } catch (error) {
      console.error('Failed to fetch bot statuses:', error);
    }
  }, [brokerConnected]);

  useEffect(() => {
    if (brokerConnected) {
      fetchBotStatuses();
      const interval = setInterval(() => { if (!document.hidden) fetchBotStatuses(); }, POLL_INTERVAL);
      return () => clearInterval(interval);
    }
  }, [brokerConnected, fetchBotStatuses]);

  const addActivityEvent = useCallback((type, message, pnl) => {
    setActivityEvents(prev => [...prev, { id: Date.now(), type, message, pnl, timestamp: new Date().toISOString() }].slice(-50));
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // BOT CONTROLS
  // ─────────────────────────────────────────────────────────────────────────────

  const getBrokerContext = () => {
    const isSandboxMode = localStorage.getItem('ms_is_sandbox') === 'true';
    const connectedBroker = localStorage.getItem('ms_connected_broker') || 'dhan';
    const brokerName = connectedBroker === 'upstox' ? 'Upstox' : 'Dhan';
    const token = sessionStorage.getItem('ms_broker_token');
    const clientIdVal = localStorage.getItem('ms_client_id') || 'default';
    return { isSandboxMode, connectedBroker, brokerName, token, clientIdVal };
  };

  const startVwapBot = async () => {
    const { isSandboxMode, connectedBroker, brokerName, token, clientIdVal } = getBrokerContext();
    const confirmed = await confirm({
      title: `${isSandboxMode ? 'SANDBOX' : 'LIVE'} Trading Confirmation`,
      message: `You are about to start VWAP Momentum Bot${isSandboxMode ? ' in SANDBOX mode' : ' with REAL MONEY'}!\n\nCapital: \u20B9${vwapConfig.capital.toLocaleString()} | Risk: ${vwapConfig.riskPerTrade}%\nMax Positions: ${vwapConfig.maxPositions} | Target: ${vwapConfig.targetPercent}% | SL: ${vwapConfig.stopLossPercent}%\n\n${isSandboxMode ? 'This will simulate trades (no real orders).' : `This will place REAL orders on your ${brokerName} account.`}`,
      confirmText: 'Start Bot',
      variant: isSandboxMode ? 'default' : 'destructive',
    });
    if (!confirmed) return;
    const hasTokens = await checkBotTokens(BOT_CONFIGS.vwap.tokenCost);
    if (!hasTokens) return;

    setVwapBot(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetchWithAuth('/trade-algo/vwap-bot/start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ broker_token: token, broker: connectedBroker, user_id: clientIdVal, mock_mode: isSandboxMode, scenario: 'random', config: { capital: vwapConfig.capital, risk_per_trade: vwapConfig.riskPerTrade, max_positions: vwapConfig.maxPositions, target_percent: vwapConfig.targetPercent, stop_loss_percent: vwapConfig.stopLossPercent, trailing_stop_percent: vwapConfig.trailingStopPercent } })
      });
      const data = await response.json();
      if (data.status === 'success' || data.status === 'running') {
        setVwapBot(prev => ({ ...prev, running: true }));
        await deductBotTokens(BOT_CONFIGS.vwap.tokenAction);
        toast({ title: 'Bot Started', description: `VWAP Momentum Bot is now active${isSandboxMode ? ' [SANDBOX]' : ''}` });
        addActivityEvent('bot_start', `VWAP Momentum Bot started${isSandboxMode ? ' (Sandbox)' : ''}`);
      } else {
        toast({ title: 'Error', description: data.detail || data.message || 'Failed to start bot', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
    setVwapBot(prev => ({ ...prev, loading: false }));
  };

  const stopVwapBot = async () => {
    setVwapBot(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetchWithAuth('/trade-algo/vwap-bot/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
      const data = await response.json();
      if (data.status === 'success' || data.status === 'stopped') {
        setVwapBot(prev => ({ ...prev, running: false }));
        toast({ title: 'Bot Stopped', description: 'VWAP Momentum Bot stopped' });
        addActivityEvent('bot_stop', 'VWAP Momentum Bot stopped');
      }
    } catch (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setVwapBot(prev => ({ ...prev, loading: false }));
  };

  const startStrangleBot = async () => {
    const { isSandboxMode, connectedBroker, brokerName, token } = getBrokerContext();
    const confirmed = await confirm({
      title: `${isSandboxMode ? 'SANDBOX' : 'LIVE'} Trading Confirmation`,
      message: `You are about to start QuantStrangle AI Bot${isSandboxMode ? ' in SANDBOX mode' : ' with REAL MONEY'}!\n\nStrategy: Delta-Neutral Short Strangle\nUnderlying: ${strangleConfig.underlying} | Lots: ${strangleConfig.numLots} | Entry Delta: ${strangleConfig.entryDelta}\nAdjustment Trigger: ${strangleConfig.adjustmentDelta} delta | Profit Target: ${strangleConfig.profitTargetPct}%\nClaude AI: ${strangleConfig.useAI ? 'ENABLED' : 'DISABLED'} | Token Cost: 60 tokens\n\n${isSandboxMode ? 'This will simulate trades (no real orders).' : `This will place REAL options orders on your ${brokerName} account.`}`,
      confirmText: 'Start Bot', variant: isSandboxMode ? 'default' : 'destructive',
    });
    if (!confirmed) return;
    const hasTokens = await checkBotTokens(BOT_CONFIGS.strangle.tokenCost);
    if (!hasTokens) return;

    setStrangleBot(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetchWithAuth('/trade-algo/ai-delta-strangle/start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: token, broker: connectedBroker, underlying: strangleConfig.underlying, num_lots: strangleConfig.numLots, entry_delta: strangleConfig.entryDelta, adjustment_trigger_delta: strangleConfig.adjustmentDelta, roll_target_delta: strangleConfig.rollTargetDelta, profit_target_pct: strangleConfig.profitTargetPct, max_loss_multiplier: strangleConfig.maxLossMultiplier, use_ai_decisions: strangleConfig.useAI, ai_confidence_threshold: strangleConfig.aiConfidenceThreshold, max_adjustments_per_day: strangleConfig.maxAdjustmentsPerDay })
      });
      const data = await response.json();
      if (data.status === 'success') {
        setStrangleBot(prev => ({ ...prev, running: true, status: data }));
        await deductBotTokens(BOT_CONFIGS.strangle.tokenAction);
        toast({ title: 'QuantStrangle AI Started', description: data.message || 'Bot is now monitoring positions' });
        addActivityEvent('bot_start', 'QuantStrangle AI Bot started');
      } else { toast({ title: 'Error', description: data.message || data.detail || 'Failed to start bot', variant: 'destructive' }); }
    } catch (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setStrangleBot(prev => ({ ...prev, loading: false }));
  };

  const stopStrangleBot = async () => {
    setStrangleBot(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetchWithAuth('/trade-algo/ai-delta-strangle/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: 'default', close_positions: true }) });
      const data = await response.json();
      if (data.status === 'success') {
        setStrangleBot(prev => ({ ...prev, running: false, status: null }));
        toast({ title: 'Bot Stopped', description: 'QuantStrangle AI stopped' });
        addActivityEvent('bot_stop', 'QuantStrangle AI Bot stopped');
      }
    } catch (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setStrangleBot(prev => ({ ...prev, loading: false }));
  };

  const scanStrangleBot = async () => {
    try {
      const response = await fetchWithAuth('/trade-algo/ai-delta-strangle/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      if (!response.ok) { toast({ title: 'Scan Failed', description: `Server returned ${response.status}`, variant: 'destructive' }); return; }
      const data = await response.json();
      setStrangleBot(prev => ({ ...prev, status: data }));
      if (data.action_taken) { toast({ title: 'Action Taken', description: `${data.action_taken.reason}: ${data.action_taken.trigger || ''}` }); }
      return data;
    } catch (error) { console.error('Scan error:', error); toast({ title: 'Scan Error', description: error.message, variant: 'destructive' }); }
  };

  const STRATEGY_LABELS = { iron_condor: 'Iron Condor (Defined Risk)', iron_butterfly: 'Iron Butterfly (High Premium)', short_strangle: 'Short Strangle (Aggressive)', straddle_hedge: 'Straddle + Hedge (Max Theta)' };
  const TIMEFRAME_LABELS = { intraday: '0DTE Intraday', weekly: 'Weekly Expiry', smart: 'Smart (Auto-select)' };

  const startDeltaBot = async () => {
    const { isSandboxMode, connectedBroker, brokerName, token } = getBrokerContext();
    const strategyLabel = STRATEGY_LABELS[deltaConfig.strategyMode] || deltaConfig.strategyMode;
    const timeframeLabel = TIMEFRAME_LABELS[deltaConfig.timeframe] || deltaConfig.timeframe;
    const isDefinedRisk = ['iron_condor', 'iron_butterfly'].includes(deltaConfig.strategyMode);
    const confirmed = await confirm({
      title: `${isSandboxMode ? 'SANDBOX' : 'LIVE'} Trading Confirmation`,
      message: `You are about to start Delta Neutral Bot${isSandboxMode ? ' in SANDBOX mode' : ' with REAL MONEY'}!\n\nStrategy: ${strategyLabel} | Timeframe: ${timeframeLabel}\nUnderlying: ${deltaConfig.underlying} | Entry Delta: ${deltaConfig.entryDelta}\u03B4\n${isDefinedRisk ? `Wing Protection: ${deltaConfig.wingWidth} pts (capped loss)\n` : 'Unlimited risk \u2014 no wing protection\n'}Profit Target: ${deltaConfig.profitTargetPct}%${deltaConfig.trailingProfit ? ' (trailing)' : ''} | Token Cost: 40 tokens\n\n${isSandboxMode ? 'This will simulate trades (no real orders).' : `This will place REAL options orders on your ${brokerName} account.`}`,
      confirmText: 'Start Bot', variant: isSandboxMode ? 'default' : 'destructive',
    });
    if (!confirmed) return;
    const hasTokens = await checkBotTokens(BOT_CONFIGS.delta.tokenCost);
    if (!hasTokens) return;

    setDeltaBot(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetchWithAuth('/trade-algo/delta-neutral/start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: token, broker: connectedBroker, underlying: deltaConfig.underlying, lot_size: deltaConfig.lotSize, max_delta_drift: deltaConfig.maxDeltaDrift, auto_adjust: true, adjustment_interval: 60, stop_loss_percent: 2.0, target_profit_percent: 1.0, mock_mode: isSandboxMode, strategy_mode: deltaConfig.strategyMode, timeframe: deltaConfig.timeframe, entry_delta: deltaConfig.entryDelta, wing_width: deltaConfig.wingWidth, profit_target_pct: deltaConfig.profitTargetPct, trailing_profit: deltaConfig.trailingProfit, iv_entry_min: deltaConfig.ivEntryMin, max_adjustments_per_day: deltaConfig.maxAdjustmentsPerDay })
      });
      const data = await response.json();
      if (data.success || data.status === 'success') {
        setDeltaBot(prev => ({ ...prev, running: true }));
        await deductBotTokens(BOT_CONFIGS.delta.tokenAction);
        toast({ title: 'Bot Started', description: data.message || `${strategyLabel} bot is now active` });
        addActivityEvent('bot_start', `Delta Neutral (${strategyLabel}) Bot started`);
      } else { toast({ title: 'Error', description: data.error || data.message || data.detail || 'Failed to start bot', variant: 'destructive' }); }
    } catch (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setDeltaBot(prev => ({ ...prev, loading: false }));
  };

  const stopDeltaBot = async () => {
    setDeltaBot(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetchWithAuth('/trade-algo/delta-neutral/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: 'default' }) });
      const data = await response.json();
      if (data.success || data.status === 'success') {
        setDeltaBot(prev => ({ ...prev, running: false }));
        toast({ title: 'Bot Stopped', description: 'Delta Neutral Bot stopped' });
        addActivityEvent('bot_stop', 'Delta Neutral Bot stopped');
      }
    } catch (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setDeltaBot(prev => ({ ...prev, loading: false }));
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER - BROKER CONNECTION CARD
  // ─────────────────────────────────────────────────────────────────────────────

  const renderBrokerConnection = () => (
    <Card className="border-2 border-indigo-500/20" style={{ background: 'linear-gradient(to bottom right, rgba(99,102,241,0.05), transparent)' }}>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${brokerConnected ? 'bg-green-500/20' : 'bg-amber-500/20'}`}>
              {brokerConnected
                ? <Link className="w-7 h-7 text-green-500" />
                : <Unlink className="w-7 h-7 text-amber-500" />
              }
            </div>
            <div>
              <h6 className="text-lg font-semibold text-zinc-100">
                {brokerConnected ? 'Broker Connected' : 'Connect Broker'}
              </h6>
              <p className="text-sm text-zinc-400">
                {brokerConnected
                  ? `Connected to ${brokerInfo?.broker === 'upstox' ? 'Upstox' : 'Dhan'}${brokerInfo?.sandbox ? ' (Sandbox)' : ''} \u2022 ${brokerInfo?.sandbox ? 'Test' : 'Live'} trading enabled`
                  : 'Connect your broker account to start live trading'
                }
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {brokerConnected ? (
              <>
                {brokerInfo?.available_balance !== undefined && (
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30 font-mono">
                    {'\u20B9'}{Number(brokerInfo.available_balance).toLocaleString('en-IN')}
                  </Badge>
                )}
                <Badge variant="outline" className={brokerInfo?.sandbox ? 'bg-amber-500/10 text-amber-500 border-amber-500/30' : 'bg-green-500/10 text-green-500 border-green-500/30'}>
                  <CheckCircle2 className="w-3 h-3 mr-1" /> {brokerInfo?.sandbox ? 'Sandbox' : 'Live'}
                </Badge>
                <Button variant="outline" size="sm" onClick={disconnectBroker}>
                  <Unlink className="w-4 h-4 mr-2" /> Disconnect
                </Button>
              </>
            ) : (
              <Button onClick={() => setShowTokenInput(!showTokenInput)}>
                <Link className="w-4 h-4 mr-2" /> Connect Broker
              </Button>
            )}
          </div>
        </div>

        {/* Token Input */}
        <AnimatePresence>
          {showTokenInput && !brokerConnected && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
              <div className="mt-4 pt-4 border-t border-white/[0.06]">
                {/* Broker Selector */}
                <div className="flex items-center gap-3 mb-4">
                  <p className="text-sm font-medium text-zinc-100">Select Broker:</p>
                  <div className="flex gap-2">
                    <Button variant={selectedBroker === 'dhan' ? 'default' : 'outline'} size="sm" onClick={() => setSelectedBroker('dhan')}
                      className={selectedBroker === 'dhan' ? 'bg-blue-600 hover:bg-blue-700' : ''}>Dhan</Button>
                    <Button variant={selectedBroker === 'upstox' ? 'default' : 'outline'} size="sm" onClick={() => setSelectedBroker('upstox')}
                      className={selectedBroker === 'upstox' ? 'bg-purple-600 hover:bg-purple-700' : ''}>Upstox</Button>
                  </div>
                </div>

                {/* Sandbox Toggle (Dhan only) */}
                {selectedBroker === 'dhan' && (
                  <div className="flex items-center gap-3 mb-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSandbox}
                        onChange={(e) => setIsSandbox(e.target.checked)}
                        className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-amber-500 focus:ring-amber-500/20"
                      />
                      <span className="text-sm font-medium text-zinc-100">Sandbox Mode</span>
                    </label>
                    {isSandbox && (
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/30">Test Environment</Badge>
                    )}
                  </div>
                )}

                {/* Client ID (for Dhan sandbox) */}
                {selectedBroker === 'dhan' && isSandbox && (
                  <div className="mb-3">
                    <Input type="text" placeholder="Sandbox Client ID (e.g., 2601288179)" value={clientId} onChange={(e) => setClientId(e.target.value)} />
                  </div>
                )}

                {/* Access Token */}
                <div className="flex gap-3">
                  <Input
                    type="password"
                    placeholder={selectedBroker === 'upstox' ? "Paste your Upstox access token..." : (isSandbox ? "Paste your Sandbox access token..." : "Paste your Dhan access token...")}
                    value={brokerToken}
                    onChange={(e) => setBrokerToken(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={connectBroker} disabled={connectingBroker}>
                    {connectingBroker ? <Spinner size="sm" /> : 'Connect'}
                  </Button>
                </div>
                <span className="text-xs text-zinc-400 mt-2 block">
                  {selectedBroker === 'upstox' ? (
                    <>Get your access token from{' '}<a href="https://login.upstox.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-500 underline">Upstox Developer Console</a></>
                  ) : (
                    <>Get your {isSandbox ? 'sandbox' : 'access'} token from{' '}<a href="https://dhanhq.co/login" target="_blank" rel="noopener noreferrer" className="text-indigo-500 underline">Dhan Developer Console</a>{isSandbox && ' \u2192 Sandbox section'}</>
                  )}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER - STATS CARDS
  // ─────────────────────────────────────────────────────────────────────────────

  const renderStats = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Active Bots */}
      <Card className="border-blue-500/20" style={{ background: 'linear-gradient(to bottom right, rgba(59,130,246,0.1), transparent)' }}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Bot className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <span className="text-xs text-zinc-400">Active Bots</span>
              <p className="text-2xl font-bold leading-tight text-zinc-100 font-mono">{[vwapBot.running, strangleBot.running, deltaBot.running].filter(Boolean).length}/3</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Open Positions */}
      <Card className="border-purple-500/20" style={{ background: 'linear-gradient(to bottom right, rgba(139,92,246,0.1), transparent)' }}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <span className="text-xs text-zinc-400">Open Positions</span>
              <p className="text-2xl font-bold leading-tight text-zinc-100 font-mono">{activePositions}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's P&L */}
      <Card className={`border-${todayPnL >= 0 ? 'green' : 'red'}-500/20`} style={{ background: `linear-gradient(to bottom right, ${todayPnL >= 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)'}, transparent)` }}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${todayPnL >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
              {todayPnL >= 0 ? <ArrowUpRight className="w-5 h-5 text-green-500" /> : <ArrowDownRight className="w-5 h-5 text-red-500" />}
            </div>
            <div>
              <span className="text-xs text-zinc-400">Today's P&L</span>
              <p className={`text-2xl font-bold leading-tight font-mono ${todayPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {todayPnL >= 0 ? '+' : ''}{formatINR(todayPnL)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total P&L */}
      <Card className={`border-${totalPnL >= 0 ? 'green' : 'red'}-500/20`} style={{ background: `linear-gradient(to bottom right, ${totalPnL >= 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)'}, transparent)` }}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${totalPnL >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
              <Wallet className={`w-5 h-5 ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`} />
            </div>
            <div>
              <span className="text-xs text-zinc-400">Total P&L</span>
              <p className={`text-2xl font-bold leading-tight font-mono ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {totalPnL >= 0 ? '+' : ''}{formatINR(totalPnL)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER - BOT CARD
  // ─────────────────────────────────────────────────────────────────────────────

  const renderBotCard = (config, botState, startBot, stopBot, renderConfig) => {
    const { id, name, description, icon: Icon, gradient, features, riskLevel, winRate, avgReturn, tokenCost, disclaimer } = config;
    const isExpanded = expandedBot === id;
    const isRunning = botState.running;
    const isLoading = botState.loading;

    return (
      <Card
        key={id}
        className={`relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 ${isRunning ? 'ring-2 ring-green-500/50 shadow-lg shadow-green-500/10' : ''} ${!brokerConnected ? 'opacity-60' : ''}`}
      >
        {/* Gradient Header */}
        <div className="h-2" style={{ background: gradient }} />

        <CardContent className="p-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: gradient }}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="flex items-center flex-wrap gap-2">
                  <h6 className="text-lg font-semibold text-zinc-100">{name}</h6>
                  <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/30">
                    <Coins className="w-3 h-3 mr-1" />{tokenCost} tokens
                  </Badge>
                  {isRunning && (
                    <Badge className="bg-green-500/20 text-green-500 border-green-500/30 animate-pulse">
                      <Activity className="w-3 h-3 mr-1" /> Running
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-zinc-400 mt-1">{description}</p>
              </div>
            </div>

            <Button
              variant={isRunning ? "destructive" : "default"}
              size="sm"
              onClick={isRunning ? stopBot : startBot}
              disabled={isLoading || !brokerConnected}
              className="min-w-[100px]"
            >
              {isLoading ? <Spinner size="sm" /> : isRunning ? (<><Square className="w-4 h-4 mr-2" /> Stop</>) : (<><Play className="w-4 h-4 mr-2" /> Start</>)}
            </Button>
          </div>

          {/* Stats Row */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 mb-2">
            <div className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-zinc-400">Win Rate:</span>
              <span className="text-sm font-medium text-zinc-100">{winRate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm text-zinc-400">Avg Return:</span>
              <span className="text-sm font-medium text-green-500">{avgReturn}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-amber-500" />
              <span className="text-sm text-zinc-400">Risk:</span>
              <span className="text-sm font-medium text-zinc-100">{riskLevel}</span>
            </div>
          </div>
          {disclaimer && <p className="text-[10px] text-zinc-400 mb-4">{disclaimer}</p>}

          {/* Features */}
          <div className="flex flex-wrap gap-2 mb-4">
            {features.map((feature, i) => (
              <Badge key={i} variant="secondary">
                <Sparkles className="w-3 h-3 mr-1" />{feature}
              </Badge>
            ))}
          </div>

          {/* Expand/Collapse Config */}
          <button
            onClick={() => setExpandedBot(isExpanded ? null : id)}
            className="flex items-center gap-2 text-sm text-zinc-400 bg-transparent border-none cursor-pointer p-0 transition-colors hover:text-zinc-100"
          >
            <Settings className="w-4 h-4" />
            Configure Settings
            <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>

          {/* Config Panel */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <div className="mt-4 pt-4 border-t border-white/[0.06]">
                  {renderConfig()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Running Status */}
          {isRunning && botState.status && (
            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <p className="text-sm text-green-500">Bot is actively monitoring the market</p>
              </div>
              {botState.status.positions?.length > 0 && (
                <p className="text-sm text-zinc-400 mt-2">{botState.status.positions.length} active position(s)</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER - BOT CONFIGS
  // ─────────────────────────────────────────────────────────────────────────────

  const clampVwap = (key, min, max) => {
    setVwapConfig(prev => {
      const v = Number(prev[key]);
      if (isNaN(v) || v < min) return { ...prev, [key]: min };
      if (v > max) return { ...prev, [key]: max };
      return prev;
    });
  };

  const renderVwapConfig = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      <div>
        <span className="text-xs text-zinc-400">Capital ({'\u20B9'})</span>
        <Input type="number" min={10000} max={50000000} value={vwapConfig.capital} onChange={(e) => setVwapConfig(prev => ({ ...prev, capital: Number(e.target.value) }))} onBlur={() => clampVwap('capital', 10000, 50000000)} className="mt-1" />
      </div>
      <div>
        <span className="text-xs text-zinc-400">Risk per Trade (%)</span>
        <Input type="number" min={0.1} max={5} step={0.1} value={vwapConfig.riskPerTrade} onChange={(e) => setVwapConfig(prev => ({ ...prev, riskPerTrade: Number(e.target.value) }))} onBlur={() => clampVwap('riskPerTrade', 0.1, 5)} className="mt-1" />
      </div>
      <div>
        <span className="text-xs text-zinc-400">Max Positions</span>
        <Input type="number" min={1} max={10} value={vwapConfig.maxPositions} onChange={(e) => setVwapConfig(prev => ({ ...prev, maxPositions: Number(e.target.value) }))} onBlur={() => clampVwap('maxPositions', 1, 10)} className="mt-1" />
      </div>
      <div>
        <span className="text-xs text-zinc-400">Target (%)</span>
        <Input type="number" min={0.5} max={10} step={0.5} value={vwapConfig.targetPercent} onChange={(e) => setVwapConfig(prev => ({ ...prev, targetPercent: Number(e.target.value) }))} onBlur={() => clampVwap('targetPercent', 0.5, 10)} className="mt-1" />
      </div>
      <div>
        <span className="text-xs text-zinc-400">Stop Loss (%)</span>
        <Input type="number" min={0.5} max={5} step={0.5} value={vwapConfig.stopLossPercent} onChange={(e) => setVwapConfig(prev => ({ ...prev, stopLossPercent: Number(e.target.value) }))} onBlur={() => clampVwap('stopLossPercent', 0.5, 5)} className="mt-1" />
      </div>
      <div>
        <span className="text-xs text-zinc-400">Trailing SL (%)</span>
        <Input type="number" min={0.1} max={3} step={0.1} value={vwapConfig.trailingStopPercent} onChange={(e) => setVwapConfig(prev => ({ ...prev, trailingStopPercent: Number(e.target.value) }))} onBlur={() => clampVwap('trailingStopPercent', 0.1, 3)} className="mt-1" />
      </div>
    </div>
  );

  const renderStrangleConfig = () => (
    <div className="flex flex-col gap-4">
      {/* Row 1: Core Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <span className="text-xs text-zinc-400">Underlying</span>
          <select value={strangleConfig.underlying} onChange={(e) => setStrangleConfig(prev => ({ ...prev, underlying: e.target.value }))} className="mt-1 w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
            <option value="NIFTY">NIFTY</option>
            <option value="BANKNIFTY">BANK NIFTY</option>
            <option value="FINNIFTY">FIN NIFTY</option>
          </select>
        </div>
        <div>
          <span className="text-xs text-zinc-400">Number of Lots</span>
          <Input type="number" min="1" max="20" value={strangleConfig.numLots} onChange={(e) => setStrangleConfig(prev => ({ ...prev, numLots: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-zinc-400">Entry Delta</span>
            <span className="text-xs text-purple-500">{'\u03B4'}</span>
          </div>
          <Input type="number" min="10" max="25" value={strangleConfig.entryDelta} onChange={(e) => setStrangleConfig(prev => ({ ...prev, entryDelta: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-zinc-400">Adjustment Delta</span>
            <span className="text-xs text-red-500">{'\u03B4'}</span>
          </div>
          <Input type="number" min="25" max="50" value={strangleConfig.adjustmentDelta} onChange={(e) => setStrangleConfig(prev => ({ ...prev, adjustmentDelta: Number(e.target.value) }))} className="mt-1" />
        </div>
      </div>

      {/* Row 2: P&L Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <span className="text-xs text-zinc-400">Profit Target %</span>
          <Input type="number" min="20" max="80" value={strangleConfig.profitTargetPct} onChange={(e) => setStrangleConfig(prev => ({ ...prev, profitTargetPct: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <span className="text-xs text-zinc-400">Max Loss (x Credit)</span>
          <Input type="number" min="1" max="5" step="0.5" value={strangleConfig.maxLossMultiplier} onChange={(e) => setStrangleConfig(prev => ({ ...prev, maxLossMultiplier: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <span className="text-xs text-zinc-400">Entry Time</span>
          <Input type="time" value={strangleConfig.entryTime} onChange={(e) => setStrangleConfig(prev => ({ ...prev, entryTime: e.target.value }))} className="mt-1" />
        </div>
        <div>
          <span className="text-xs text-zinc-400">Exit Time</span>
          <Input type="time" value={strangleConfig.exitTime} onChange={(e) => setStrangleConfig(prev => ({ ...prev, exitTime: e.target.value }))} className="mt-1" />
        </div>
      </div>

      {/* Row 3: AI Settings */}
      <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-4 h-4 text-purple-400" />
          <span className="text-sm font-medium text-purple-400">Claude AI Settings</span>
          <Badge variant="outline" className="ml-auto border-purple-500/50 text-purple-400">
            <Sparkles className="w-3 h-3 mr-1" /> Premium
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" id="useAI" checked={strangleConfig.useAI} onChange={(e) => setStrangleConfig(prev => ({ ...prev, useAI: e.target.checked }))} className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-purple-500 focus:ring-purple-500/20" />
            <span className="text-xs text-zinc-400">Enable AI Decisions</span>
          </label>
          <div>
            <span className="text-xs text-zinc-400">AI Confidence %</span>
            <Input type="number" min="50" max="100" value={strangleConfig.aiConfidenceThreshold} onChange={(e) => setStrangleConfig(prev => ({ ...prev, aiConfidenceThreshold: Number(e.target.value) }))} className="mt-1" disabled={!strangleConfig.useAI} />
          </div>
          <div>
            <span className="text-xs text-zinc-400">Max Adjustments/Day</span>
            <Input type="number" min="0" max="10" value={strangleConfig.maxAdjustmentsPerDay} onChange={(e) => setStrangleConfig(prev => ({ ...prev, maxAdjustmentsPerDay: Number(e.target.value) }))} className="mt-1" />
          </div>
        </div>
      </div>

      {/* Status Display */}
      {strangleBot.status && strangleBot.running && (
        <div className="p-3 rounded-lg bg-zinc-800/50 border border-white/[0.06]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-zinc-100">Position Status</span>
            <Button size="sm" variant="outline" onClick={scanStrangleBot}>
              <RefreshCw className="w-3 h-3 mr-1" /> Scan Now
            </Button>
          </div>
          {strangleBot.status.position && strangleBot.status.position.status !== 'none' && (
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-xs text-zinc-400">Call:</span><span className="text-xs ml-2 text-zinc-100">{strangleBot.status.position.call_leg?.strike} @ {'\u03B4'}{strangleBot.status.position.call_leg?.delta?.toFixed(2)}</span></div>
              <div><span className="text-xs text-zinc-400">Put:</span><span className="text-xs ml-2 text-zinc-100">{strangleBot.status.position.put_leg?.strike} @ {'\u03B4'}{strangleBot.status.position.put_leg?.delta?.toFixed(2)}</span></div>
              <div><span className="text-xs text-zinc-400">P&L:</span><span className={`text-xs font-medium ml-2 ${strangleBot.status.position.total_pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>{'\u20B9'}{strangleBot.status.position.total_pnl?.toFixed(2)}</span></div>
              <div><span className="text-xs text-zinc-400">Net Delta:</span><span className="text-xs ml-2 text-zinc-100">{strangleBot.status.position.net_delta?.toFixed(4)}</span></div>
            </div>
          )}
          {strangleBot.status.ai_summary && (
            <div className="mt-2 pt-2 border-t border-white/[0.06]">
              <span className="text-xs"><span className="text-purple-400">AI: </span>{strangleBot.status.ai_summary.action}<span className="text-zinc-400 ml-2">({strangleBot.status.ai_summary.confidence}% confidence)</span></span>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderDeltaConfig = () => (
    <div className="flex flex-col gap-4">
      {/* Strategy Mode & Timeframe */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className="text-xs text-zinc-400 font-medium">Strategy Mode</span>
          <select value={deltaConfig.strategyMode} onChange={(e) => setDeltaConfig(prev => ({ ...prev, strategyMode: e.target.value }))} className="mt-1 w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
            <option value="iron_condor">Iron Condor (Defined Risk)</option>
            <option value="iron_butterfly">Iron Butterfly (High Premium)</option>
            <option value="short_strangle">Short Strangle (Aggressive)</option>
            <option value="straddle_hedge">Straddle + Hedge (Max Theta)</option>
          </select>
        </div>
        <div>
          <span className="text-xs text-zinc-400 font-medium">Timeframe</span>
          <select value={deltaConfig.timeframe} onChange={(e) => setDeltaConfig(prev => ({ ...prev, timeframe: e.target.value }))} className="mt-1 w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
            <option value="weekly">Weekly Expiry</option>
            <option value="intraday">0DTE Intraday</option>
            <option value="smart">Smart (Auto-select)</option>
          </select>
        </div>
      </div>

      {/* Strategy description */}
      <div className="p-3 bg-zinc-800/50 rounded-lg">
        {deltaConfig.strategyMode === 'iron_condor' && <span className="text-xs text-zinc-400">Sells OTM options + buys protective wings. <span className="text-green-500 font-medium">Max loss is capped.</span> Ideal for hands-off weekly income. Target 2-4% on margin.</span>}
        {deltaConfig.strategyMode === 'iron_butterfly' && <span className="text-xs text-zinc-400">Sells ATM straddle + buys OTM wings. <span className="text-green-500 font-medium">Higher premium, defined risk.</span> Best for range-bound/low-vol days. Target 3-6% weekly.</span>}
        {deltaConfig.strategyMode === 'short_strangle' && <span className="text-xs text-zinc-400">Sells naked OTM options. <span className="text-red-500 font-medium">Unlimited risk -- no wings.</span> Highest premium but needs active monitoring. For experienced traders.</span>}
        {deltaConfig.strategyMode === 'straddle_hedge' && <span className="text-xs text-zinc-400">Sells ATM straddle + dynamic hedging. <span className="text-blue-500 font-medium">Pure theta capture with gamma scalping.</span> Most automated, bot handles everything.</span>}
      </div>

      {/* Core Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <span className="text-xs text-zinc-400">Underlying</span>
          <select value={deltaConfig.underlying} onChange={(e) => setDeltaConfig(prev => ({ ...prev, underlying: e.target.value }))} className="mt-1 w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
            <option value="NIFTY">NIFTY</option>
            <option value="BANKNIFTY">BANK NIFTY</option>
            <option value="FINNIFTY">FIN NIFTY</option>
          </select>
        </div>
        <div>
          <span className="text-xs text-zinc-400">Entry Delta ({'\u03B4'})</span>
          <Input type="number" min={5} max={50} step={1} value={deltaConfig.entryDelta} onChange={(e) => setDeltaConfig(prev => ({ ...prev, entryDelta: Number(e.target.value) }))} className="mt-1" />
        </div>
        {['iron_condor', 'iron_butterfly', 'straddle_hedge'].includes(deltaConfig.strategyMode) && (
          <div>
            <span className="text-xs text-zinc-400">Wing Width (pts)</span>
            <Input type="number" min={50} max={500} step={50} value={deltaConfig.wingWidth} onChange={(e) => setDeltaConfig(prev => ({ ...prev, wingWidth: Number(e.target.value) }))} className="mt-1" />
          </div>
        )}
      </div>

      {/* Profit & Risk Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <span className="text-xs text-zinc-400">Profit Target (%)</span>
          <Input type="number" min={10} max={90} step={5} value={deltaConfig.profitTargetPct} onChange={(e) => setDeltaConfig(prev => ({ ...prev, profitTargetPct: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <span className="text-xs text-zinc-400">IV Entry Min (%ile)</span>
          <Input type="number" min={0} max={80} step={5} value={deltaConfig.ivEntryMin} onChange={(e) => setDeltaConfig(prev => ({ ...prev, ivEntryMin: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <span className="text-xs text-zinc-400">Max Adj/Day</span>
          <Input type="number" min={1} max={10} step={1} value={deltaConfig.maxAdjustmentsPerDay} onChange={(e) => setDeltaConfig(prev => ({ ...prev, maxAdjustmentsPerDay: Number(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <span className="text-xs text-zinc-400">Lot Size</span>
          <Input type="number" value={deltaConfig.lotSize} onChange={(e) => setDeltaConfig(prev => ({ ...prev, lotSize: Number(e.target.value) }))} className="mt-1" />
        </div>
      </div>

      {/* Toggle switches */}
      <div className="flex gap-6">
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={deltaConfig.trailingProfit} onChange={(e) => setDeltaConfig(prev => ({ ...prev, trailingProfit: e.target.checked }))} className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-indigo-500 focus:ring-indigo-500/20" />
          <span className="text-sm text-zinc-100">Trailing Profit</span>
        </label>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER - TRADE HISTORY
  // ─────────────────────────────────────────────────────────────────────────────

  const renderTradeHistory = () => (
    <Card>
      <CardHeader>
        <CardTitle>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            <span>Recent Trades</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {tradeHistory.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 mx-auto mb-3 opacity-50 text-zinc-400" />
            <p className="text-zinc-400">No trades yet. Start a bot to begin trading!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tradeHistory.slice(0, 10).map((trade, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${(trade.type === 'BUY' || trade.action === 'buy') ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    {(trade.type === 'BUY' || trade.action === 'buy')
                      ? <ArrowUpRight className="w-4 h-4 text-green-500" />
                      : <ArrowDownRight className="w-4 h-4 text-red-500" />
                    }
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-100">{trade.symbol || trade.stock}</p>
                    <span className="text-xs text-zinc-400">{trade.quantity || trade.qty} @ {'\u20B9'}{trade.price?.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium font-mono ${(trade.pnl || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(trade.pnl || 0) >= 0 ? '+' : ''}{'\u20B9'}{(trade.pnl || 0).toFixed(2)}
                  </p>
                  <span className="text-xs text-zinc-400">{new Date(trade.timestamp || trade.time).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // MAIN RENDER
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <PageLayout>
      {ConfirmEl}
      <SEO {...getSeoConfig('/algo')} path="/algo" />
      <PageHeader
        title="Algo Trading"
        description="AI-powered trading bots that execute trades automatically"
        icon={Bot}
        badge={
          <Badge variant="outline" className="bg-indigo-500/10 text-indigo-500 border-indigo-500/30">
            <Zap className="w-3 h-3 mr-1" /> Live Trading
          </Badge>
        }
      />

      <div className="flex flex-col gap-6">
        {/* Token Balance Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-purple-500/20" style={{ background: 'linear-gradient(to right, rgba(139,92,246,0.1), rgba(99,102,241,0.1))' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Coins className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <span className="text-xs text-zinc-400">AI Token Balance</span>
              <p className="text-xl font-bold leading-tight text-zinc-100">
                {isAdminUser ? '\u221E' : tokenBalance}
                <span className="text-sm text-zinc-400 ml-1">tokens</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs text-zinc-400">Cost per bot start</span>
              <p className="text-sm font-semibold text-purple-500">15 - 60 tokens</p>
            </div>
            {!isAdminUser && tokenBalance < 15 && (
              <Button size="sm" onClick={() => navigate('/profile')} className="bg-purple-600 hover:bg-purple-700">
                <Coins className="w-4 h-4 mr-2" />Recharge
              </Button>
            )}
            {isAdminUser && (
              <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30">
                <Crown className="w-3 h-3 mr-1" />Admin Free
              </Badge>
            )}
          </div>
        </div>

        {/* Broker Connection */}
        {renderBrokerConnection()}

        {/* Stats Dashboard */}
        {brokerConnected && renderStats()}

        {/* P&L Performance Chart */}
        {brokerConnected && <PnLChart data={pnlHistory} />}

        {/* Risk Analytics Panel */}
        {brokerConnected && (
          <RiskAnalytics
            botStates={{ vwap: vwapBot, strangle: strangleBot, delta: deltaBot }}
            tradeHistory={tradeHistory}
          />
        )}

        {/* Strategy Comparison */}
        {!vwapBot.running && !strangleBot.running && !deltaBot.running && (
          <StrategyShowcase onSelectStrategy={(id) => {
            const botMap = { iron_condor: 'delta', iron_butterfly: 'delta', short_strangle: 'delta', vwap_momentum: 'vwap' };
            const botId = botMap[id];
            if (botId) setExpandedBot(botId);
          }} />
        )}

        {/* Not Connected Warning */}
        {!brokerConnected && (
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <AlertCircle className="w-10 h-10 text-amber-500 flex-shrink-0" />
                <div>
                  <p className="text-base font-semibold text-zinc-100">Broker Not Connected</p>
                  <p className="text-sm text-zinc-400">Connect your Dhan or Upstox broker account above to enable live trading with AI bots.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Trading Bots */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-zinc-100" />
            <h6 className="text-lg font-semibold text-zinc-100">AI Trading Bots</h6>
            <Badge variant="secondary" className="ml-2">
              <Coins className="w-3 h-3 mr-1" />15-60 tokens/start
            </Badge>
          </div>

          {renderBotCard(BOT_CONFIGS.vwap, vwapBot, startVwapBot, stopVwapBot, renderVwapConfig)}
          {renderBotCard(BOT_CONFIGS.strangle, strangleBot, startStrangleBot, stopStrangleBot, renderStrangleConfig)}
          {renderBotCard(BOT_CONFIGS.delta, deltaBot, startDeltaBot, stopDeltaBot, renderDeltaConfig)}
        </div>

        {/* Trade History */}
        {brokerConnected && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderTradeHistory()}
            <ActivityFeed events={activityEvents} />
          </div>
        )}

        {/* Risk Disclaimer */}
        <Card className="bg-white/[0.03]">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 mt-0.5 flex-shrink-0 text-zinc-400" />
              <div>
                <p className="text-sm font-medium text-zinc-100">Risk Disclaimer</p>
                <p className="text-sm text-zinc-400 mt-1">
                  Trading involves significant risk. These AI bots make automated trades based on
                  algorithms and market conditions. Past performance does not guarantee future results.
                  Only trade with capital you can afford to lose.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default AlgoTrading;
