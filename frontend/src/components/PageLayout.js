import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import MarketTicker from './MarketTicker';
import { Menu, ChevronLeft, Home, TrendingUp, BarChart3, Bell, User, Search, Zap, PieChart, Wallet } from 'lucide-react';
import MoneySaarthiLogo from './MoneySaarthiLogo';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

export default function PageLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  // Start sidebar closed on mobile, open on desktop
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Check localStorage first for mobile compatibility
    const storedUser = localStorage.getItem('user');
    const sessionId = localStorage.getItem('session_id');
    const headers = sessionId ? { 'X-Session-ID': sessionId } : {};
    
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setLoading(false);
        // Try to refresh from backend in background
        axios.get(`${API}/auth/me`, { withCredentials: true, headers })
          .then(response => {
            setUser(response.data);
            localStorage.setItem('user', JSON.stringify(response.data));
          })
          .catch(() => console.log('Background auth refresh failed'));
        return;
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    
    // Fallback to backend check
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`, { withCredentials: true, headers });
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
      } catch (error) {
        console.error('Error fetching user:', error);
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
    } catch (error) {
      console.error('Error logging out:', error);
    }
    localStorage.removeItem('user');
    localStorage.removeItem('session_id');
    localStorage.removeItem('session_token');
    navigate('/login');
  };

  // Mobile navigation items
  const mobileNavItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/scanners/gainers', icon: TrendingUp, label: 'Gainers' },
    { path: '/tools', icon: Zap, label: 'Tools', isFab: true },
    { path: '/fno-stocks', icon: BarChart3, label: 'F&O' },
    { path: '/watchlist', icon: PieChart, label: 'Watchlist' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
        <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="mobile-page min-h-screen text-white" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
        {/* Mobile Header */}
        <header className="mobile-header">
          <div className="mobile-header-content">
            <Link to="/dashboard" className="mobile-logo">
              <div className="mobile-logo-icon">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="mobile-logo-text">Money Saarthi</span>
            </Link>
            <div className="mobile-header-actions">
              <button className="mobile-icon-btn" onClick={() => navigate('/scanners/gainers')}>
                <Search className="w-5 h-5" />
              </button>
              <button className="mobile-icon-btn relative">
                <Bell className="w-5 h-5" />
                <span className="mobile-badge">3</span>
              </button>
              {user?.picture ? (
                <img src={user.picture} alt="" className="w-10 h-10 rounded-xl object-cover border-2 border-purple-500/30" />
              ) : (
                <button className="mobile-icon-btn">
                  <User className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Market Ticker */}
        <MarketTicker />

        {/* Main Content */}
        <main className="mobile-content">
          {children}
        </main>
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
      {/* Sidebar */}
      <Sidebar user={user} onLogout={handleLogout} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} isCollapsed={!sidebarOpen} />
      
      {/* Sidebar Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className={`hidden lg:flex fixed top-1/2 -translate-y-1/2 z-[9998] items-center justify-center w-3 h-8 bg-slate-700/80 hover:bg-violet-600 rounded-r-md shadow-md transition-all duration-300 opacity-0 hover:opacity-100 group-hover:opacity-100 ${sidebarOpen ? 'left-64' : 'left-16'}`}
        style={{ opacity: 0 }}
        onMouseEnter={(e) => e.target.style.opacity = 1}
        onMouseLeave={(e) => e.target.style.opacity = 0}
      >
        <ChevronLeft className={`w-3 h-3 text-white transition-transform duration-300 ${sidebarOpen ? '' : 'rotate-180'}`} />
      </button>

      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:pl-64' : 'lg:pl-16'}`}>
        {/* Top Bar with Ticker */}
        <div className="sticky top-0 z-30">
          <MarketTicker />
        </div>
        
        <main className="relative z-0">
          {children}
        </main>
      </div>
    </div>
  );
}
