// AI Agent — Config Panel (modal)
import { motion } from 'framer-motion';
import {
  Brain, Snowflake, Gauge, Flame, Rocket
} from 'lucide-react';
import { Button, Spinner } from '../ui';
import { toast } from '../../hooks/use-toast';

const COLOR_HEX = {
  blue: '#3b82f6',
  amber: '#f59e0b',
  red: '#ef4444',
  emerald: '#10b981',
};

const ConfigPanel = ({ config, setConfig, onStart, onClose, starting }) => {
  const update = (k, v) => setConfig(prev => ({ ...prev, [k]: v }));

  // Clamp a numeric field within [min, max]
  const clamp = (key, min, max) => {
    const v = Number(config[key]);
    if (isNaN(v) || v < min) update(key, min);
    else if (v > max) update(key, max);
  };

  // Validate all inputs before launch
  const handleLaunch = () => {
    const c = config;
    if (!c.max_capital || c.max_capital < 10000) {
      toast({ title: 'Invalid Capital', description: 'Max capital must be at least \u20B910,000', variant: 'destructive' });
      return;
    }
    if (c.max_capital > 50000000) {
      toast({ title: 'Invalid Capital', description: 'Max capital cannot exceed \u20B95,00,00,000', variant: 'destructive' });
      return;
    }
    if (!c.num_lots || c.num_lots < 1 || c.num_lots > 50) {
      toast({ title: 'Invalid Lots', description: 'Lots per trade must be between 1 and 50', variant: 'destructive' });
      return;
    }
    if (c.think_interval < 15 || c.think_interval > 600) {
      toast({ title: 'Invalid Interval', description: 'Think interval must be between 15 and 600 seconds', variant: 'destructive' });
      return;
    }
    onStart();
  };

  const inputClasses = "w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-zinc-100 outline-none focus:border-purple-500 font-mono";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="bg-[#18181b] border border-white/[0.08] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-100">
              Configure AI Agent
            </h3>
            <span className="text-xs text-zinc-400">
              Set parameters before launch
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Underlying */}
          <div>
            <span className="text-xs text-zinc-400 mb-1 block">
              Underlying
            </span>
            <div className="flex gap-2">
              {['NIFTY', 'BANKNIFTY', 'FINNIFTY'].map(sym => (
                <button
                  key={sym}
                  onClick={() => update('underlying', sym)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200 ${
                    config.underlying === sym
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                      : 'bg-white/[0.04] text-zinc-400 border border-white/[0.08] hover:border-zinc-600'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {/* Risk Level */}
          <div>
            <span className="text-xs text-zinc-400 mb-1 block">
              Risk Level
            </span>
            <div className="flex gap-2">
              {[
                { value: 'conservative', icon: Snowflake, label: 'Conservative', color: 'blue' },
                { value: 'moderate', icon: Gauge, label: 'Moderate', color: 'amber' },
                { value: 'aggressive', icon: Flame, label: 'Aggressive', color: 'red' },
              ].map(r => {
                const hex = COLOR_HEX[r.color];
                const isActive = config.risk_level === r.value;
                return (
                  <button
                    key={r.value}
                    onClick={() => update('risk_level', r.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm flex-1 cursor-pointer transition-all duration-200 ${
                      isActive
                        ? 'border'
                        : 'bg-white/[0.04] text-zinc-400 border border-white/[0.08] hover:border-zinc-600'
                    }`}
                    style={isActive ? {
                      backgroundColor: `${hex}33`,
                      color: hex,
                      borderColor: `${hex}66`,
                    } : undefined}
                  >
                    <r.icon className="w-3.5 h-3.5" />
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capital & Lots */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-xs text-zinc-400 mb-1 block">
                Max Capital (₹)
              </span>
              <input
                type="number"
                value={config.max_capital}
                onChange={e => update('max_capital', Number(e.target.value))}
                onBlur={() => clamp('max_capital', 10000, 50000000)}
                min={10000}
                className={inputClasses}
              />
            </div>
            <div>
              <span className="text-xs text-zinc-400 mb-1 block">
                Lots per Trade
              </span>
              <input
                type="number"
                value={config.num_lots}
                onChange={e => update('num_lots', Number(e.target.value))}
                onBlur={() => clamp('num_lots', 1, 50)}
                min={1}
                max={50}
                className={inputClasses}
              />
            </div>
          </div>

          {/* Confidence & Interval */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-xs text-zinc-400 mb-1 block">
                Min Confidence ({config.min_confidence}%)
              </span>
              <input
                type="range"
                min={40}
                max={95}
                value={config.min_confidence}
                onChange={e => update('min_confidence', Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>
            <div>
              <span className="text-xs text-zinc-400 mb-1 block">
                Think Interval (sec)
              </span>
              <input
                type="number"
                value={config.think_interval}
                onChange={e => update('think_interval', Number(e.target.value))}
                onBlur={() => clamp('think_interval', 15, 600)}
                min={15}
                max={600}
                className={inputClasses}
              />
            </div>
          </div>

          {/* Toggle Options */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'use_mock', label: '🧪 Mock Mode (Paper Trade)', hint: 'No real orders' },
              { key: 'auto_enter', label: '⚡ Auto-Enter Trades' },
              { key: 'auto_exit', label: '🚪 Auto-Exit Positions' },
              { key: 'auto_adjust', label: '🔧 Auto-Adjust Positions' },
              { key: 'adapt_enabled', label: '🧬 Self-Adaptation' },
            ].map(opt => (
              <button
                key={opt.key}
                onClick={() => update(opt.key, !config[opt.key])}
                className={`text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition-all duration-200 ${
                  config[opt.key]
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                    : 'bg-black/10 text-zinc-400 border border-white/[0.05]'
                }`}
              >
                {opt.label}
                {opt.hint && (
                  <span className="block text-[10px] opacity-60 mt-0.5">
                    {opt.hint}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <Button onClick={onClose} variant="outline" className="flex-1 border-white/[0.08] text-zinc-400">
            Cancel
          </Button>
          <Button
            onClick={handleLaunch}
            disabled={starting || !config.max_capital || config.max_capital < 10000 || !config.num_lots || config.num_lots < 1}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white border-0 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50"
          >
            {starting ? <Spinner className="w-4 h-4 mr-2" /> : <Rocket className="w-4 h-4 mr-2" />}
            {starting ? 'Starting...' : 'Launch Agent'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ConfigPanel;
