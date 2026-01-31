import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import Sidebar from './Sidebar';
import MoneySaarthiLogo from './MoneySaarthiLogo';
import MarketTicker from './MarketTicker';
import { ChevronLeft, Home, TrendingUp, BarChart3, Bell, LayoutGrid, Star, Sparkles, Zap, User, Crown } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

/* ═══════════════════════════════════════════════════════════════════════════════
   EMERGENT.SH DESIGN SYSTEM - Z-INDEX HIERARCHY (FIXED)
   ═══════════════════════════════════════════════════════════════════════════════
   z-0     : Ambient gradients (background effects)
   z-10    : Main content area
   z-20    : Desktop market ticker (sticky)
   z-30    : Mobile market ticker
   z-40    : Mobile bottom navigation
   z-50    : Mobile header
   z-[100] : Sidebar backdrop overlay (click to close)
   z-[200] : Sidebar panel
   z-[201] : Sidebar toggle button
   z-[9999]: Modals, dropdowns, flyouts (handled by Sidebar internally)
   ═══════════════════════════════════════════════════════════════════════════════ */

// Bottom Navigation Items
const bottomNavItems = [
  { path: '/dashboard', icon: Home, label: 'Home' },
  { path: '/scanners/day-gainers', icon: TrendingUp, label: 'Scanners' },
  { path: '/tools', icon: LayoutGrid, label: 'Tools', isFab: true },
  { path: '/fno-stocks', icon: BarChart3, label: 'F&O' },
  { path: '/watchlist', icon: Star, label: 'Watchlist' },
];

