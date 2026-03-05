/**
 * Dashboard v9 — Premium market overview with refined glassmorphism cards.
 * Deeper visual hierarchy, smoother animations, polished micro-interactions.
 */
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Sun, Moon, CloudSun, Lock, Crown, ArrowRight, TrendingUp } from 'lucide-react';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { PageLayout, Section } from '../components/PageLayout';
import { Card, Badge, Button } from '../components/ui';
import { getMarketSession } from '../lib/utils';
import { cn } from '../lib/utils';

// Sub-components (extracted)
import MarketOverview from '../components/dashboard/MarketOverview';
import MarketPulseCards from '../components/dashboard/MarketPulseCards';
import AdvanceDeclineBar from '../components/dashboard/AdvanceDeclineBar';
import SectorPerformance from '../components/dashboard/SectorPerformance';
import OIScans from '../components/dashboard/OIScans';
import MarketHeatmap from '../components/dashboard/MarketHeatmap';
import FIIDIIData from '../components/dashboard/FIIDIIData';

// Get user's first name from localStorage
const getUserFirstName = () => {
  try {
    const stored = localStorage.getItem('ms_user');
    if (stored) {
      const user = JSON.parse(stored);
      const name = user?.name || user?.displayName || '';
      return name.split(' ')[0] || 'Trader';
    }
  } catch (e) {}
  return 'Trader';
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12)
    return {
      text: 'Good Morning',
      icon: Sun,
      gradient: 'from-amber-400 to-orange-500',
      accentBg: 'bg-gradient-to-r from-amber-500/8 to-orange-500/8',
      accentBorder: 'border-amber-500/10',
      strip: 'bg-gradient-to-r from-amber-400 to-orange-500',
    };
  if (h < 17)
    return {
      text: 'Good Afternoon',
      icon: CloudSun,
      gradient: 'from-sky-400 to-blue-500',
      accentBg: 'bg-gradient-to-r from-sky-500/8 to-blue-500/8',
      accentBorder: 'border-sky-500/10',
      strip: 'bg-gradient-to-r from-sky-400 to-blue-500',
    };
  return {
    text: 'Good Evening',
    icon: Moon,
    gradient: 'from-indigo-400 to-violet-500',
    accentBg: 'bg-gradient-to-r from-indigo-500/8 to-violet-500/8',
    accentBorder: 'border-indigo-500/10',
    strip: 'bg-gradient-to-r from-indigo-400 to-violet-500',
  };
};

// Check if current user has active pro subscription
const hasProAccess = () => {
  try {
    const user = JSON.parse(localStorage.getItem('ms_user') || '{}');
    if (user.isAdmin) return true;
    const sub = user.subscription;
    if (!sub || sub.plan !== 'pro' || sub.status !== 'active') return false;
    if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) return false;
    return true;
  } catch {
    return false;
  }
};

// Locked section overlay for non-pro users
const LockedOverlay = ({ label, navigate }) => (
  <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/50 backdrop-blur-[3px]">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20 shadow-lg shadow-amber-500/10">
        <Lock className="h-5 w-5 text-amber-300" />
      </div>
      <p className="text-sm font-bold text-white mb-1">{label}</p>
      <p className="text-[11px] text-zinc-400 mb-3">Unlock with Pro subscription</p>
      <button
        onClick={() => navigate('/pricing')}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-xs font-bold text-white transition-all shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/35 hover:brightness-110"
      >
        <Crown className="h-3.5 w-3.5" />
        Unlock Pro
        <ArrowRight className="h-3 w-3" />
      </button>
    </motion.div>
  </div>
);

// Wrapper that blurs content and shows lock for non-pro users
const ProSection = ({ children, isPro, label, navigate }) => {
  if (isPro) return children;
  return (
    <div className="relative">
      <div aria-hidden="true" className="blur-sm pointer-events-none select-none">
        {children}
      </div>
      <LockedOverlay label={label} navigate={navigate} />
    </div>
  );
};

// Stagger animation variants
const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

