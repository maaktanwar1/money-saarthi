// ═══════════════════════════════════════════
// API Client — all requests go through here
// ═══════════════════════════════════════════

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface FetchOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {} } = options;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new Error(`API ${method} ${endpoint} failed: ${res.status}`);
  }

  return res.json();
}

// ── Scanners ────────────────────────────────
export const scannerApi = {
  getDayGainers: (limit = 30, sector?: string) =>
    apiFetch(`/api/scanners/day-gainers?limit=${limit}${sector ? `&sector=${sector}` : ""}`),
  getDayLosers: (limit = 30, sector?: string) =>
    apiFetch(`/api/scanners/day-losers?limit=${limit}${sector ? `&sector=${sector}` : ""}`),
  getHighVolume: (limit = 30, minRatio = 1.5) =>
    apiFetch(`/api/scanners/high-volume?limit=${limit}&min_ratio=${minRatio}`),
  getSwing: (limit = 20, signalType?: string) =>
    apiFetch(`/api/scanners/swing?limit=${limit}${signalType ? `&signal_type=${signalType}` : ""}`),
  getSectorRotation: () => apiFetch("/api/scanners/sector-rotation"),
};

// ── Tools ───────────────────────────────────
export const toolsApi = {
  calculateFuturesMargin: (data: {
    symbol: string;
    ltp: number;
    action: string;
    sector?: string;
  }) => apiFetch("/api/tools/margin/futures", { method: "POST", body: data }),
  calculateOptionsMargin: (data: {
    symbol: string;
    ltp: number;
    strike: number;
    option_type: string;
    action: string;
    premium: number;
    sector?: string;
  }) => apiFetch("/api/tools/margin/options", { method: "POST", body: data }),
  getOptionChain: (symbol: string, expiry: string) =>
    apiFetch(`/api/tools/option-chain?symbol=${symbol}&expiry=${expiry}`),
};

// ── Content ─────────────────────────────────
export const contentApi = {
  getCourses: () => apiFetch("/api/content/courses"),
  getCourse: (slug: string) => apiFetch(`/api/content/courses/${slug}`),
  getNews: () => apiFetch("/api/content/news"),
  getCalendar: () => apiFetch("/api/content/calendar"),
};

// ── AI ──────────────────────────────────────
export const aiApi = {
  getMood: () => apiFetch("/api/ai/mood"),
  getInsight: (symbol: string) => apiFetch(`/api/ai/scanner-insight/${symbol}`),
};

// ── Tokens ──────────────────────────────────
export const tokenApi = {
  getBalance: () => apiFetch("/api/tokens/balance"),
  getUsage: () => apiFetch("/api/tokens/usage"),
};

// ── Auth ────────────────────────────────────
export const authApi = {
  me: () => apiFetch("/api/auth/me"),
  logout: () => apiFetch("/api/auth/logout", { method: "POST" }),
};