export default function PageLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  // Desktop: sidebar always open (fixed), Mobile: starts closed
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);

  // Responsive handler - desktop always has sidebar, mobile closes it
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      // Desktop: always open, Mobile: always closed on resize
      setSidebarOpen(!mobile);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auth check
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const sessionId = localStorage.getItem('session_id');
    const headers = sessionId ? { 'X-Session-ID': sessionId } : {};
    
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setLoading(false);
        axios.get(`${API}/auth/me`, { withCredentials: true, headers })
          .then(response => {
            setUser(response.data);
            localStorage.setItem('user', JSON.stringify(response.data));
          })
          .catch(() => {});
        return;
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`, { withCredentials: true, headers });
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
      } catch (error) {
        if (error.response?.status === 401) {
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (error) {}
    localStorage.removeItem('user');
    localStorage.removeItem('session_id');
    localStorage.removeItem('session_token');
    navigate('/login');
  };

  // ═══════════════════════════════════════════════════════════════════════════════
  // LOADING STATE - Emergent Spinner
  // ═══════════════════════════════════════════════════════════════════════════════
  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#09090b]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              className="w-14 h-14 rounded-full border-2 border-violet-500/20 border-t-violet-500"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-violet-400" />
            </div>
          </div>
          <p className="text-zinc-500 text-sm font-medium">Loading...</p>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // DESKTOP LAYOUT (lg and above)
  // ═══════════════════════════════════════════════════════════════════════════════
  if (!isMobile) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white overflow-x-hidden">
        
        {/* ═══ AMBIENT BACKGROUND - z-0 ═══ */}
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          {/* Primary violet glow - top right */}
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-gradient-to-br from-violet-600/20 via-purple-600/15 to-transparent rounded-full blur-[150px]" />
          {/* Secondary purple glow - left */}
          <div className="absolute top-1/4 -left-40 w-[500px] h-[500px] bg-gradient-to-r from-purple-600/15 via-fuchsia-600/10 to-transparent rounded-full blur-[150px]" />
          {/* Tertiary fuchsia glow - bottom */}
          <div className="absolute -bottom-40 right-1/3 w-[450px] h-[450px] bg-gradient-to-t from-fuchsia-600/15 via-pink-600/10 to-transparent rounded-full blur-[150px]" />
          {/* Accent indigo glow - center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-600/5 via-transparent to-transparent rounded-full blur-[200px]" />
          {/* Subtle grid pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        </div>

        {/* ═══ SIDEBAR - z-[200] ═══ */}
        <Sidebar 
          user={user} 
          onLogout={handleLogout} 
          isOpen={sidebarOpen} 
          setIsOpen={setSidebarOpen}
          isCollapsed={!sidebarOpen}
        />

        {/* ═══ MAIN CONTENT WRAPPER ═══ */}
        <div 
          className="relative z-10 transition-all duration-300 ease-out"
          style={{ marginLeft: sidebarOpen ? '256px' : '64px' }}
        >
          
          {/* Market Ticker - Sticky z-20 */}
          <div className="sticky top-0 z-20">
            <div className="backdrop-blur-2xl bg-black/60 border-b border-white/[0.08]">
              <MarketTicker />
            </div>
          </div>

          {/* Page Content - z-10 */}
          <main className="relative z-10 p-6 lg:p-8 min-h-[calc(100vh-48px)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* ═══ SIDEBAR TOGGLE BUTTON - z-[201] ═══ */}
        <motion.button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="fixed top-1/2 -translate-y-1/2 z-[201] w-5 h-14 flex items-center justify-center bg-gradient-to-b from-zinc-800/90 to-zinc-900/90 hover:from-violet-600 hover:to-purple-600 rounded-r-lg border border-white/[0.1] border-l-0 transition-all shadow-lg"
          style={{ left: sidebarOpen ? '256px' : '64px' }}
        >
          <ChevronLeft className={`w-3 h-3 text-white transition-transform duration-300 ${!sidebarOpen ? 'rotate-180' : ''}`} />
        </motion.button>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // MOBILE LAYOUT (below lg)
  // ═══════════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[#09090b] text-white overflow-x-hidden">
      
      {/* ═══ MOBILE SIDEBAR ═══ */}
      <Sidebar 
        user={user} 
        onLogout={handleLogout} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen}
      />
      
      {/* ═══ MOBILE AMBIENT BACKGROUND - z-0 ═══ */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-[300px] h-[300px] bg-violet-600/20 rounded-full blur-[100px]" />
        <div className="absolute top-1/4 -left-20 w-[250px] h-[250px] bg-purple-600/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/3 right-0 w-[200px] h-[200px] bg-fuchsia-600/15 rounded-full blur-[100px]" />
        <div className="absolute -bottom-20 left-1/4 w-[250px] h-[250px] bg-indigo-600/10 rounded-full blur-[100px]" />
      </div>
      
      {/* ═══ MOBILE HEADER - z-50 ═══ */}
      <header 
        className="fixed top-0 left-0 right-0 z-50"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="backdrop-blur-2xl bg-black/60 border-b border-white/[0.08]">
          <div className="flex items-center justify-between h-14 px-4">
            {/* Menu Button */}
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setSidebarOpen(true)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 backdrop-blur-xl border border-white/[0.1] active:bg-white/10"
            >
              <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </motion.button>
            
            {/* Logo */}
            <Link to="/dashboard">
              <MoneySaarthiLogo size="xs" showText={true} variant="inline" />
            </Link>
            
            {/* Right buttons */}
            <div className="flex items-center gap-2">
              {/* Subscription Badge - Only for paid users */}
              {user?.is_paid && user?.subscription_end && (() => {
                try {
                  const endDate = new Date(user.subscription_end);
                  const daysLeft = Math.max(0, Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24)));
                  const planName = user.subscription_type === 'yearly' ? 'Pro' : user.subscription_type === 'full_package' ? 'VIP' : 'Plus';
                  return (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 shadow-lg shadow-amber-500/10">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span className="text-[10px] font-medium bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">{planName}</span>
                      <span className="text-[9px] text-amber-400/70">{daysLeft}d</span>
                    </div>
                  );
                } catch { return null; }
              })()}
              
              {/* Notifications */}
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/alerts')}
                className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 backdrop-blur-xl border border-white/[0.1] active:bg-white/10"
              >
                <Bell className="w-5 h-5 text-zinc-400" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 animate-pulse shadow-lg shadow-violet-500/50" />
              </motion.button>
              
              {/* Profile */}
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate(user?.is_admin ? '/admin' : '/settings')}
                className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 backdrop-blur-xl border border-white/[0.1] active:bg-white/10"
              >
                {user?.picture ? (
                  <img src={user.picture} alt="" className="w-7 h-7 rounded-full ring-2 ring-violet-500/30" />
                ) : (
                  <User className="w-5 h-5 text-zinc-400" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* ═══ MARKET TICKER - z-30 ═══ */}
      <div 
        className="fixed left-0 right-0 z-30"
        style={{ top: 'calc(56px + env(safe-area-inset-top, 0px))' }}
      >
        <div className="backdrop-blur-xl bg-black/50 border-b border-white/[0.06]">
          <MarketTicker />
        </div>
      </div>

      {/* ═══ MAIN CONTENT - z-10 ═══ */}
      <main 
        className="relative z-10 px-4"
        style={{ 
          paddingTop: 'calc(100px + env(safe-area-inset-top, 0px))',
          paddingBottom: 'calc(90px + env(safe-area-inset-bottom, 0px))'
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ═══ BOTTOM NAVIGATION - z-40 ═══ */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-40"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* iOS Glass Effect - Enhanced */}
        <div className="relative backdrop-blur-2xl bg-black/60 border-t border-white/[0.08]">
          {/* Subtle top glow */}
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
            {bottomNavItems.map((item) => {
              const isActive = location.pathname === item.path || 
                             (item.path !== '/dashboard' && location.pathname.startsWith(item.path.split('/').slice(0, 2).join('/')));
              
              // FAB Button (Tools) - Enhanced with glow
              if (item.isFab) {
                return (
                  <Link key={item.path} to={item.path} className="relative -mt-6">
                    <motion.div 
                      whileTap={{ scale: 0.92 }}
                      whileHover={{ scale: 1.05 }}
                      className="relative"
                    >
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 rounded-2xl blur-lg opacity-60" />
                      {/* Button */}
                      <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-2xl shadow-violet-500/40 ring-4 ring-black/50">
                        <item.icon className="w-6 h-6 text-white" />
                      </div>
                    </motion.div>
                  </Link>
                );
              }
              
              // Regular Nav Item - Enhanced with spring animation
              return (
                <Link key={item.path} to={item.path} className="flex-1 flex justify-center">
                  <motion.div 
                    whileTap={{ scale: 0.9 }}
                    className={`relative flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all ${
                      isActive ? 'bg-violet-500/10' : ''
                    }`}
                  >
                    {/* Active glow */}
                    {isActive && (
                      <motion.div 
                        layoutId="navGlow"
                        className="absolute inset-0 bg-violet-500/10 rounded-xl"
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                    
                    <item.icon className={`relative w-5 h-5 transition-colors ${
                      isActive ? 'text-violet-400' : 'text-zinc-500'
                    }`} />
                    <span className={`relative text-[10px] font-medium transition-colors ${
                      isActive 
                        ? 'bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent' 
                        : 'text-zinc-500'
                    }`}>
                      {item.label}
                    </span>
                    
                    {/* Active indicator dot */}
                    {isActive && (
                      <motion.div 
                        layoutId="mobileNavIndicator"
                        className="w-1 h-1 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 shadow-lg shadow-violet-500/50"
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
