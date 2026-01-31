import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  TrendingUp, Calculator, List, PieChart, BookOpen, 
  Crown, Zap, Target, Moon, Sun, Plus, X, RefreshCw,
  LogOut, User, BarChart3, Activity, Newspaper, Calendar,
  Bitcoin, Shield, Lock, Cpu, Layers, GitBranch, Gauge,
  TrendingDown, Play, Pause, Settings, DollarSign, Clock, Sparkles
} from "lucide-react";
import MoneySaarthiLogo from "../components/MoneySaarthiLogo";
import MarketTicker from "../components/MarketTicker";
import AdvancedStockChart from "../components/AdvancedStockChart";
import FNOBySector from "../components/FNOBySector";
import CryptoSection from "../components/CryptoSection";
import MarketNews from "../components/MarketNews";
import MarketCalendar from "../components/MarketCalendar";
import { useTheme } from "../components/ThemeProvider";
// Performance: Import enhanced hooks with Zustand sync
import { 
  useAllScannersQuery,
  usePositionalBuildups,
  useMarketStats,
  useFnoStocks,
  useSectorInsights
} from "../hooks/useScannerDataEnhanced";
// Performance: Import skeleton loaders
import { 
  CardSkeleton, 
  StatsCardSkeleton, 
  DashboardSkeleton,
  StockListSkeleton 
} from "../components/skeletons";
// Performance: Import VirtualList for large lists
import { VirtualList } from "../components/VirtualList";
// Performance: Use data store for visibility management
import useDataStore from "../store/useDataStore";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, isDark } = useTheme();
  
  const [user, setUser] = useState(location.state?.user || null);
  const [showProfileForm, setShowProfileForm] = useState(location.state?.showProfileForm || false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  
  // Profile form state
  const [phone, setPhone] = useState("");
  const [tradingExperience, setTradingExperience] = useState("Beginner");
  const [yearsTrading, setYearsTrading] = useState(0);
  const [preferredStyle, setPreferredStyle] = useState("Intraday");
  
  // Buildup type for positional scanner
  const [buildupType, setBuildupType] = useState("long_buildup");
  
  // NSE Live Data (still direct fetch - can be migrated later)
  const [nseSectorPerformance, setNseSectorPerformance] = useState([]);
  const [nseGainersLosers, setNseGainersLosers] = useState({ gainers: [], losers: [] });
  const [nse52WeekData, setNse52WeekData] = useState({ near_52_week_high: [], near_52_week_low: [] });
  const [marketStatus, setMarketStatus] = useState(null);
  
  // UI state
  const [marginResult, setMarginResult] = useState(null);
  const [darkMode, setDarkMode] = useState(isDark);
  const [showAddSymbol, setShowAddSymbol] = useState(false);
  const [newSymbol, setNewSymbol] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeSection, setActiveSection] = useState('scanners');
  const [selectedStock, setSelectedStock] = useState(null);
  
  // Performance: Get visibility state from store
  const isTabVisible = useDataStore(state => state.ui.isTabVisible);

  // ============ PERFORMANCE: Use React Query hooks with Zustand sync ============
  
  // Market Stats hook
  const { 
    data: marketStats, 
    isLoading: marketStatsLoading 
  } = useMarketStats({ 
    autoRefresh: autoRefresh && isTabVisible 
  });
  
  // All scanners combined hook (7 scanners in one)
  const {
    dayGainers,
    dayLosers,
    swingScanner,
    optionApex,
    highVolume,
    sectorRotation,
    isLoading: scannersLoading,
    isFetching: scannersFetching,
    refetchAll
  } = useAllScannersQuery({ 
    enabled: !showProfileForm && autoRefresh && isTabVisible 
  });
  
  // Positional buildups with dynamic type
  const { 
    data: positionalBuildups = [], 
    isLoading: buildupsLoading 
  } = usePositionalBuildups(buildupType, { 
    enabled: !showProfileForm && autoRefresh && isTabVisible 
  });
  
  // FNO stocks list
  const { 
    data: fnoStocks = [], 
    isLoading: fnoLoading 
  } = useFnoStocks({ 
    enabled: !showProfileForm 
  });
  
  // Sector insights
  const { 
    data: sectorInsights = [], 
    isLoading: sectorInsightsLoading 
  } = useSectorInsights({ 
    enabled: !showProfileForm 
  });
  
  // Watchlist (still direct fetch for auth)
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  
  // Combined loading state
  const loading = scannersLoading && marketStatsLoading;
  const refreshing = scannersFetching;

  // Sync darkMode with theme
  useEffect(() => {
    setDarkMode(isDark);
  }, [isDark]);

  // Check subscription status
  useEffect(() => {
    const checkSubscription = async () => {
      try {
        // First check localStorage for quick access check
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          // Admins and users with free access always have access
          if (parsedUser.is_admin || parsedUser.has_free_access || parsedUser.is_paid) {
            setAccessDenied(false);
            return;
          }
        }
        
        const response = await axios.get(`${API}/user/subscription`, { withCredentials: true });
        setSubscriptionStatus(response.data);
        if (!response.data.has_access) {
          setAccessDenied(true);
        }
      } catch (error) {
        console.error("Error checking subscription:", error);
        // Only deny access for explicit 402 Payment Required
        if (error.response?.status === 402) {
          setAccessDenied(true);
        }
        // 401 Unauthorized - user not logged in, redirect to login handled elsewhere
      }
    };
    checkSubscription();
  }, []);

  // Performance: Manual refetch all scanners (uses React Query under the hood)
  const handleRefresh = useCallback(() => {
    refetchAll();
    fetchWatchlist();
    fetchNSEData();
  }, [refetchAll]);
  
  // Fetch watchlist (needs auth cookies)
  const fetchWatchlist = useCallback(async () => {
    try {
      setWatchlistLoading(true);
      const response = await axios.get(`${API}/watchlist`, { withCredentials: true });
      setWatchlist(response.data || []);
    } catch (error) {
      console.error("Error fetching watchlist:", error);
      setWatchlist([]);
    } finally {
      setWatchlistLoading(false);
    }
  }, []);
  
  // Fetch NSE live data (still direct - could migrate to hook later)
  const fetchNSEData = useCallback(async () => {
    try {
      const [sectorPerf, gainersLosers, week52, status] = await Promise.all([
        axios.get(`${API}/nse/sector-performance`).catch(() => ({ data: { sectors: [] } })),
        axios.get(`${API}/nse/gainers-losers`).catch(() => ({ data: { gainers: [], losers: [] } })),
        axios.get(`${API}/nse/52week-high-low?index=NIFTY%20500`).catch(() => ({ data: { near_52_week_high: [], near_52_week_low: [] } })),
        axios.get(`${API}/nse/market-status`).catch(() => ({ data: null }))
      ]);
      
      setNseSectorPerformance(sectorPerf.data.sectors || []);
      setNseGainersLosers(gainersLosers.data || { gainers: [], losers: [] });
      setNse52WeekData(week52.data || { near_52_week_high: [], near_52_week_low: [] });
      setMarketStatus(status.data);
    } catch (error) {
      console.error("Error fetching NSE data:", error);
    }
  }, []);

  // Initial data fetch - watchlist and NSE data only (scanners handled by hooks)
  useEffect(() => {
    if (!showProfileForm) {
      fetchWatchlist();
      fetchNSEData();
    }
  }, [showProfileForm, fetchWatchlist, fetchNSEData]);

  // Note: Auto-refresh now handled by React Query refetchInterval in hooks
  // Note: Buildup type changes trigger automatic refetch via hook dependency

  // Calculate margin
  const calculateMargin = async () => {
    try {
      const response = await axios.post(`${API}/margin-calculator`, {
        stock: "NIFTY",
        lots: 1,
        price: 24156
      });
      setMarginResult(response.data);
    } catch (error) {
      console.error("Error calculating margin:", error);
    }
  };

  // Add to watchlist
  const addToWatchlist = async () => {
    if (!newSymbol.trim()) return;
    
    try {
      await axios.post(`${API}/watchlist`, 
        { symbol: newSymbol.toUpperCase() },
        { withCredentials: true }
      );
      setNewSymbol("");
      setShowAddSymbol(false);
      fetchWatchlist(); // Only refetch watchlist, not all data
    } catch (error) {
      console.error("Error adding to watchlist:", error);
      alert("Could not add symbol. Please check if it's a valid F&O stock.");
    }
  };

  // Remove from watchlist
  const removeFromWatchlist = async (itemId) => {
    try {
      await axios.delete(`${API}/watchlist/${itemId}`, { withCredentials: true });
      fetchWatchlist(); // Only refetch watchlist, not all data
    } catch (error) {
      console.error("Error removing from watchlist:", error);
    }
  };

  // Submit profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.put(
        `${API}/auth/profile`,
        {
          phone,
          trading_experience: tradingExperience,
          years_trading: parseInt(yearsTrading),
          preferred_style: preferredStyle
        },
        { withCredentials: true }
      );
      
      setUser(response.data);
      setShowProfileForm(false);
      // Profile updated - hooks will start fetching automatically
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      navigate('/login');
    } catch (error) {
      console.error("Logout error:", error);
      navigate('/login');
    }
  };

  // Handle stock click for chart
  const handleStockClick = (symbol) => {
    setSelectedStock(symbol);
  };

  useEffect(() => {
    if (!showProfileForm) {
      calculateMargin();
    }
  }, [showProfileForm]);

  // Access Denied Screen - Show when user doesn't have paid access
  if (accessDenied) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
            <Lock className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Premium Access Required</h1>
          <p className="text-gray-400 mb-8">
            This content is available for premium subscribers only. 
            Purchase a subscription to unlock all features.
          </p>
          <div className="space-y-4">
            <Link to="/pricing">
              <button className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold py-4 px-8 rounded-xl hover:scale-105 transition-all">
                View Pricing Plans
              </button>
            </Link>
            <button 
              onClick={handleLogout}
              className="w-full bg-white/10 text-white font-bold py-4 px-8 rounded-xl hover:bg-white/20 transition-all"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Profile Form
  if (showProfileForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-8 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20">
          <h2 className="text-3xl font-bold mb-6 text-center">Complete Your Profile</h2>
          <p className="text-gray-300 mb-8 text-center">Help us personalize your trading experience</p>
          
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="+91 9876543210"
                className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400"
                data-testid="phone-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Trading Experience Level</label>
              <select
                value={tradingExperience}
                onChange={(e) => setTradingExperience(e.target.value)}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
                data-testid="experience-select"
              >
                <option value="Beginner">Beginner (0-1 years)</option>
                <option value="Intermediate">Intermediate (1-3 years)</option>
                <option value="Advanced">Advanced (3-5 years)</option>
                <option value="Expert">Expert (5+ years)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Years of Trading</label>
              <input
                type="number"
                value={yearsTrading}
                onChange={(e) => setYearsTrading(e.target.value)}
                min="0"
                max="50"
                required
                className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
                data-testid="years-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Preferred Trading Style</label>
              <select
                value={preferredStyle}
                onChange={(e) => setPreferredStyle(e.target.value)}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
                data-testid="style-select"
              >
                <option value="Intraday">Intraday Trading</option>
                <option value="Swing">Swing Trading</option>
                <option value="Both">Both Intraday & Swing</option>
                <option value="Positional">Positional Trading</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:scale-105 transition-all"
              data-testid="profile-submit"
            >
              Complete Setup & Continue
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) {
    // Performance: Use skeleton loader instead of blank screen
    return <DashboardSkeleton darkMode={isDark} />;
  }

  // Emergent animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Ambient Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-72 h-72 bg-fuchsia-600/10 rounded-full blur-3xl" />
      </div>
      
      {/* Live Market Ticker */}
      <MarketTicker darkMode={true} />
      
      <motion.div 
        className="relative min-h-screen p-4 md:p-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        
        {/* HEADER - Emergent Glass */}
        <motion.div 
          variants={itemVariants}
          className="backdrop-blur-2xl bg-black/40 border border-white/[0.08] p-5 md:p-6 mb-6 rounded-2xl shadow-2xl shadow-black/20"
        >
          <div className="flex flex-row items-center justify-between gap-4 md:gap-6">
            <div className="flex items-center space-x-3 md:space-x-4">
              <MoneySaarthiLogo size="md" showText={true} />
              {/* Performance: Show background refresh indicator */}
              {refreshing && (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-xs px-3 py-1 bg-violet-500/20 text-violet-400 rounded-full border border-violet-500/30 flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  Syncing...
                </motion.span>
              )}
            </div>
            <div className="flex items-center space-x-2 md:space-x-3 flex-wrap justify-center">
              {user && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/[0.08] rounded-xl">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{user.name}</span>
                </div>
              )}
              <motion.button
                onClick={handleRefresh}
                disabled={refreshing}
                whileTap={{ scale: 0.92 }}
                className={`p-2.5 bg-white/5 hover:bg-white/10 border border-white/[0.08] rounded-xl transition-all ${refreshing ? 'animate-spin opacity-50' : ''}`}
                data-testid="refresh-button"
              >
                <RefreshCw className="w-5 h-5 text-zinc-400" />
              </motion.button>
              <Link to="/courses">
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-2.5 px-5 rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Courses</span>
                </motion.button>
              </Link>
              <Link to="/pricing">
                <motion.button 
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold py-2.5 px-5 rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2"
                >
                  <Crown className="w-4 h-4" />
                  <span className="hidden sm:inline">Pro</span>
                </motion.button>
              </Link>
              {subscriptionStatus?.is_admin && (
                <Link to="/admin">
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold py-2.5 px-5 rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all flex items-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </motion.button>
                </Link>
              )}
              <motion.button
                onClick={handleLogout}
                whileTap={{ scale: 0.95 }}
                className="bg-white/5 hover:bg-red-500/20 border border-white/[0.08] hover:border-red-500/30 text-zinc-400 hover:text-red-400 font-medium py-2.5 px-5 rounded-xl transition-all flex items-center gap-2"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* NAVIGATION TABS - Emergent */}
        <motion.div variants={itemVariants} className="flex flex-wrap gap-2 md:gap-3 mb-6 mobile-nav-tabs">
          {[
            { id: 'scanners', label: 'Scanners', icon: BarChart3 },
            { id: 'algo', label: 'Algo Trading', icon: Cpu },
            { id: 'nselive', label: 'NSE Live', icon: Activity },
            { id: 'sectors', label: 'F&O by Sector', icon: PieChart },
            { id: 'crypto', label: 'Crypto', icon: Bitcoin },
            { id: 'news', label: 'News', icon: Newspaper },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
          ].map(tab => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              whileTap={{ scale: 0.95 }}
              className={`px-4 md:px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 mobile-nav-tab ${
                activeSection === tab.id
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                  : 'bg-white/5 hover:bg-white/10 border border-white/[0.08] text-zinc-400 hover:text-white'
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-sm">{tab.label}</span>
            </motion.button>
          ))}
        </motion.div>

        {/* MARKET STATS - Emergent */}
        {marketStats && (
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-6 mobile-stats-grid" data-testid="market-stats">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl cursor-pointer transition-all hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/10 mobile-stat-card" 
              onClick={() => handleStockClick('NIFTY')}
            >
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1 mobile-stat-label">NIFTY 50</p>
              <p className="text-2xl font-bold text-white tracking-tight mobile-stat-value">{marketStats.nifty.price}</p>
              <span className={`text-sm font-medium mobile-stat-change ${marketStats.nifty.change.includes('+') ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketStats.nifty.change}
              </span>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl cursor-pointer transition-all hover:border-red-500/30 hover:shadow-lg hover:shadow-red-500/10 mobile-stat-card" 
              onClick={() => handleStockClick('BANKNIFTY')}
            >
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1 mobile-stat-label">BANK NIFTY</p>
              <p className="text-2xl font-bold text-white tracking-tight mobile-stat-value">{marketStats.banknifty.price}</p>
              <span className={`text-sm font-medium mobile-stat-change ${marketStats.banknifty.change.includes('+') ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketStats.banknifty.change}
              </span>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl cursor-pointer transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 mobile-stat-card" 
              onClick={() => handleStockClick('SENSEX')}
            >
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1 mobile-stat-label">SENSEX</p>
              <p className="text-2xl font-bold text-white tracking-tight mobile-stat-value">{marketStats.sensex?.price || '75,000'}</p>
              <span className={`text-sm font-medium mobile-stat-change ${marketStats.sensex?.change?.includes('+') ? 'text-emerald-400' : 'text-red-400'}`}>
                {marketStats.sensex?.change || '+0.5%'}
              </span>
            </motion.div>
          </motion.div>
        )}

        {/* SCANNERS SECTION - Emergent */}
        {activeSection === 'scanners' && (
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6"
          >
            
            {/* DAY GAINERS */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-amber-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-amber-500/20 rounded-lg">
                  <Zap className="w-5 h-5 text-amber-400" />
                </div>
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Day Gainers F&O</span>
              </h3>
              <div className="space-y-2">
                {dayGainers.length > 0 ? dayGainers.slice(0, 4).map((stock, idx) => (
                  <motion.div 
                    key={idx}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="bg-white/5 hover:bg-white/10 border border-white/[0.05] p-3 rounded-xl cursor-pointer transition-all mobile-stock-card"
                    onClick={() => handleStockClick(stock.symbol)}
                  >
                    <div className="flex justify-between items-center mobile-stock-content">
                      <div>
                        <p className="font-semibold text-white mobile-symbol">{stock.symbol}</p>
                        <p className="text-zinc-500 text-xs mobile-subtext">Vol: {stock.volume} | OI: {stock.oi_change}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-white mobile-price">{stock.price}</p>
                        <p className="text-emerald-400 font-medium text-sm mobile-change">{stock.change}</p>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <p className="text-zinc-500 text-center py-6 text-sm">Loading gainers...</p>
                )}
              </div>
            </div>

            {/* DAY LOSERS - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-red-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <TrendingDown className="w-5 h-5 text-red-400" />
                </div>
                <span className="bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">Day Losers F&O</span>
              </h3>
              <div className="space-y-2">
                {dayLosers.length > 0 ? dayLosers.slice(0, 4).map((stock, idx) => (
                  <motion.div 
                    key={idx}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="bg-white/5 hover:bg-white/10 border border-white/[0.05] p-3 rounded-xl cursor-pointer transition-all mobile-stock-card"
                    onClick={() => handleStockClick(stock.symbol)}
                  >
                    <div className="flex justify-between items-center mobile-stock-content">
                      <div>
                        <p className="font-semibold text-white mobile-symbol">{stock.symbol}</p>
                        <p className="text-zinc-500 text-xs mobile-subtext">Vol: {stock.volume} | OI: {stock.oi_change}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-white mobile-price">{stock.price}</p>
                        <p className="text-red-400 font-medium text-sm mobile-change">{stock.change}</p>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <p className="text-zinc-500 text-center py-6 text-sm">No losers today!</p>
                )}
              </div>
            </div>

            {/* HIGH VOLUME - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-orange-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-orange-500/20 rounded-lg">
                  <Activity className="w-5 h-5 text-orange-400" />
                </div>
                <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">High Volume Auto</span>
              </h3>
              <div className="space-y-2">
                {highVolume.length > 0 ? highVolume.map((stock, idx) => (
                  <motion.div 
                    key={idx}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="bg-white/5 hover:bg-white/10 border border-white/[0.05] p-3 rounded-xl cursor-pointer transition-all mobile-stock-card"
                    onClick={() => handleStockClick(stock.symbol)}
                  >
                    <div className="flex justify-between items-center mobile-stock-content">
                      <div>
                        <p className="font-semibold text-white mobile-symbol">{stock.symbol}</p>
                        <p className="text-zinc-500 text-xs mobile-subtext">
                          Vol: {stock.volume} ({stock.volume_ratio})
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-white mobile-price">{stock.price}</p>
                        <p className={`text-xs font-semibold px-2 py-0.5 rounded-full mobile-change ${
                          stock.signal === "STRONG BUY" ? "bg-emerald-500/20 text-emerald-400" : 
                          stock.signal === "BUY" ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"
                        }`}>
                          {stock.signal}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <p className="text-zinc-500 text-center py-6 text-sm">Scanning...</p>
                )}
              </div>
            </div>

            {/* SWING SCANNER - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-emerald-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Swing Scanner</span>
              </h3>
              <div className="space-y-2">
                {swingScanner.length > 0 ? swingScanner.map((stock, idx) => (
                  <motion.div 
                    key={idx}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="bg-white/5 hover:bg-white/10 border border-white/[0.05] p-3 rounded-xl cursor-pointer transition-all mobile-stock-card"
                    onClick={() => handleStockClick(stock.symbol)}
                  >
                    <div className="flex justify-between items-center mobile-stock-content">
                      <div>
                        <p className="font-semibold text-white mobile-symbol">{stock.symbol}</p>
                        <p className="text-emerald-400 text-xs mobile-subtext">{stock.signal} • Target: {stock.target}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-white mobile-price">{stock.price}</p>
                        <p className="text-emerald-400 font-medium text-sm mobile-change">{stock.change}</p>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <p className="text-zinc-500 text-center py-6 text-sm">No swing opportunities</p>
                )}
              </div>
            </div>

            {/* OPTION APEX - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-pink-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-pink-500/20 rounded-lg">
                  <Target className="w-5 h-5 text-pink-400" />
                </div>
                <span className="bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">Option Apex</span>
              </h3>
              <div className="space-y-2">
                {optionApex.map((option, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/[0.05] p-3 rounded-xl mobile-stock-card">
                    <div className="flex justify-between items-center mobile-stock-content">
                      <div>
                        <p className="font-semibold text-white mobile-symbol">{option.symbol}</p>
                        <p className="text-zinc-500 text-xs mobile-subtext">OI: {option.oi} • {option.change}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-white mobile-price">{option.premium}</p>
                        <p className={`text-xs font-semibold px-2 py-0.5 rounded-full mobile-change ${option.signal === 'LONG' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{option.signal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTOR ROTATION - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-violet-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-violet-500/20 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-violet-400" />
                </div>
                <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">Sector Rotation</span>
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {sectorRotation.map((sector, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/[0.05] p-3 rounded-xl text-center mobile-stock-card">
                    <p className="font-medium text-white text-sm mobile-symbol">{sector.name}</p>
                    <p className={`text-lg font-bold mt-1 mobile-price ${sector.change > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {sector.change > 0 ? '+' : ''}{sector.change}%
                    </p>
                    <p className="text-zinc-500 text-xs mobile-subtext">
                      {sector.trend}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* POSITIONAL BUILDUPS - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl lg:col-span-3 mobile-scanner-section hover:border-cyan-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <Target className="w-5 h-5 text-cyan-400" />
                </div>
                <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Positional Buildups</span>
              </h3>
              
              {/* Buildup Type Tabs - Emergent */}
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { type: "long_buildup", label: "Long Build Up", color: "from-emerald-500 to-teal-500" },
                  { type: "short_buildup", label: "Short Build Up", color: "from-red-500 to-pink-500" },
                  { type: "long_unwinding", label: "Long Unwinding", color: "from-orange-500 to-amber-500" },
                  { type: "short_covering", label: "Short Covering", color: "from-blue-500 to-cyan-500" }
                ].map(item => (
                  <motion.button
                    key={item.type}
                    onClick={() => setBuildupType(item.type)}
                    whileTap={{ scale: 0.95 }}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all text-sm mobile-nav-tab ${
                      buildupType === item.type
                        ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                        : "bg-white/5 hover:bg-white/10 border border-white/[0.08] text-zinc-400"
                    }`}
                  >
                    {item.label}
                  </motion.button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {positionalBuildups.length > 0 ? positionalBuildups.map((buildup, idx) => (
                  <motion.div 
                    key={idx}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="bg-white/5 hover:bg-white/10 border border-white/[0.05] p-3 rounded-xl cursor-pointer transition-all mobile-stock-card"
                    onClick={() => handleStockClick(buildup.symbol)}
                  >
                    <div className="flex justify-between items-start mb-2 mobile-stock-content">
                      <div>
                        <p className="font-semibold text-white mobile-symbol">{buildup.symbol}</p>
                        <p className="text-zinc-500 text-xs mobile-subtext">{buildup.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-white mobile-price">₹{buildup.price?.toFixed(2)}</p>
                        <p className={`text-sm font-medium mobile-change ${buildup.price_change > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {buildup.price_change > 0 ? '+' : ''}{buildup.price_change?.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-zinc-500 mobile-subtext">
                      <span>Vol: {buildup.volume}</span>
                      <span>OI: {buildup.oi_change}</span>
                    </div>
                  </motion.div>
                )) : (
                  <div className="col-span-4 text-center py-6">
                    <p className="text-zinc-500 text-sm">
                      No {buildupType.replace('_', ' ')} positions found
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* MARGIN CALCULATOR - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl lg:col-span-2 mobile-scanner-section hover:border-emerald-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 mobile-section-header">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <Calculator className="w-5 h-5 text-emerald-400" />
                </div>
                <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">FNO Margin Calculator</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <select className="p-3 bg-white/5 border border-white/[0.08] rounded-xl text-white text-sm focus:border-violet-500/50 focus:outline-none">
                  <option value="nifty">NIFTY (65 lots)</option>
                  <option value="banknifty">BANKNIFTY (30 lots)</option>
                  <option value="finnifty">FINNIFTY (60 lots)</option>
                  <option value="reliance">RELIANCE (250)</option>
                </select>
                <input 
                  type="number" 
                  defaultValue="24156" 
                  className="p-3 bg-white/5 border border-white/[0.08] rounded-xl text-white text-sm focus:border-violet-500/50 focus:outline-none"
                />
                <motion.button 
                  onClick={calculateMargin}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold py-3 px-4 rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all text-sm mobile-btn"
                >
                  Calculate
                </motion.button>
              </div>
              {marginResult && (
                <div className="text-2xl font-bold text-emerald-400 text-center p-5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 mobile-stat-value">
                  ₹{marginResult.total_margin.toLocaleString('en-IN')}
                  <p className="text-zinc-500 text-xs mt-2 mobile-subtext">
                    Contract Value: ₹{marginResult.contract_value.toLocaleString('en-IN')}
                  </p>
                </div>
              )}
            </div>

            {/* WATCHLIST - Emergent */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-amber-500/20 transition-all">
              <h3 className="text-lg font-semibold mb-4 flex items-center justify-between mobile-section-header">
                <span className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/20 rounded-lg">
                    <List className="w-5 h-5 text-amber-400" />
                  </div>
                  <span className="bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent">Watchlist</span>
                </span>
                <motion.button 
                  onClick={() => setShowAddSymbol(!showAddSymbol)}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 bg-white/5 hover:bg-white/10 border border-white/[0.08] rounded-lg transition-all mobile-btn-icon"
                >
                  <Plus className="w-4 h-4 text-zinc-400" />
                </motion.button>
              </h3>
              
              {showAddSymbol && (
                <div className="mb-3 flex gap-2">
                  <input
                    type="text"
                    value={newSymbol}
                    onChange={(e) => setNewSymbol(e.target.value)}
                    placeholder="Enter symbol (e.g., RELIANCE)"
                    className="flex-1 p-2.5 bg-white/5 border border-white/[0.08] rounded-xl text-white text-sm placeholder-zinc-500 focus:border-violet-500/50 focus:outline-none"
                  />
                  <motion.button
                    onClick={addToWatchlist}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium py-2.5 px-4 rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all text-sm mobile-btn"
                  >
                    Add
                  </motion.button>
                </div>
              )}

              <div className="space-y-2">
                {watchlist.slice(0, 5).map((item) => (
                  <motion.div 
                    key={item.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="bg-white/5 hover:bg-white/10 border border-white/[0.05] p-3 rounded-xl flex justify-between items-center cursor-pointer transition-all mobile-stock-card"
                    onClick={() => handleStockClick(item.symbol)}
                  >
                    <div>
                      <p className="font-semibold text-white mobile-symbol">{item.symbol}</p>
                      <p className={`font-medium text-sm mobile-change ${item.change?.includes('+') ? 'text-emerald-400' : 'text-red-400'}`}>{item.change}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-white mobile-price">{item.price}</p>
                      <motion.button
                        onClick={(e) => { e.stopPropagation(); removeFromWatchlist(item.id); }}
                        whileTap={{ scale: 0.9 }}
                        className="p-1.5 hover:bg-red-500/20 rounded-lg transition-all mobile-btn-icon"
                      >
                        <X className="w-4 h-4 text-red-400" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
                {watchlist.length === 0 && (
                  <p className="text-zinc-500 text-center py-6 text-sm">No items in watchlist</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* F&O BY SECTOR SECTION */}
        {activeSection === 'sectors' && (
          <FNOBySector darkMode={darkMode} onStockClick={handleStockClick} />
        )}

        {/* ========== ALGO TRADING SECTION - Emergent ========== */}
        {activeSection === 'algo' && (
          <motion.div variants={itemVariants} className="space-y-6">
            {/* Algo Trading Header */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/[0.08] p-5 rounded-2xl mobile-scanner-section hover:border-violet-500/20 transition-all">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                    <Cpu className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white mobile-section-header">Algo Trading Strategies</h2>
                    <p className="text-zinc-500 text-xs mobile-subtext">
                      Paper trading with ₹5L virtual capital • Learn before you earn
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-[10px] text-zinc-500 mobile-subtext">Paper P&L</p>
                    <p className="text-base font-bold text-emerald-400 mobile-stat-value">+₹47,892</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20">
                    <p className="text-[10px] text-zinc-500 mobile-subtext">Win Rate</p>
                    <p className="text-base font-bold text-violet-400 mobile-stat-value">78%</p>
                  </div>
                </div>
              </div>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-4 gap-4 mobile-stats-grid">
                <div className="p-3 rounded-xl bg-white/5 mobile-stat-card mobile-shadow">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-gray-400 mobile-subtext">Total Capital</span>
                  </div>
                  <p className="text-lg font-bold mobile-stat-value">₹5,00,000</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 mobile-stat-card mobile-shadow">
                  <div className="flex items-center gap-2 mb-1">
                    <GitBranch className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs text-gray-400 mobile-subtext">Active Strategies</span>
                  </div>
                  <p className="text-lg font-bold mobile-stat-value">5</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 mobile-stat-card mobile-shadow">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-4 h-4 text-amber-400" />
                    <span className="text-xs text-gray-400 mobile-subtext">Open Positions</span>
                  </div>
                  <p className="text-lg font-bold mobile-stat-value">12</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 mobile-stat-card mobile-shadow">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-pink-400" />
                    <span className="text-xs text-gray-400 mobile-subtext">Trades Today</span>
                  </div>
                  <p className="text-lg font-bold mobile-stat-value">3</p>
                </div>
              </div>
            </div>

            {/* Strategy Cards Grid */}
            <div className="grid grid-cols-3 gap-6">
              {/* Iron Condor Strategy Card */}
              <Link to="/strategies/iron-condor" className="block">
                <div className={`${darkMode ? 'glass-dark hover:bg-white/10' : 'glass-light hover:bg-gray-100'} p-6 rounded-2xl transition-all group cursor-pointer mobile-scanner-section mobile-shadow`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                      <Layers className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">Active</span>
                      <Play className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-cyan-400 transition-colors mobile-symbol">Iron Condor</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4 mobile-subtext`}>
                    Range-bound strategy with defined risk. Sells OTM puts & calls, buys protection.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/5 mobile-stat-card">
                      <p className="text-xs text-gray-500 mobile-subtext">Win Rate</p>
                      <p className="font-bold text-emerald-400 text-base mobile-stat-value">75%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5 mobile-stat-card">
                      <p className="text-xs text-gray-500 mobile-subtext">Paper P&L</p>
                      <p className="font-bold text-emerald-400 text-base mobile-stat-value">+₹9,950</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5 mobile-stat-card">
                      <p className="text-xs text-gray-500">Positions</p>
                      <p className="font-bold">3</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-600'}>Target: 5-8%/month</span>
                    <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">View Strategy →</span>
                  </div>
                </div>
              </Link>

              {/* Delta Neutral Strategy Card */}
              <Link to="/strategies/delta-neutral" className="block">
                <div className={`${darkMode ? 'glass-dark hover:bg-white/10' : 'glass-light hover:bg-gray-100'} p-6 rounded-2xl transition-all group cursor-pointer`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                      <Gauge className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">Active</span>
                      <Play className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-violet-400 transition-colors">Delta Neutral</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    Market-neutral options strategy. Profit from theta decay while hedging direction.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Win Rate</p>
                      <p className="font-bold text-emerald-400">79%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Paper P&L</p>
                      <p className="font-bold text-emerald-400">+₹13,630</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Positions</p>
                      <p className="font-bold">2</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-600'}>Delta: ~0</span>
                    <span className="text-violet-400 group-hover:translate-x-1 transition-transform">View Strategy →</span>
                  </div>
                </div>
              </Link>

              {/* Theta Decay Strategy Card */}
              <Link to="/strategies/theta-decay" className="block">
                <div className={`${darkMode ? 'glass-dark hover:bg-white/10' : 'glass-light hover:bg-gray-100'} p-6 rounded-2xl transition-all group cursor-pointer`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">Active</span>
                      <Play className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-amber-400 transition-colors">Theta Decay</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    Time decay premium selling. Strangles & straddles with weekly expiries.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Win Rate</p>
                      <p className="font-bold text-emerald-400">83%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Paper P&L</p>
                      <p className="font-bold text-emerald-400">+₹21,620</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Positions</p>
                      <p className="font-bold">3</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-600'}>Theta: ₹1,505/day</span>
                    <span className="text-amber-400 group-hover:translate-x-1 transition-transform">View Strategy →</span>
                  </div>
                </div>
              </Link>

              {/* Momentum Options Strategy Card */}
              <Link to="/strategies/momentum" className="block">
                <div className={`${darkMode ? 'glass-dark hover:bg-white/10' : 'glass-light hover:bg-gray-100'} p-6 rounded-2xl transition-all group cursor-pointer`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">Active</span>
                      <Play className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-emerald-400 transition-colors">Momentum Options</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    Buy ATM options on momentum breakouts. Ride trends with limited risk.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Win Rate</p>
                      <p className="font-bold text-emerald-400">67%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Paper P&L</p>
                      <p className="font-bold text-emerald-400">+₹12,672</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Signals</p>
                      <p className="font-bold">5</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-600'}>Avg Win: 2.5x</span>
                    <span className="text-emerald-400 group-hover:translate-x-1 transition-transform">View Strategy →</span>
                  </div>
                </div>
              </Link>

              {/* Wheel Strategy Card */}
              <Link to="/strategies/wheel" className="block">
                <div className={`${darkMode ? 'glass-dark hover:bg-white/10' : 'glass-light hover:bg-gray-100'} p-6 rounded-2xl transition-all group cursor-pointer`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
                      <RefreshCw className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">Active</span>
                      <Play className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-pink-400 transition-colors">Wheel Strategy</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    Sell cash-secured puts → Get assigned → Sell covered calls. Repeat cycle.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Win Rate</p>
                      <p className="font-bold text-emerald-400">85%</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Paper P&L</p>
                      <p className="font-bold text-emerald-400">+₹65,825</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Cycles</p>
                      <p className="font-bold">11</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-600'}>Monthly: 4.2%</span>
                    <span className="text-pink-400 group-hover:translate-x-1 transition-transform">View Strategy →</span>
                  </div>
                </div>
              </Link>

              {/* Stock Options Scanner Card */}
              <Link to="/strategies/scanner" className="block">
                <div className={`${darkMode ? 'glass-dark hover:bg-white/10' : 'glass-light hover:bg-gray-100'} p-6 rounded-2xl transition-all group cursor-pointer`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-medium">Scanner</span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">Stock Options Scanner</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                    Scan F&O stocks for high probability setups. Buildup, OI, volume analysis.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Stocks</p>
                      <p className="font-bold">185+</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Signals</p>
                      <p className="font-bold text-cyan-400">12</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-xs text-gray-500">Accuracy</p>
                      <p className="font-bold text-emerald-400">72%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-600'}>Real-time scan</span>
                    <span className="text-blue-400 group-hover:translate-x-1 transition-transform">Open Scanner →</span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Pre-Trade Analysis Tools */}
            <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-violet-400" />
                Pre-Trade Analysis Tools
              </h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                Always check these tools before taking any trade to ensure high probability setups
              </p>
              <div className="grid grid-cols-6 gap-4">
                <Link to="/tools/iv-skew" className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} transition-all text-center group`}>
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-cyan-400" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-cyan-400">IV Skew</p>
                  <p className="text-xs text-gray-500">Strike selection</p>
                </Link>
                
                <Link to="/tools/oi-compass" className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} transition-all text-center group`}>
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                    <Target className="w-5 h-5 text-emerald-400" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-emerald-400">OI Compass</p>
                  <p className="text-xs text-gray-500">Support/Resistance</p>
                </Link>
                
                <Link to="/tools/gex" className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} transition-all text-center group`}>
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-amber-500/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-amber-400" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-amber-400">GEX Analysis</p>
                  <p className="text-xs text-gray-500">Price magnets</p>
                </Link>
                
                <Link to="/tools/strategy-builder" className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} transition-all text-center group`}>
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-violet-500/20 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-violet-400" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-violet-400">Strategy Builder</p>
                  <p className="text-xs text-gray-500">Payoff analysis</p>
                </Link>
                
                <Link to="/option-chain" className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} transition-all text-center group`}>
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-pink-500/20 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-pink-400" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-pink-400">Option Chain</p>
                  <p className="text-xs text-gray-500">Live Greeks</p>
                </Link>
                
                <Link to="/tools/premium-pulse" className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} transition-all text-center group`}>
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-rose-500/20 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-rose-400" />
                  </div>
                  <p className="font-medium text-sm group-hover:text-rose-400">Premium Pulse</p>
                  <p className="text-xs text-gray-500">Premium flow</p>
                </Link>
              </div>
            </div>

            {/* Performance Chart */}
            <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Paper Trading Performance (Last 8 Weeks)
              </h3>
              <div className="h-48 flex items-end gap-2">
                {[
                  { week: 'W1', value: 8500 },
                  { week: 'W2', value: -3200 },
                  { week: 'W3', value: 12800 },
                  { week: 'W4', value: 5600 },
                  { week: 'W5', value: -1800 },
                  { week: 'W6', value: 9200 },
                  { week: 'W7', value: 4580 },
                  { week: 'W8', value: 7200 },
                ].map((item, idx) => {
                  const maxVal = 15000;
                  const height = Math.abs(item.value) / maxVal * 100;
                  const isPositive = item.value >= 0;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                      <div 
                        className={`w-full rounded-t-lg ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`}
                        style={{ height: `${Math.max(height, 10)}%` }}
                        title={`₹${item.value.toLocaleString()}`}
                      />
                      <span className="text-xs text-gray-500">{item.week}</span>
                      <span className={`text-xs font-medium ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? '+' : ''}{(item.value / 1000).toFixed(1)}K
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* NSE LIVE SECTION */}
        {activeSection === 'nselive' && (
          <div className="space-y-8">
            {/* Market Status Banner */}
            {marketStatus && (
              <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-4 rounded-xl flex items-center justify-between`}>
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${
                    marketStatus.markets?.some(m => m.market === 'Capital Market' && m.marketStatus === 'Open')
                      ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                  }`} />
                  <span className="font-bold">
                    Market: {marketStatus.markets?.find(m => m.market === 'Capital Market')?.marketStatus || 'Unknown'}
                  </span>
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                    {marketStatus.markets?.find(m => m.market === 'Capital Market')?.marketStatusMessage}
                  </span>
                </div>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {marketStatus.tradeDate}
                </span>
              </div>
            )}

            {/* NSE Sector Performance */}
            <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
              <h3 className="text-2xl font-bold mb-6 flex items-center text-blue-400">
                <PieChart className="w-7 h-7 mr-3" />
                NSE Sector Performance (Live)
              </h3>
              <div className="grid grid-cols-5 gap-4">
                {nseSectorPerformance.slice(0, 15).map((sector, idx) => (
                  <div 
                    key={idx} 
                    className={`${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} p-4 rounded-xl text-center transition-all`}
                  >
                    <p className="font-bold text-sm truncate" title={sector.index}>{sector.index?.replace('NIFTY ', '')}</p>
                    <p className={`text-xl font-bold mt-1 ${sector.percentChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {sector.percentChange >= 0 ? '+' : ''}{sector.percentChange?.toFixed(2)}%
                    </p>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {sector.last?.toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* NSE Top Gainers */}
              <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
                <h3 className="text-2xl font-bold mb-6 flex items-center text-green-400">
                  <TrendingUp className="w-7 h-7 mr-3" />
                  NSE Top Gainers (NIFTY 50)
                </h3>
                <div className="space-y-3">
                  {nseGainersLosers.gainers?.slice(0, 8).map((stock, idx) => (
                    <div 
                      key={idx} 
                      className={`${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} p-4 rounded-xl cursor-pointer transition-all`}
                      onClick={() => handleStockClick(stock.symbol)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-lg">{stock.symbol}</p>
                          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
                            Vol: {stock.totalTradedVolume?.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{stock.lastPrice?.toLocaleString('en-IN')}</p>
                          <p className="text-green-400 font-bold">+{stock.pChange?.toFixed(2)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!nseGainersLosers.gainers || nseGainersLosers.gainers.length === 0) && (
                    <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center py-8`}>Loading NSE data...</p>
                  )}
                </div>
              </div>

              {/* NSE Top Losers */}
              <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
                <h3 className="text-2xl font-bold mb-6 flex items-center text-red-400">
                  <TrendingUp className="w-7 h-7 mr-3 rotate-180" />
                  NSE Top Losers (NIFTY 50)
                </h3>
                <div className="space-y-3">
                  {nseGainersLosers.losers?.slice(0, 8).map((stock, idx) => (
                    <div 
                      key={idx} 
                      className={`${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} p-4 rounded-xl cursor-pointer transition-all`}
                      onClick={() => handleStockClick(stock.symbol)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-lg">{stock.symbol}</p>
                          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
                            Vol: {stock.totalTradedVolume?.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{stock.lastPrice?.toLocaleString('en-IN')}</p>
                          <p className="text-red-400 font-bold">{stock.pChange?.toFixed(2)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!nseGainersLosers.losers || nseGainersLosers.losers.length === 0) && (
                    <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center py-8`}>Loading NSE data...</p>
                  )}
                </div>
              </div>
            </div>

            {/* 52 Week High/Low */}
            <div className="grid grid-cols-2 gap-6">
              {/* Near 52-Week High */}
              <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
                <h3 className="text-2xl font-bold mb-6 flex items-center text-emerald-400">
                  <Target className="w-7 h-7 mr-3" />
                  Near 52-Week High
                  <span className="ml-2 text-sm font-normal text-gray-400">
                    ({nse52WeekData.total_near_high || 0} stocks)
                  </span>
                </h3>
                <div className="space-y-3">
                  {nse52WeekData.near_52_week_high?.slice(0, 6).map((stock, idx) => (
                    <div 
                      key={idx} 
                      className={`${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} p-4 rounded-xl cursor-pointer transition-all`}
                      onClick={() => handleStockClick(stock.symbol)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-lg">{stock.symbol}</p>
                          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
                            52W High: ₹{stock.yearHigh?.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{stock.lastPrice?.toLocaleString('en-IN')}</p>
                          <p className="text-emerald-400 text-sm font-medium">
                            {stock.nearWKH?.toFixed(1)}% away
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 w-full bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="bg-emerald-400 h-1.5 rounded-full" 
                          style={{ width: `${100 - (stock.nearWKH || 0)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {(!nse52WeekData.near_52_week_high || nse52WeekData.near_52_week_high.length === 0) && (
                    <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center py-8`}>Loading 52-week data...</p>
                  )}
                </div>
              </div>

              {/* Near 52-Week Low */}
              <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
                <h3 className="text-2xl font-bold mb-6 flex items-center text-orange-400">
                  <Target className="w-7 h-7 mr-3 rotate-180" />
                  Near 52-Week Low
                  <span className="ml-2 text-sm font-normal text-gray-400">
                    ({nse52WeekData.total_near_low || 0} stocks)
                  </span>
                </h3>
                <div className="space-y-3">
                  {nse52WeekData.near_52_week_low?.slice(0, 6).map((stock, idx) => (
                    <div 
                      key={idx} 
                      className={`${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} p-4 rounded-xl cursor-pointer transition-all`}
                      onClick={() => handleStockClick(stock.symbol)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-lg">{stock.symbol}</p>
                          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
                            52W Low: ₹{stock.yearLow?.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{stock.lastPrice?.toLocaleString('en-IN')}</p>
                          <p className="text-orange-400 text-sm font-medium">
                            {stock.nearWKL?.toFixed(1)}% above
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 w-full bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="bg-orange-400 h-1.5 rounded-full" 
                          style={{ width: `${stock.nearWKL || 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {(!nse52WeekData.near_52_week_low || nse52WeekData.near_52_week_low.length === 0) && (
                    <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center py-8`}>Loading 52-week data...</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CRYPTO SECTION */}
        {activeSection === 'crypto' && (
          <CryptoSection darkMode={darkMode} />
        )}

        {/* NEWS SECTION */}
        {activeSection === 'news' && (
          <MarketNews darkMode={darkMode} />
        )}

        {/* CALENDAR SECTION */}
        {activeSection === 'calendar' && (
          <MarketCalendar darkMode={darkMode} />
        )}

        {/* PRO UPGRADE */}
        <div className={`${darkMode ? 'glass-dark bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-400/30' : 'glass-light bg-gradient-to-r from-emerald-100 to-teal-100'} p-8 rounded-2xl mt-8`}>
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-2xl">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-3xl font-black mb-4">Go PRO Today</h3>
            <p className="text-xl text-emerald-400 mb-8 font-semibold">Unlock All 30+ Scanners & Courses</p>
            <div className="space-y-3 mb-8">
              <div className="flex items-center justify-center text-lg">
                <span className="mr-3">✅</span> All 30+ Scanners & Alerts
              </div>
              <div className="flex items-center justify-center text-lg">
                <span className="mr-3">✅</span> 20+ Premium Courses
              </div>
              <div className="flex items-center justify-center text-lg">
                <span className="mr-3">✅</span> Real-time Market Updates
              </div>
            </div>
            <Link to="/pricing">
              <button className="w-auto bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black py-5 px-12 rounded-2xl text-xl shadow-2xl hover:scale-105 transition-all border-4 border-emerald-400/50">
                🚀 GET PRO ₹750/mo (₹500 OFF!)
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stock Chart Modal */}
      {selectedStock && (
        <AdvancedStockChart 
          symbol={selectedStock} 
          onClose={() => setSelectedStock(null)} 
          darkMode={darkMode} 
        />
      )}

      <style jsx>{`
        .glass-dark {
          background: var(--theme-card-bg, rgba(255, 255, 255, 0.08));
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .glass-light {
          background: var(--theme-card-bg, rgba(255, 255, 255, 0.9));
          backdrop-filter: blur(20px);
          border: 1px solid rgba(0, 0, 0, 0.1);
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
