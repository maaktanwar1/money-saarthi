/**
 * AppRoutes — Central route configuration.
 * Uses AppLayout for all authenticated pages.
 * Login is the only standalone (no layout) page.
 */
import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import ErrorBoundary from '../components/ErrorBoundary';

// ─── Skeleton page loader ───────────────────────────────────────────────────
const PageLoader = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="skeleton h-24 rounded-2xl" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 skeleton h-64 rounded-2xl" />
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  </div>
);

// ─── Auth helpers ───────────────────────────────────────────────────────────
const isAuthenticated = () => {
  try {
    const user = localStorage.getItem('ms_user');
    return user ? !!JSON.parse(user)?.email : false;
  } catch { return false; }
};

const hasActiveSubscription = () => {
  try {
    const user = JSON.parse(localStorage.getItem('ms_user') || '{}');
    if (user.isAdmin) return true;
    const sub = user.subscription;
    if (!sub || sub.plan !== 'pro' || sub.status !== 'active') return false;
    if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) return false;
    return true;
  } catch { return false; }
};

// ─── Route guards ───────────────────────────────────────────────────────────
function RequireAuth({ children }) {
  if (!isAuthenticated()) {
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RequirePro({ children }) {
  if (!isAuthenticated()) {
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
    return <Navigate to="/login" replace />;
  }
  if (!hasActiveSubscription()) {
    // Show blurred paywall
    return <SubscriptionPaywall>{children}</SubscriptionPaywall>;
  }
  return children;
}

// ─── Paywall overlay ────────────────────────────────────────────────────────
function SubscriptionPaywall({ children }) {
  return (
    <div className="relative min-h-[60vh]">
      <div className="filter blur-md pointer-events-none select-none">{children}</div>
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
        <div className="max-w-sm w-full mx-4 glass-card rounded-2xl overflow-hidden shadow-elevated">
          <div className="bg-gradient-to-r from-indigo-500/15 to-purple-500/15 p-6 text-center">
            <div className="w-16 h-16 rounded-full gradient-brand flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/20">
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h2 className="text-xl font-bold mb-1">Pro Feature</h2>
            <p className="text-sm text-muted-foreground">Subscribe to unlock this and all other features</p>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-center gap-4 mb-5 p-3 rounded-xl border border-white/[0.08] bg-white/[0.02]">
              <div className="text-center">
                <p className="text-2xl font-bold font-mono text-primary">₹899</p>
                <p className="text-[10px] text-muted-foreground">/month</p>
              </div>
              <span className="text-lg text-muted-foreground/50">or</span>
              <div className="text-center">
                <p className="text-2xl font-bold font-mono text-primary">₹4,999</p>
                <p className="text-[10px] text-muted-foreground">/year</p>
                <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-green-500/20 text-green-400 text-[9px] font-bold rounded-full">Save 53%</span>
              </div>
            </div>
            <a href="/pricing" className="flex w-full items-center justify-center gap-2 py-3 px-5 gradient-brand text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:opacity-90">
              View Plans & Subscribe →
            </a>
            <a href="/" className="block w-full mt-2 py-2 text-center text-xs text-muted-foreground hover:text-foreground transition-colors">
              ← Back to Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Lazy imports ───────────────────────────────────────────────────────────
// Core – direct import for fast first paint
import Dashboard from '../pages/Dashboard';

// Lazy-loaded pages
const Login       = lazy(() => import('../pages/Login'));
const OptionsHub  = lazy(() => import('../pages/OptionsHub'));
const SignalsHub   = lazy(() => import('../pages/SignalsHub'));
const MarketHub    = lazy(() => import('../pages/MarketHub'));
const Calculators  = lazy(() => import('../pages/Calculators'));
const TradingJournal = lazy(() => import('../pages/TradingJournal'));
const Backtest     = lazy(() => import('../pages/Backtest'));
const Settings     = lazy(() => import('../pages/Settings'));
const UserProfile  = lazy(() => import('../pages/UserProfile'));
const AdminPanel   = lazy(() => import('../pages/AdminPanel'));
const Pricing      = lazy(() => import('../pages/Pricing'));
const AlgoTrading  = lazy(() => import('../pages/AlgoTrading'));
const LTPCalculator = lazy(() => import('../pages/LTPCalculator'));
const TradeFinder  = lazy(() => import('../pages/TradeFinder'));
const AIAgent      = lazy(() => import('../pages/AIAgent'));
const Sectors      = lazy(() => import('../pages/Sectors'));
const Watchlist    = lazy(() => import('../pages/Watchlist'));

// ─── Route tree ─────────────────────────────────────────────────────────────
export default function AppRoutes() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Standalone: Login (no layout) */}
          <Route path="/login" element={<Login />} />
          <Route path="/signin" element={<Navigate to="/login" replace />} />
          <Route path="/signup" element={<Navigate to="/login" replace />} />

          {/* All authenticated pages share AppLayout */}
          <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
            {/* Dashboard */}
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />

            {/* Pricing */}
            <Route path="pricing" element={<Pricing />} />
            <Route path="subscribe" element={<Navigate to="/pricing" replace />} />
            <Route path="plans" element={<Navigate to="/pricing" replace />} />

            {/* Scanners / Signals */}
            <Route path="signals" element={<RequirePro><SignalsHub /></RequirePro>} />
            <Route path="scanners" element={<Navigate to="/signals" replace />} />
            <Route path="scanners/*" element={<Navigate to="/signals" replace />} />

            {/* Options */}
            <Route path="options" element={<RequirePro><OptionsHub /></RequirePro>} />
            <Route path="options/*" element={<Navigate to="/options" replace />} />
            <Route path="option-chain" element={<Navigate to="/options" replace />} />
            <Route path="oi-analytics" element={<Navigate to="/options" replace />} />

            {/* Market */}
            <Route path="market" element={<RequirePro><MarketHub /></RequirePro>} />

            {/* Sectors */}
            <Route path="sectors" element={<RequirePro><Sectors /></RequirePro>} />
            <Route path="sector-performance" element={<Navigate to="/sectors" replace />} />
            <Route path="fii-dii" element={<Navigate to="/market" replace />} />

            {/* AI */}
            <Route path="ai-agent" element={<RequirePro><AIAgent /></RequirePro>} />
            <Route path="agent" element={<Navigate to="/ai-agent" replace />} />
            <Route path="algo" element={<RequirePro><AlgoTrading /></RequirePro>} />
            <Route path="algo-trading" element={<Navigate to="/algo" replace />} />
            <Route path="bots" element={<Navigate to="/algo" replace />} />
            <Route path="ai-advisor" element={<Navigate to="/algo" replace />} />
            <Route path="advisor" element={<Navigate to="/algo" replace />} />
            <Route path="ai" element={<Navigate to="/algo" replace />} />

            {/* Tools */}
            <Route path="calculators" element={<RequirePro><Calculators /></RequirePro>} />
            <Route path="ltp-calculator" element={<RequirePro><LTPCalculator /></RequirePro>} />
            <Route path="ltp" element={<Navigate to="/ltp-calculator" replace />} />
            <Route path="trade-finder" element={<RequirePro><TradeFinder /></RequirePro>} />
            <Route path="journal" element={<RequirePro><TradingJournal /></RequirePro>} />
            <Route path="backtest" element={<RequirePro><Backtest /></RequirePro>} />
            <Route path="watchlist" element={<RequirePro><Watchlist /></RequirePro>} />

            {/* Profile & Settings */}
            <Route path="profile" element={<UserProfile />} />
            <Route path="user" element={<Navigate to="/profile" replace />} />
            <Route path="settings" element={<Settings />} />

            {/* Token redirect */}
            <Route path="tokens" element={<Navigate to="/profile" replace />} />
            <Route path="recharge" element={<Navigate to="/profile" replace />} />

            {/* Admin */}
            <Route path="admin" element={<RequirePro><AdminPanel /></RequirePro>} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
