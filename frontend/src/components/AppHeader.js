/**
 * AppHeader v9 — Premium top bar with market ticker, search, notifications, user menu.
 * Floating glassmorphism design with refined spacing.
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Bell, User, Menu as MenuIcon,
  TrendingUp, TrendingDown, LogOut, Crown, Settings,
  Command, X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { formatNumber, formatPercent, getMarketSession } from '../lib/formatters';
import { API, getAuthHeaders } from '../lib/api';

// ─── Market Ticker ──────────────────────────────────────────────────────────
function MarketTicker() {
  const [indices, setIndices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const res = await fetch(`${API}/nse/indices`, { headers: getAuthHeaders() });
        const data = await res.json();
        const arr = data?.all_indices || data?.data || [];
        if (arr.length > 0) setIndices(arr.slice(0, 8));
      } catch {
        setIndices([
          { symbol: 'NIFTY 50', last: 25727, change: 639, pChange: 2.55 },
          { symbol: 'NIFTY BANK', last: 60041, change: 1422, pChange: 2.43 },
          { symbol: 'INDIA VIX', last: 12.9, change: -0.97, pChange: -6.99 },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchIndices();
    const id = setInterval(() => { if (!document.hidden) fetchIndices(); }, 60000);
    return () => clearInterval(id);
  }, []);

  if (loading) return <div className="flex-1 mx-4 h-6 skeleton rounded-lg" />;

  const items = [...indices, ...indices]; // duplicate for seamless scroll

  return (
    <div className="relative flex-1 overflow-hidden mx-3">
      <div className="absolute left-0 top-0 bottom-0 w-10 z-10 bg-gradient-to-r from-background/90 to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-10 z-10 bg-gradient-to-l from-background/90 to-transparent pointer-events-none" />
      <div className="ticker-track animate-ticker">
        {items.map((idx, i) => {
          const up = (idx.pChange ?? idx.change) >= 0;
          return (
            <span key={i} className="inline-flex items-center gap-2 px-4 whitespace-nowrap">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">{idx.symbol}</span>
              <span className="text-xs font-mono font-semibold text-foreground">
                {formatNumber(idx.last, { decimals: idx.last < 100 ? 1 : 0 })}
              </span>
              <span className={cn(
                'inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md',
                up ? 'text-emerald-400 bg-emerald-500/8' : 'text-red-400 bg-red-500/8',
              )}>
                {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {formatPercent(idx.pChange ?? idx.change)}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ─── Search Spotlight ───────────────────────────────────────────────────────
function SearchButton() {
  return (
    <button className="hidden md:flex items-center gap-2 h-9 px-3 rounded-xl border border-white/[0.06] bg-white/[0.02] text-zinc-500 hover:border-white/[0.1] hover:bg-white/[0.04] transition-all duration-200 text-xs">
      <Search size={14} />
      <span>Search...</span>
      <kbd className="ml-4 inline-flex h-5 items-center gap-0.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 text-[10px] font-mono text-zinc-500">
        <Command size={10} />K
      </kbd>
    </button>
  );
}

// ─── User Menu ──────────────────────────────────────────────────────────────
function UserMenu() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('ms_user') || 'null'); } catch { return null; }
  })();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('ms_user');
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    window.location.href = '/login';
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white ring-2 ring-white/[0.08] transition-all duration-200 hover:ring-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/20"
      >
        {user?.picture ? (
          <img src={user.picture} alt="" className="h-full w-full rounded-xl object-cover" />
        ) : (
          initials
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-white/[0.06] bg-zinc-900/95 backdrop-blur-2xl p-1.5 shadow-2xl shadow-black/50 animate-scale-in">
          {user && (
            <div className="px-3.5 py-3 border-b border-white/[0.04] mb-1">
              <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
              <p className="text-[11px] text-zinc-500 truncate mt-0.5">{user.email}</p>
            </div>
          )}
          <div className="py-0.5">
            <MenuItem icon={User} label="Profile" onClick={() => { navigate('/profile'); setOpen(false); }} />
            <MenuItem icon={Settings} label="Settings" onClick={() => { navigate('/settings'); setOpen(false); }} />
            <MenuItem icon={Crown} label="Upgrade to Pro" onClick={() => { navigate('/pricing'); setOpen(false); }} />
          </div>
          <div className="border-t border-white/[0.04] pt-0.5 mt-0.5">
            <MenuItem icon={LogOut} label="Sign Out" onClick={handleLogout} destructive />
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, destructive }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150',
        destructive
          ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
          : 'text-zinc-400 hover:bg-white/[0.04] hover:text-foreground',
      )}
    >
      <Icon size={15} />
      <span className="font-medium">{label}</span>
    </button>
  );
}

// ─── Notification Bell ──────────────────────────────────────────────────────
function NotificationBell() {
  return (
    <button className="relative flex h-9 w-9 items-center justify-center rounded-xl hover:bg-white/[0.04] text-zinc-500 hover:text-zinc-300 transition-all duration-200">
      <Bell size={18} />
      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-background" />
    </button>
  );
}

// ─── Header ─────────────────────────────────────────────────────────────────
export default function AppHeader({ onMenuClick }) {
  const session = getMarketSession();

  const sessionColor = session === 'open'
    ? 'bg-emerald-500'
    : session === 'pre-market' ? 'bg-amber-500' : 'bg-zinc-600';
  const sessionPulse = session === 'open' || session === 'pre-market';

  return (
    <header className="sticky top-0 z-20 flex h-[68px] items-center gap-3 border-b border-white/[0.04] bg-background/80 backdrop-blur-2xl px-4 lg:px-6">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl hover:bg-white/[0.04] text-zinc-400 transition-colors"
      >
        <MenuIcon size={20} />
      </button>

      {/* Market session indicator */}
      <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
        <span className={cn(
          'inline-block h-2 w-2 rounded-full',
          sessionColor,
          sessionPulse && 'animate-pulse',
        )} />
        <span className="text-[11px] font-semibold text-zinc-400 capitalize tracking-wide">{session}</span>
      </div>

      {/* Market ticker */}
      <MarketTicker />

      {/* Actions */}
      <div className="flex items-center gap-1.5">
        <SearchButton />
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}
