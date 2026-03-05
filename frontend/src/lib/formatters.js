/**
 * lib/formatters.js — Number, currency, percent, and volume formatters
 * All financial numbers rendered with font-mono (JetBrains Mono).
 * Import these instead of writing ad-hoc formatting.
 */

// ─── Indian currency ────────────────────────────────────────────────────────
export function formatINR(value, { showSign = false, compact = false, decimals = 2 } = {}) {
  if (value == null || isNaN(value)) return '₹0';
  const abs = Math.abs(value);
  const sign = value >= 0 ? (showSign ? '+' : '') : '-';

  if (compact) {
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)}Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)}L`;
    if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  }

  return `${sign}₹${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

// ─── Generic number ─────────────────────────────────────────────────────────
export function formatNumber(value, { showSign = false, compact = false, decimals = 2 } = {}) {
  if (value == null || isNaN(value)) return '0';
  const abs = Math.abs(value);
  const sign = value >= 0 ? (showSign ? '+' : '') : '-';

  if (compact) {
    if (abs >= 1e7) return `${sign}${(abs / 1e7).toFixed(2)}Cr`;
    if (abs >= 1e5) return `${sign}${(abs / 1e5).toFixed(2)}L`;
    if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K`;
  }

  return `${sign}${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

// ─── Percentage ─────────────────────────────────────────────────────────────
export function formatPercent(value, { showSign = true, decimals = 2 } = {}) {
  if (value == null || isNaN(value)) return '0%';
  const sign = value >= 0 ? (showSign ? '+' : '') : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

// ─── Volume (Indian notation) ───────────────────────────────────────────────
export function formatVolume(value) {
  if (!value || isNaN(value)) return '0';
  if (value >= 1e7) return `${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `${(value / 1e5).toFixed(2)} L`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)} K`;
  return value.toLocaleString('en-IN');
}

// ─── Color helpers (green/red) ──────────────────────────────────────────────
export function getChangeColor(value) {
  if (value > 0) return 'text-bullish';
  if (value < 0) return 'text-bearish';
  return 'text-muted-foreground';
}

export function getChangeBg(value) {
  if (value > 0) return 'bg-bullish/10';
  if (value < 0) return 'bg-bearish/10';
  return 'bg-secondary';
}

// ─── Market session check (IST) ────────────────────────────────────────────
export function isMarketHours() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  const day = ist.getDay();
  if (day === 0 || day === 6) return false;
  const t = ist.getHours() * 60 + ist.getMinutes();
  return t >= 555 && t <= 930; // 9:15 – 15:30
}

export function getMarketSession() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  const day = ist.getDay();
  const t = ist.getHours() * 60 + ist.getMinutes();

  if (day === 0 || day === 6) return 'closed';
  if (t < 555) return 'pre-market';
  if (t <= 930) return 'open';
  return 'closed';
}
