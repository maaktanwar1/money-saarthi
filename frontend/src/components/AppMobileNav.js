/**
 * AppMobileNav v9 — Premium bottom navigation bar for mobile (< lg breakpoint).
 * Floating pill design with active glow effect.
 */
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Star, LineChart, Activity, Menu } from 'lucide-react';
import { cn } from '../lib/utils';

const NAV_ITEMS = [
  { label: 'Home', icon: LayoutDashboard, path: '/' },
  { label: 'Watchlist', icon: Star, path: '/watchlist' },
  { label: 'Options', icon: LineChart, path: '/options' },
  { label: 'Market', icon: Activity, path: '/market' },
];

export default function AppMobileNav({ onMoreClick }) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeIndex = NAV_ITEMS.findIndex((it) =>
    it.path === '/'
      ? location.pathname === '/' || location.pathname === '/dashboard'
      : location.pathname.startsWith(it.path),
  );

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 lg:hidden safe-area-bottom">
      {/* Frosted glass background */}
      <div className="mx-3 mb-3 flex items-center rounded-2xl border border-white/[0.06] bg-zinc-950/90 backdrop-blur-2xl shadow-2xl shadow-black/40 overflow-hidden">
        {NAV_ITEMS.map((item, i) => {
          const Icon = item.icon;
          const active = i === activeIndex;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1 py-3 text-[10px] font-semibold transition-all duration-200',
                active ? 'text-indigo-400' : 'text-zinc-500 active:text-zinc-300',
              )}
            >
              {/* Active glow dot */}
              {active && (
                <span className="absolute top-1.5 h-1 w-1 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
              )}
              <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
              {item.label}
            </button>
          );
        })}

        {/* More */}
        <button
          onClick={onMoreClick}
          className="flex flex-1 flex-col items-center gap-1 py-3 text-[10px] font-semibold text-zinc-500 active:text-zinc-300 transition-colors"
        >
          <Menu size={20} strokeWidth={1.8} />
          More
        </button>
      </div>
    </nav>
  );
}
