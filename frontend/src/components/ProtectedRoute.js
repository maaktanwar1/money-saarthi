import { useState, useEffect, createContext, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Crown, X, Unlock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// User Context
const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

// FREE TOOLS - Available to all logged-in users (no subscription needed)
export const FREE_TOOLS = [
  '/dashboard',
  '/',
  '/news',
  '/calendar',
  '/crypto',
  '/watchlist',
  '/tools/margin',
  '/tools/pnl',
  '/fno-stocks'
];

// Check if a path is a free tool
export const isFreeTool = (path) => {
  return FREE_TOOLS.some(freePath => path === freePath || path.startsWith(freePath + '/'));
};

// Check subscription status
export const isSubscriptionActive = (user) => {
  if (!user) return false;
  if (user.is_admin) return true;
  if (user.has_free_access) return true;
  if (user.is_paid && user.subscription_end) {
    return new Date(user.subscription_end) > new Date();
  }
  return false;
};

function ProtectedRoute({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check localStorage first for mobile compatibility
  const getStoredUser = () => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { return null; }
    }
    return null;
  };
  
  const storedUser = getStoredUser();
  const [isAuthenticated, setIsAuthenticated] = useState(
    location.state?.user || storedUser ? true : null
  );
  const [user, setUser] = useState(location.state?.user || storedUser || null);

  useEffect(() => {
    // If user data passed from AuthCallback, skip auth check
    if (location.state?.user) {
      setIsAuthenticated(true);
      setUser(location.state.user);
      localStorage.setItem('user', JSON.stringify(location.state.user));
      return;
    }
    
    // If we have user in localStorage, use that (mobile-friendly)
    const currentStoredUser = getStoredUser();
    if (currentStoredUser) {
      setIsAuthenticated(true);
      setUser(currentStoredUser);
      // Try to refresh from backend in background (don't block or redirect on failure)
      const sessionId = localStorage.getItem('session_id');
      axios.get(`${API}/auth/me`, { 
        withCredentials: true,
        headers: sessionId ? { 'X-Session-ID': sessionId } : {}
      })
        .then(response => {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        })
        .catch(() => console.log('Background auth refresh failed, using cached user'));
      return;
    }

    // Verify session with backend
    const checkAuth = async () => {
      try {
        const sessionId = localStorage.getItem('session_id');
        const response = await axios.get(`${API}/auth/me`, {
          withCredentials: true,
          headers: sessionId ? { 'X-Session-ID': sessionId } : {}
        });
        
        if (response.status === 200) {
          setUser(response.data);
          setIsAuthenticated(true);
          localStorage.setItem('user', JSON.stringify(response.data));
        } else {
          throw new Error('Not authenticated');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthenticated(false);
        navigate('/login');
      }
    };

    checkAuth();
  }, [location.state?.user, navigate]);

  // Show loading while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Render children if authenticated
  return isAuthenticated ? (
    <UserContext.Provider value={user}>
      {children}
    </UserContext.Provider>
  ) : null;
}

// Premium Route - Requires subscription OR is a free tool
export function PremiumRoute({ children, featureName = "This feature", isFree = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const getStoredUser = () => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { return null; }
    }
    return null;
  };
  
  const storedUser = getStoredUser();
  const [isAuthenticated, setIsAuthenticated] = useState(
    location.state?.user || storedUser ? true : null
  );
  const [user, setUser] = useState(location.state?.user || storedUser || null);

  useEffect(() => {
    if (location.state?.user) {
      setIsAuthenticated(true);
      setUser(location.state.user);
      localStorage.setItem('user', JSON.stringify(location.state.user));
      return;
    }
    
    const currentStoredUser = getStoredUser();
    if (currentStoredUser) {
      setIsAuthenticated(true);
      setUser(currentStoredUser);
      axios.get(`${API}/auth/me`, { withCredentials: true })
        .then(response => {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        })
        .catch(() => {});
      return;
    }

    navigate('/login');
  }, [location.state?.user, navigate]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Check if this is a free tool OR user has premium access
  const toolIsFree = isFree || isFreeTool(location.pathname);
  const hasAccess = toolIsFree || isSubscriptionActive(user);

  if (!hasAccess) {
    return (
      <UserContext.Provider value={user}>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-purple-500/30 p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Premium Feature</h2>
            <p className="text-gray-400 mb-4">
              <span className="text-purple-400 font-semibold">{featureName}</span> is available for premium subscribers only.
            </p>
            <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-lg p-3 mb-6">
              <p className="text-emerald-400 text-sm flex items-center justify-center gap-2">
                <Unlock className="w-4 h-4" />
                Free tools: News, Calendar, Crypto, Watchlist, Calculators
              </p>
            </div>
            <Link 
              to="/pricing" 
              className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-3 px-6 rounded-xl"
            >
              Upgrade to Premium
            </Link>
          </div>
        </div>
      </UserContext.Provider>
    );
  }

  return (
    <UserContext.Provider value={user}>
      {children}
    </UserContext.Provider>
  );
}

// Subscription Banner
export function SubscriptionBanner() {
  const user = useUser();
  const [dismissed, setDismissed] = useState(false);
  
  if (!user || dismissed || isSubscriptionActive(user)) return null;
  
  return (
    <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-500/30 rounded-xl p-4 mb-6 relative">
      <button onClick={() => setDismissed(true)} className="absolute top-2 right-2 text-gray-400 hover:text-white">
        <X className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center">
          <Crown className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-white font-semibold">Unlock Premium Features</h3>
          <p className="text-gray-400 text-sm">Get access to advanced scanners, real-time signals & more</p>
        </div>
        <Link to="/pricing" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-2 px-4 rounded-lg">
          Upgrade
        </Link>
      </div>
    </div>
  );
}

export default ProtectedRoute;
