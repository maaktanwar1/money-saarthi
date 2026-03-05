/**
 * AppSidebar v9 — Refined glassmorphism sidebar with smooth micro-interactions.
 * Premium dark fintech aesthetic with gradient accents.
 */
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ScanSearch, LineChart, Activity, Calculator,
  Brain, Settings, ChevronLeft, ChevronRight, BarChart3, Target,
  Zap, BookOpen, Star, User, Shield, Bot, Layers, Crown, Lock,
  Sparkles,
} from 'lucide-react';
import { cn } from '../lib/utils';

// ─── Navigation definition ──────────────────────────────────────────────────
const NAV_SECTIONS = [
  {
    label: null,
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
      { id: 'scanners', label: 'Scanners', icon: ScanSearch, path: '/signals', badge: '15+', badgeColor: 'emerald' },
    ],
  },
  {
    label: 'Markets',
    items: [
      { id: 'options', label: 'Options Lab', icon: LineChart, path: '/options', badge: 'Pro', isPro: true },
      { id: 'market', label: 'Market Pulse', icon: Activity, path: '/market', badge: 'Pro', isPro: true },
      { id: 'sectors', label: 'Sectors', icon: Layers, path: '/sectors', badge: 'Pro', isPro: true },
    ],
  },
  {
    label: 'AI & Automation',
    items: [
      { id: 'ai-agent', label: 'AI Agent', icon: Brain, path: '/ai-agent', badge: 'New', badgeColor: 'cyan', isPro: true },
      { id: 'algo', label: 'Algo Trading', icon: Bot, path: '/algo', badge: 'Live', badgeColor: 'live', isPro: true },
    ],
  },
  {
    label: 'Tools',
    items: [
      { id: 'ltp-calculator', label: 'LTP Calculator', icon: Target, path: '/ltp-calculator', badge: 'New', badgeColor: 'cyan' },
      { id: 'trade-finder', label: 'Trade Finder', icon: Zap, path: '/trade-finder', badge: 'New', badgeColor: 'cyan' },
      { id: 'calculators', label: 'Calculators', icon: Calculator, path: '/calculators' },
      { id: 'journal', label: 'Trade Journal', icon: BookOpen, path: '/journal', badge: 'Pro', isPro: true },
      { id: 'backtest', label: 'Backtesting', icon: BarChart3, path: '/backtest', badge: 'Pro', isPro: true },
      { id: 'watchlist', label: 'Watchlist', icon: Star, path: '/watchlist' },
    ],
  },
];

const BOTTOM_ITEMS = [
  { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
const checkProAccess = () => {
  try {
    const user = JSON.parse(localStorage.getItem('ms_user') || '{}');
    if (user.isAdmin) return true;
    const sub = user.subscription;
    if (!sub || sub.plan !== 'pro' || sub.status !== 'active') return false;
    if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) return false;
    return true;
  } catch { return false; }
};

const isUserAdmin = () => {
  try {
    const user = JSON.parse(localStorage.getItem('ms_user') || '{}');
    return ['maaktanwar@gmail.com', 'admin@moneysaarthi.com', 'superadmin@moneysaarthi.com']
      .includes(user?.email?.toLowerCase());
  } catch { return false; }
};

const badgeClass = (item, locked) => {
  if (item.badge === 'Pro' && locked) return 'bg-amber-500/10 text-amber-400/80 border-amber-500/20';
  if (item.badge === 'Pro' && !locked) return 'bg-emerald-500/10 text-emerald-400/80 border-emerald-500/20';
  if (item.badgeColor === 'cyan') return 'bg-cyan-500/10 text-cyan-300/80 border-cyan-500/20';
  if (item.badgeColor === 'emerald') return 'bg-emerald-500/10 text-emerald-400/80 border-emerald-500/20';
  if (item.badgeColor === 'live') return 'bg-emerald-500/10 text-emerald-400/80 border-emerald-500/20 animate-pulse-glow';
  return 'bg-white/5 text-muted-foreground/80';
};

// ─── Nav item ───────────────────────────────────────────────────────────────
function NavItem({ item, collapsed, hasPro }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive =
    location.pathname === item.path ||
    (item.path !== '/' && location.pathname.startsWith(item.path));
  const locked = item.isPro && !hasPro;

  const handleClick = (e) => {
    if (locked) { e.preventDefault(); navigate('/pricing'); }
  };

  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={handleClick}
      className={cn(
        'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
        isActive && !locked
          ? 'bg-gradient-to-r from-primary/12 to-primary/6 text-foreground shadow-sm shadow-primary/5'
          : 'text-muted-foreground hover:bg-white/[0.03] hover:text-foreground',
        locked && 'opacity-50 cursor-not-allowed',
        collapsed && 'justify-center px-2',
      )}
    >
      {/* Active indicator — glowing left bar */}
      {isActive && !locked && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-full bg-gradient-to-b from-indigo-400 via-violet-400 to-purple-400 shadow-[0_0_12px_rgba(99,102,241,0.5)]" />
      )}

      {/* Icon container */}
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200',
          isActive && !locked
            ? 'bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-indigo-400 shadow-sm shadow-indigo-500/10'
            : 'text-muted-foreground group-hover:text-foreground group-hover:bg-white/[0.04]',
        )}
      >
        {locked ? <Lock size={15} className="text-amber-500/60" /> : <Icon size={16} />}
      </span>

      {/* Label + badge */}
      {!collapsed && (
        <>
          <span className={cn('truncate', isActive && 'font-semibold')}>{item.label}</span>
          {item.badge && (
            <span className={cn(
              'ml-auto shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none tracking-wide',
              badgeClass(item, locked),
            )}>
              {item.badge}
            </span>
          )}
        </>
      )}

      {/* Hover tooltip for collapsed mode */}
      {collapsed && (
        <div className="absolute left-full ml-2 hidden group-hover:flex items-center z-50">
          <div className="rounded-lg bg-zinc-800 border border-white/10 px-3 py-1.5 text-xs font-medium text-foreground shadow-xl whitespace-nowrap">
            {item.label}
          </div>
        </div>
      )}
    </NavLink>
  );
}

