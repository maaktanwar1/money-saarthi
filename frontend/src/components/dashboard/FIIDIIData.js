// Dashboard — FII/DII Activity Card (glassmorphic)
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, Building2, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import { Skeleton } from '../ui';
import { cn, fetchAPI } from '../../lib/utils';

/* ─── Dark-mode color constants ─── */
const C = {
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  primary: '#6366f1',
  textSecondary: '#a1a1aa',
};

/** Lightweight alpha helper (replaces MUI alpha) */
const alpha = (hex, opacity) => {
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
};

/* ─── Helpers ─── */
const fmt = (v) => {
  const abs = Math.abs(v);
  if (abs >= 1000) return (v / 1000).toFixed(1) + 'K';
  return v.toFixed(0);
};

const FlowBar = ({ buy, sell, accent }) => {
  const total = buy + sell;
  const buyPct = total > 0 ? (buy / total) * 100 : 50;
  return (
    <div className="relative h-2.5 w-full rounded-full overflow-hidden bg-white/5 mt-2">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${buyPct}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.3 }}
        className="absolute top-0 bottom-0 left-0 rounded-full"
        style={{ background: `linear-gradient(90deg, ${accent}, ${accent}88)` }}
      />
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${100 - buyPct}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.35 }}
        className="absolute top-0 bottom-0 right-0 rounded-full"
        style={{ background: `linear-gradient(270deg, ${C.error}, ${alpha(C.error, 0.5)})` }}
      />
    </div>
  );
};

const EntityCard = ({ label, icon: Icon, buy, sell, net, accent, delay }) => {
  const isPositive = net >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay }}
    >
      <div
        className="relative rounded-xl border border-white/[0.08] p-4 overflow-hidden transition-all duration-300 hover:border-white/[0.15] hover:-translate-y-0.5"
        style={{
          background: 'linear-gradient(to bottom right, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
        }}
      >
        {/* Top accent */}
        <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: accent }} />

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `${accent}18` }}
            >
              <Icon style={{ width: 16, height: 16, color: accent }} />
            </div>
            <span className="text-sm font-semibold text-foreground/90">
              {label}
            </span>
          </div>
          {/* Net pill */}
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border font-mono tabular-nums"
            style={{
              borderColor: isPositive ? alpha(C.success, 0.3) : alpha(C.error, 0.3),
              color: isPositive ? C.success : C.error,
              backgroundColor: isPositive ? alpha(C.success, 0.1) : alpha(C.error, 0.1),
            }}
          >
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {isPositive ? '+' : ''}{fmt(net)} Cr
          </div>
        </div>

        {/* Net value big text */}
        <p
          className="text-2xl font-extrabold tracking-tight mb-1 font-mono tabular-nums"
          style={{ color: isPositive ? C.success : C.error }}
        >
          {isPositive ? '+' : ''}{net.toFixed(0)}{' '}
          <span className="text-base font-semibold text-muted-foreground">Cr</span>
        </p>

        {/* Buy / Sell breakdown */}
        <div className="flex items-center justify-between text-[0.6875rem] text-muted-foreground mb-0.5">
          <span>
            Buy: <span className="font-semibold font-mono tabular-nums" style={{ color: C.success }}>{fmt(buy)} Cr</span>
          </span>
          <span>
            Sell: <span className="font-semibold font-mono tabular-nums" style={{ color: C.error }}>{fmt(sell)} Cr</span>
          </span>
        </div>

        <FlowBar buy={buy} sell={sell} accent={accent} />
      </div>
    </motion.div>
  );
};

