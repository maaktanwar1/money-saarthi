// ═══════════════════════════════════════════
// Constants
// ═══════════════════════════════════════════

export const SITE_NAME = "Money Saarthi";
export const SITE_DESCRIPTION = "F&O Trading Companion for Indian Stock Market";
export const SITE_URL = "https://moneysaarthi.in";

export const SCANNER_REFRESH_MS = 30_000; // 30s auto-refresh
export const MARKET_STATS_REFRESH_MS = 10_000; // 10s

export const TIERS = {
  free: {
    name: "Free",
    price: 0,
    tokens: 50,
    features: [
      "50 tokens/day",
      "3 scanners",
      "Dashboard",
      "Watchlist (10 stocks)",
      "1 course (Price Action)",
    ],
  },
  pro: {
    name: "Pro",
    price: 499,
    tokens: 500,
    features: [
      "500 tokens/day",
      "5 scanners",
      "Dashboard",
      "Watchlist (50 stocks)",
      "All courses",
      "AI Market Mood",
      "Strategy Builder",
      "OI Heatmap",
    ],
  },
  premium: {
    name: "Premium",
    price: 999,
    tokens: 2000,
    features: [
      "2000 tokens/day",
      "5 scanners",
      "Dashboard",
      "Watchlist (unlimited)",
      "All courses",
      "AI Market Mood",
      "Strategy Builder",
      "OI Heatmap",
      "AI Strategy Recommender",
      "AI Scanner Intelligence",
      "WhatsApp/Telegram Alerts",
      "API Access",
    ],
  },
};

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  {
    label: "Scanners",
    icon: "ScanSearch",
    children: [
      { label: "Day Gainers", href: "/scanners/gainers" },
      { label: "Day Losers", href: "/scanners/losers" },
      { label: "High Volume", href: "/scanners/high-volume" },
      { label: "Swing Signals", href: "/scanners/swing" },
      { label: "Sector Rotation", href: "/scanners/sectors" },
    ],
  },
  {
    label: "Tools",
    icon: "Wrench",
    children: [
      { label: "Margin Calculator", href: "/tools/margin-calculator" },
      { label: "Strategy Builder", href: "/tools/strategy-builder" },
      { label: "OI Heatmap", href: "/tools/oi-heatmap" },
    ],
  },
  { label: "Watchlist", href: "/watchlist", icon: "Star" },
  { label: "Learn", href: "/learn", icon: "GraduationCap" },
  { label: "Pricing", href: "/pricing", icon: "CreditCard" },
];