// ─── Sidebar ────────────────────────────────────────────────────────────────
export default function AppSidebar({ collapsed, onToggle }) {
  const hasPro = checkProAccess();
  const admin = isUserAdmin();

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
        'bg-gradient-to-b from-zinc-950/95 via-zinc-950/90 to-zinc-900/80',
        'backdrop-blur-2xl border-r border-white/[0.04]',
        collapsed ? 'w-[72px]' : 'w-[264px]',
      )}
    >
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/[0.02] to-transparent pointer-events-none" />

      {/* Brand header */}
      <div className="relative flex h-[68px] items-center gap-3 border-b border-white/[0.04] px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-500 shadow-lg shadow-indigo-500/20">
          <span className="text-sm font-extrabold text-white tracking-tight">M</span>
        </div>
        {!collapsed && (
          <div className="flex flex-col leading-tight">
            <span className="text-[15px] font-bold text-foreground tracking-tight">Money Saarthi</span>
            <span className="text-[10px] text-muted-foreground/70 font-medium">धन सारथी • v9</span>
          </div>
        )}
      </div>

      {/* Scrollable nav */}
      <nav className="relative flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-5">
        {NAV_SECTIONS.map((section, si) => (
          <div key={si}>
            {section.label && !collapsed && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500">
                {section.label}
              </p>
            )}
            {section.label && collapsed && (
              <div className="mx-auto my-3 h-px w-5 bg-white/[0.06] rounded-full" />
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavItem key={item.id} item={item} collapsed={collapsed} hasPro={hasPro} />
              ))}
            </div>
          </div>
        ))}

        {/* Admin */}
        {admin && (
          <div>
            {!collapsed && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500">
                Admin
              </p>
            )}
            {collapsed && <div className="mx-auto my-3 h-px w-5 bg-white/[0.06] rounded-full" />}
            <NavItem
              item={{ id: 'admin', label: 'Admin Panel', icon: Shield, path: '/admin' }}
              collapsed={collapsed}
              hasPro
            />
          </div>
        )}
      </nav>

      {/* Bottom section */}
      <div className="relative border-t border-white/[0.04] px-3 py-3 space-y-1">
        {BOTTOM_ITEMS.map((item) => (
          <NavItem key={item.id} item={item} collapsed={collapsed} hasPro />
        ))}

        {/* Upgrade CTA — redesigned with glow */}
        {!hasPro && !collapsed && (
          <NavLink
            to="/pricing"
            className="group mt-3 flex items-center gap-2.5 rounded-xl p-3 text-xs font-semibold transition-all duration-300
              bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-purple-500/10
              border border-indigo-500/15 hover:border-indigo-500/30
              hover:from-indigo-500/15 hover:via-violet-500/15 hover:to-purple-500/15
              hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 shadow-sm shadow-amber-500/20">
              <Crown size={12} className="text-white" />
            </div>
            <div className="flex-1">
              <span className="text-indigo-300 group-hover:text-indigo-200 transition-colors">Upgrade to Pro</span>
              <p className="text-[10px] text-zinc-500 font-normal mt-0.5">Unlock all features</p>
            </div>
            <Sparkles size={14} className="text-indigo-400/50 group-hover:text-indigo-400 transition-colors" />
          </NavLink>
        )}

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className="hidden lg:flex w-full items-center justify-center gap-2 rounded-xl py-2.5 mt-1
            text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03] transition-all duration-200"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && <span className="text-xs font-medium">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