const Dashboard = () => {
  const marketSession = getMarketSession();
  const seo = getSeoConfig('/dashboard');
  const navigate = useNavigate();
  const isPro = hasProAccess();

  const greeting = getGreeting();
  const GreetIcon = greeting.icon;
  const firstName = getUserFirstName();

  // Market status pill classes
  const statusClasses =
    marketSession.status === 'open'
      ? 'border-emerald-500/20 bg-emerald-500/8 text-emerald-400'
      : marketSession.status === 'pre-market'
      ? 'border-amber-500/20 bg-amber-500/8 text-amber-400'
      : 'border-zinc-700/50 bg-zinc-800/40 text-zinc-400';

  const dotClasses =
    marketSession.status === 'open'
      ? 'bg-emerald-400 animate-pulse'
      : marketSession.status === 'pre-market'
      ? 'bg-amber-400 animate-pulse'
      : 'bg-zinc-500';

  return (
    <PageLayout>
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        path="/dashboard"
        jsonLd={seo.jsonLd}
      />

      {/* Welcome Header — Premium card with gradient accent */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <div className={cn(
          'relative mb-6 rounded-2xl border overflow-hidden p-5',
          'glass-card',
          greeting.accentBorder,
        )}>
          {/* Accent strip */}
          <div className={cn('absolute top-0 left-0 right-0 h-[2px]', greeting.strip)} />

          {/* Background effects */}
          <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-indigo-500 opacity-[0.03] blur-[60px] pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-violet-500 opacity-[0.02] blur-[40px] pointer-events-none" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Greeting icon */}
              <div
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg',
                  greeting.gradient,
                )}
              >
                <GreetIcon className="h-6 w-6 text-white" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-tight">
                    {greeting.text},
                  </span>
                  <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-orange-300 to-amber-300 bg-clip-text text-transparent">
                    {firstName}
                  </span>
                </div>
                <p className="text-sm text-zinc-500 mt-1">
                  Here's your market snapshot for today
                </p>
              </div>
            </div>

            {/* Market status pill */}
            <div
              className={cn(
                'flex items-center gap-2.5 rounded-xl border px-4 py-2 text-xs font-bold backdrop-blur-sm',
                statusClasses,
              )}
            >
              <span className={cn('h-2 w-2 rounded-full', dotClasses)} />
              {marketSession.label}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Market Indices Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.05 }}
        className="mb-6"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-r from-[#0f0f23] via-[#131330] to-[#0f0f23]">
          {/* Animated accent line */}
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-pulse" />
          {/* Glow effects */}
          <div className="absolute -top-10 left-1/4 w-40 h-40 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 right-1/4 w-40 h-40 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

          <div className="relative px-4 py-3 flex items-center gap-6 overflow-x-auto scrollbar-hide">
            {[
              { name: 'NIFTY 50', value: '24,385.5', change: '+142.3', pct: '+0.59%', up: true },
              { name: 'SENSEX', value: '80,120.8', change: '+468.7', pct: '+0.59%', up: true },
              { name: 'BANK NIFTY', value: '51,890.2', change: '-87.4', pct: '-0.17%', up: false },
              { name: 'NIFTY IT', value: '35,740.6', change: '-312.5', pct: '-0.87%', up: false },
              { name: 'INDIA VIX', value: '13.42', change: '-0.68', pct: '-4.82%', up: false },
            ].map((idx) => (
              <div
                key={idx.name}
                className="flex items-center gap-3 min-w-fit px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.04]"
              >
                <span className="text-xs font-semibold text-zinc-500 tracking-wide uppercase">
                  {idx.name}
                </span>
                <span className="font-mono text-sm font-bold text-white">
                  {idx.value}
                </span>
                <span className={cn('font-mono text-xs font-semibold', idx.up ? 'text-emerald-400' : 'text-red-400')}>
                  {idx.change} ({idx.pct})
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Main content with staggered reveal */}
      <motion.div variants={containerVariants} initial="hidden" animate="show">
        {/* Market Overview */}
        <motion.div variants={itemVariants}>
          <Section title="Market Overview">
            <MarketOverview />
          </Section>
        </motion.div>

        {/* Market Pulse */}
        <motion.div variants={itemVariants}>
          <Section title="Market Pulse" description="Key derivatives indicators at a glance">
            <ProSection isPro={isPro} label="Market Pulse" navigate={navigate}>
              <MarketPulseCards />
            </ProSection>
          </Section>
        </motion.div>

        {/* Advance-Decline Breadth */}
        <motion.div variants={itemVariants}>
          <Section title="Market Breadth">
            <ProSection isPro={isPro} label="Market Breadth" navigate={navigate}>
              <AdvanceDeclineBar />
            </ProSection>
          </Section>
        </motion.div>

        {/* Sector Performance */}
        <motion.div variants={itemVariants}>
          <Section
            title="Sector Performance"
            description="Click any sector to see its top stocks — momentum movers & healthy pullbacks"
          >
            <ProSection isPro={isPro} label="Sector Performance" navigate={navigate}>
              <SectorPerformance />
            </ProSection>
          </Section>
        </motion.div>

        {/* OI Scans */}
        <motion.div variants={itemVariants}>
          <Section
            title="OI Scans"
            description="Top stocks by Open Interest change — buildup & unwinding"
          >
            <ProSection isPro={isPro} label="OI Scans" navigate={navigate}>
              <OIScans />
            </ProSection>
          </Section>
        </motion.div>

        {/* Market Heatmap */}
        <motion.div variants={itemVariants}>
          <Section
            title="Market Heatmap"
            description="F&O stocks treemap — size by impact, color by change"
          >
            <ProSection isPro={isPro} label="Market Heatmap" navigate={navigate}>
              <MarketHeatmap />
            </ProSection>
          </Section>
        </motion.div>

        {/* FII/DII Data */}
        <motion.div variants={itemVariants}>
          <Section title="FII / DII Activity" description="Institutional money flow — foreign & domestic">
            <ProSection isPro={isPro} label="FII / DII Activity" navigate={navigate}>
              <FIIDIIData />
            </ProSection>
          </Section>
        </motion.div>

        {/* AI Advisor CTA — Premium redesigned card */}
        <motion.div variants={itemVariants}>
          <div className="mt-6">
            <Card hover className="p-5 relative overflow-hidden">
              {/* Gradient mesh background */}
              <div className="absolute inset-0 gradient-mesh pointer-events-none" />

              <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/10">
                    <Brain className="h-6 w-6 text-violet-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-base font-bold text-foreground tracking-tight">
                        AI Trade Advisor
                      </span>
                      <Badge variant="purple">AI Powered</Badge>
                    </div>
                    <p className="text-sm text-zinc-500 mt-0.5">
                      Get AI-powered recommendations based on your trades and market sentiment
                    </p>
                  </div>
                </div>
                <Link to="/algo">
                  <Button variant="gradient" className="whitespace-nowrap">
                    <Sparkles className="h-4 w-4" />
                    Open Advisor
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </motion.div>
      </motion.div>
    </PageLayout>
  );
};

export default Dashboard;
