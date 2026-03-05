/**
 * AppLayout v9 — Main authenticated layout shell.
 * Sidebar (desktop) + Header + Bottom Nav (mobile) + scrollable content area.
 * Premium glassmorphism aesthetic with smooth transitions.
 */
import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import AppHeader from './AppHeader';
import AppMobileNav from './AppMobileNav';

const SIDEBAR_KEY = 'ms_sidebar_collapsed';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SIDEBAR_KEY)) ?? false; } catch { return false; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, JSON.stringify(collapsed));
  }, [collapsed]);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const toggle = () => setCollapsed((c) => !c);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <AppSidebar collapsed={collapsed} onToggle={toggle} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md lg:hidden transition-opacity duration-300"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 w-[264px] lg:hidden animate-slide-in-left">
            <AppSidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
          </div>
        </>
      )}

      {/* Main content area */}
      <div
        className="min-h-screen transition-[padding-left] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
        style={{ paddingLeft: `var(--sidebar-offset, 0px)` }}
      >
        {/* Responsive sidebar offset via CSS custom prop */}
        <style>{`
          @media (min-width: 1024px) {
            :root { --sidebar-offset: ${collapsed ? '72px' : '264px'}; }
          }
        `}</style>

        <AppHeader onMenuClick={() => setMobileOpen(true)} />

        <main className="p-4 md:p-6 lg:p-8 pb-24 lg:pb-8 page-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <AppMobileNav onMoreClick={() => setMobileOpen(true)} />
    </div>
  );
}