const FIIDIIData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchAPI('/fii-dii-data');
        const cashData = Array.isArray(result) ? result[0] : result;
        setData({
          fii: {
            buyValue: Number(cashData?.fii_buy) || 0,
            sellValue: Number(cashData?.fii_sell) || 0,
            netValue: Number(cashData?.fii_net) || 0
          },
          dii: {
            buyValue: Number(cashData?.dii_buy) || 0,
            sellValue: Number(cashData?.dii_sell) || 0,
            netValue: Number(cashData?.dii_net) || 0
          },
        });
      } catch (error) {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Skeleton className="h-52 rounded-2xl" />;

  const fii = data?.fii || { buyValue: 0, sellValue: 0, netValue: 0 };
  const dii = data?.dii || { buyValue: 0, sellValue: 0, netValue: 0 };
  const totalNet = fii.netValue + dii.netValue;

  /* Derive sentiment label */
  const sentiment = (() => {
    if (fii.netValue > 0 && dii.netValue > 0) return { label: 'Both Buying', color: 'success' };
    if (fii.netValue < 0 && dii.netValue < 0) return { label: 'Both Selling', color: 'error' };
    if (fii.netValue < 0 && dii.netValue > 0) return { label: 'FII Selling \u00b7 DII Absorbing', color: 'warning' };
    if (fii.netValue > 0 && dii.netValue < 0) return { label: 'FII Buying \u00b7 DII Selling', color: 'warning' };
    return { label: 'Neutral', color: 'default' };
  })();

  const getSentimentStyles = (colorKey) => {
    const colorMap = {
      success: { color: C.success, bg: alpha(C.success, 0.1), border: alpha(C.success, 0.3) },
      error: { color: C.error, bg: alpha(C.error, 0.1), border: alpha(C.error, 0.3) },
      warning: { color: C.warning, bg: alpha(C.warning, 0.1), border: alpha(C.warning, 0.3) },
      default: { color: C.textSecondary, bg: alpha(C.textSecondary, 0.1), border: alpha(C.textSecondary, 0.3) },
    };
    return colorMap[colorKey] || colorMap.default;
  };

  const sentimentStyle = getSentimentStyles(sentiment.color);
  const glowColor = totalNet >= 0 ? alpha(C.success, 0.06) : alpha(C.error, 0.06);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
    >
      <div className="glass-card relative rounded-2xl border border-white/[0.06] backdrop-blur-lg overflow-hidden">
        {/* Accent strip — gradient based on net flow */}
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{
            background: totalNet >= 0
              ? `linear-gradient(to right, ${C.success}, #14b8a6)`
              : `linear-gradient(to right, ${C.error}, #ec4899)`,
          }}
        />

        {/* Background glow */}
        <div
          className="absolute -top-20 -right-20 w-52 h-52 rounded-full blur-[48px] pointer-events-none"
          style={{ backgroundColor: glowColor }}
        />

        <div className="relative p-5">
          {/* Header row */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-foreground/90">
              FII / DII Activity
            </h3>
            <span
              className="px-2.5 py-1 rounded-full text-[0.6875rem] font-bold border"
              style={{
                borderColor: sentimentStyle.border,
                color: sentimentStyle.color,
                backgroundColor: sentimentStyle.bg,
              }}
            >
              {sentiment.label}
            </span>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <EntityCard
              label="FII (Foreign)"
              icon={Globe}
              buy={fii.buyValue}
              sell={fii.sellValue}
              net={fii.netValue}
              accent="#8b5cf6"
              delay={0.1}
            />
            <EntityCard
              label="DII (Domestic)"
              icon={Building2}
              buy={dii.buyValue}
              sell={dii.sellValue}
              net={dii.netValue}
              accent="#3b82f6"
              delay={0.18}
            />
          </div>

          {/* Net flow summary + link */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Combined Net:{' '}
              <span
                className="font-bold font-mono tabular-nums"
                style={{ color: totalNet >= 0 ? C.success : C.error }}
              >
                {totalNet >= 0 ? '+' : ''}{totalNet.toFixed(0)} Cr
              </span>
            </span>
            <Link
              to="/market"
              className="flex items-center gap-0.5 text-xs text-brand-500 font-medium no-underline transition-colors hover:text-brand-400"
            >
              View detailed analysis
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FIIDIIData;
