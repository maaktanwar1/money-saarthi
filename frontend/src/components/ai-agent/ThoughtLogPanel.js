// AI Agent — Expandable thought log with LLM reasoning chains
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui';
import { fetchWithAuth } from '../../config/api';

const getUserId = () => {
  try {
    const u = JSON.parse(localStorage.getItem('ms_user') || '{}');
    return u.id || u.email || 'default';
  } catch { return 'default'; }
};

const ThoughtLogPanel = ({ agentStatus }) => {
  const [thoughts, setThoughts] = useState([]);
  const [fetchError, setFetchError] = useState(false);

  const userId = getUserId();
  useEffect(() => {
    let cancelled = false;
    const fetchThoughts = async () => {
      try {
        const res = await fetchWithAuth(`/ai-agent/thought-log?user_id=${userId}&limit=10`);
        const data = await res.json();
        if (!cancelled && data.success) setThoughts(data.data.thoughts || []);
      } catch (err) {
        console.error('Thought log fetch error:', err);
        if (!cancelled) setFetchError(true);
      }
    };
    fetchThoughts();
    return () => { cancelled = true; };
  }, [userId]);

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
    >
      <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Terminal size={16} color="#c084fc" />
            Full Thought Log (LLM Reasoning Chains)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex flex-col gap-3 max-h-80 overflow-y-auto">
            {fetchError ? (
              <p className="text-xs text-red-400/70 py-4 text-center">
                Failed to load thought logs
              </p>
            ) : thoughts.length === 0 ? (
              <p className="text-xs text-zinc-500/60 py-4 text-center">
                No thought logs yet
              </p>
            ) : (
              thoughts.map((t, i) => (
                <div key={i} className="bg-[#09090b]/50 rounded-lg p-3 border border-white/[0.06]">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] text-zinc-400">
                      Cycle #{t.cycle}
                    </span>
                    <span className="text-[10px] text-zinc-500/60">
                      {t.time ? new Date(t.time).toLocaleTimeString('en-IN') : ''}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-100/80 mb-2">
                    {t.decision?.reasoning}
                  </p>
                  {t.decision?.scenarios_considered?.map((s, j) => (
                    <p key={j} className="text-[10px] text-zinc-500/60 ml-2">
                      • {s}
                    </p>
                  ))}
                  {t.snapshot && (
                    <p className="mt-2 text-[10px] text-zinc-500/40 font-mono">
                      Spot: {t.snapshot.spot_price} | Trend: {t.snapshot.trend} | VIX: {t.snapshot.vix}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ThoughtLogPanel;
