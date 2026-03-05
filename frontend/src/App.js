/**
 * App.js — Root component.
 * Sets up providers (React Query, Helmet, Theme, Router)
 * and delegates routing to AppRoutes.
 */
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './components/ThemeProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastContainer } from './hooks/use-toast';
import { checkRedirectResult } from './config/firebase';
import { API } from './lib/api';
import AppRoutes from './routes/AppRoutes';
import './App.css';

// ─── Subscription version gate ──────────────────────────────────────────────
const SUBSCRIPTION_VERSION = 'v3_subscription_required';

(() => {
  const stored = localStorage.getItem('ms_subscription_version');
  if (stored !== SUBSCRIPTION_VERSION) {
    const user = JSON.parse(localStorage.getItem('ms_user') || 'null');
    if (user) {
      delete user.subscription;
      delete user.plan;
      localStorage.setItem('ms_user', JSON.stringify(user));
    }
    localStorage.setItem('ms_subscription_version', SUBSCRIPTION_VERSION);
  }
})();

// ─── Ensure auth token ──────────────────────────────────────────────────────
(() => {
  const user = JSON.parse(localStorage.getItem('ms_user') || 'null');
  const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
  if (user?.email && !token) {
    localStorage.removeItem('ms_user');
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    window.dispatchEvent(new Event('storage'));
  }
})();

// ─── React Query client ────────────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      cacheTime: 300_000,
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});

// ─── Sync subscription from backend ────────────────────────────────────────
async function syncSubscriptionFromBackend() {
  try {
    const user = JSON.parse(localStorage.getItem('ms_user') || 'null');
    if (!user?.email) return;
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (!token) return;

    const res = await fetch(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      credentials: 'include',
    });
    if (!res.ok) return;

    const backend = await res.json();
    if (backend.is_paid || backend.has_free_access || backend.has_full_package) {
      const sub = { plan: 'pro', status: 'active', expiresAt: backend.subscription_end || null, billingCycle: 'monthly' };
      if (!user.subscription || user.subscription.plan !== 'pro') {
        user.subscription = sub;
        localStorage.setItem('ms_user', JSON.stringify(user));
        window.dispatchEvent(new Event('storage'));
      }
    } else if (user.subscription?.plan === 'pro') {
      user.subscription = null;
      localStorage.setItem('ms_user', JSON.stringify(user));
      window.dispatchEvent(new Event('storage'));
    }
  } catch (err) {
    console.warn('Subscription sync skipped:', err.message);
  }
}

// ─── App ────────────────────────────────────────────────────────────────────
export default function App() {
  useEffect(() => {
    syncSubscriptionFromBackend();
    checkRedirectResult().catch(() => {});
  }, []);

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
            <ToastContainer />
          </ThemeProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}
