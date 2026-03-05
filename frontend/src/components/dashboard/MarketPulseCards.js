// Market Pulse — PCR + IV mini cards — pure Tailwind
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Skeleton } from '../ui';
import { cn } from '../../lib/utils';
import { fetchAPI } from '../../lib/utils';

const PulseCard = ({ icon: Icon, label, value, change, changeLabel, colorClass, glowColor, delay = 0 }) => {
  const isPositive = change >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 260, damping: 20 }}
    >
      <div className="relative overflow-hidden rounded-xl border border-white/[0.06] glass-card transition-all duration-300 hover:-translate-y-0.5 hover:border-white/10 group">
        {/* Top accent strip */}
        <div className="h-0.5 w-full" style={{ background: `linear-gradient(to right, ${glowColor}66, ${glowColor}, ${glowColor}66)` }} />

        {/* Hover glow */}
        <div
          className="absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{ backgroundColor: `${glowColor}14` }}
        />

        <div className="flex items-center gap-3 p-3 relative">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110"
            style={{ backgroundColor: colorClass, boxShadow: `0 4px 14px ${glowColor}4D` }}
          >
            <Icon className="h-4 w-4 text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="text-[0.625rem] text-muted-foreground uppercase tracking-wider font-semibold">
              {label}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-base font-bold font-mono tabular-nums tracking-tight">
                {value}
              </span>
              {change != null && (
                <span
                  className={cn(
                    'inline-flex items-center text-[0.625rem] font-bold px-1.5 py-0.5 rounded-md font-mono tabular-nums',
                    isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400',
                  )}
                >
                  {isPositive ? (
                    <ArrowUpRight className="h-2.5 w-2.5 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="h-2.5 w-2.5 mr-0.5" />
                  )}
                  {isPositive ? '+' : ''}
                  {typeof change === 'number' ? change.toFixed(2) : change}
                </span>
              )}
            </div>
            {changeLabel && (
              <span className="text-[0.5625rem] text-muted-foreground mt-1 font-medium block">
                {changeLabel}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const MarketPulseCards = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPulse = async () => {
      try {
        const [vixRes, breadthRes] = await Promise.all([
          fetchAPI('/nse/india-vix').catch(() => null),
          fetchAPI('/nse/market-breadth').catch(() => null),
        ]);

        const vix = vixRes?.last ?? vixRes?.value ?? 0;
        const vixChange = vixRes?.change ?? 0;
        const vixLevel = vixRes?.level || '';

        const adv = breadthRes?.advances ?? 0;
        const dec = breadthRes?.declines ?? 0;
        const adRatio = breadthRes?.advanceDeclineRatio ?? (adv / Math.max(dec, 1));

        const pcr = adRatio > 0 ? (1 / adRatio).toFixed(2) : '0.00';
        const pcrVal = parseFloat(pcr);
        const pcrChange = adRatio > 1 ? -(adRatio - 1).toFixed(2) : (1 - adRatio).toFixed(2);

        setData({
          pcr: pcrVal.toFixed(2),
          pcrChange: parseFloat(pcrChange),
          iv: vix.toFixed(1),
          ivChange: vixChange,
          ivLevel: vixLevel,
        });
      } catch (err) {
        console.error('Pulse fetch err:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPulse();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {[...Array(2)].map((_, i) => (
          <Skeleton key={i} height={60} className="rounded-xl" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid grid-cols-2 gap-3">
      <PulseCard
        icon={BarChart3}
        label="PCR"
        value={data.pcr}
        change={data.pcrChange}
        changeLabel={
          parseFloat(data.pcr) > 1
            ? 'Bullish (Put heavy)'
            : parseFloat(data.pcr) < 0.7
            ? 'Bearish (Call heavy)'
            : 'Neutral'
        }
        colorClass="rgba(139,92,246,0.8)"
        glowColor="#8b5cf6"
        delay={0}
      />
      <PulseCard
        icon={Activity}
        label="IV (VIX)"
        value={data.iv}
        change={data.ivChange}
        changeLabel={
          data.ivLevel ||
          (parseFloat(data.iv) < 15
            ? 'Low volatility'
            : parseFloat(data.iv) > 22
            ? 'High volatility'
            : 'Normal')
        }
        colorClass="rgba(245,158,11,0.8)"
        glowColor="#f59e0b"
        delay={0.05}
      />
    </div>
  );
};

export default MarketPulseCards;
