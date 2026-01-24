import { useState, useEffect, createContext, useContext } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Crown, Lock, ArrowRight, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create User Context for sharing user data across components
const UserContext = createContext(null);

export const useUser = () => useContext(UserContext);

// Check if user has active subscription
const isSubscriptionActive = (user) => {
  if (!user) return false;
  
  // Admin always has access
  if (user.is_admin) return true;
  
  // Free access granted by admin
  if (user.has_free_access) return true;
  
  // Check if user is paid and subscription is active
  if (user.is_paid && user.subscription_end) {
    const subEnd = new Date(user.subscription_end);
    return subEnd > new Date();
  }
  
  return false;
};

// Basic Protected Route - Just requires login
function ProtectedRoute({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(
    location.state?.user ? true : null
  );
  const [user, setUser] = useState(location.state?.user || null);

  useEffect(() => {
    // If user data passed from AuthCallback, skip auth check
    if (location.state?.user) {
      setIsAuthenticated(true);
      setUser(location.state.user);
      return;
    }

    // Verify session with backend
    const checkAuth = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`, {
          withCredentials: true
        });
        
        if (response.status === 200) {
          setUser(response.data);
          setIsAuthenticated(true);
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

  // Render children with user context if authenticated
  return isAuthenticated ? (
    <UserContext.Provider value={user}>
      {children}
    </UserContext.Provider>
  ) : null;
}

// Premium Route - Requires active subscription
export function PremiumRoute({ children, featureName = "This feature" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(
    location.state?.user ? true : null
  );
  const [user, setUser] = useState(location.state?.user || null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  useEffect(() => {
    if (location.state?.user) {
      setIsAuthenticated(true);
      setUser(location.state.user);
      return;
    }

    const checkAuth = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`, {
          withCredentials: true
        });
        
        if (response.status === 200) {
          setUser(response.data);
          setIsAuthenticated(true);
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

  // Show loading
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

  // Check subscription status
  const hasAccess = isSubscriptionActive(user);

  if (!hasAccess) {
    return (
      <UserContext.Provider value={user}>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-purple-500/30 p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Crown className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-3">
              Premium Feature
            </h2>
            
            <p className="text-gray-400 mb-6">
              <span className="text-purple-400 font-semibold">{featureName}</span> is available for premium subscribers only. 
              Upgrade now to unlock all powerful trading tools!
            </p>

            <div className="space-y-3">
              <Link 
                to="/pricing" 
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Crown className="w-5 h-5" />
                Upgrade to Premium
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              <button 
                onClick={() => navigate('/dashboard')}
                className="w-full bg-slate-700 hover:bg-slate-600 text-gray-300 font-medium py-3 px-6 rounded-xl transition-all"
              >
                Back to Dashboard
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-sm text-gray-500">
                Already paid? Your payment may be pending approval.{' '}
                <Link to="/pricing" className="text-purple-400 hover:text-purple-300">
                  Check status
                </Link>
              </p>
            </div>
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

// Subscription Banner Component for Dashboard
export function SubscriptionBanner() {
  const user = useUser();
  const [dismissed, setDismissed] = useState(false);
  
  if (!user || dismissed) return null;
  
  const hasAccess = isSubscriptionActive(user);
  
  // Show banner only for non-subscribed users
  if (hasAccess) return null;
  
  return (
    <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-500/30 rounded-xl p-4 mb-6 relative">
      <button 
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 text-gray-400 hover:text-white"
      >
        <X className="w-5 h-5" />
      </button>
      
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
          <Crown className="w-6 h-6 text-white" />
        </div>
        
        <div className="flex-1">
          <h3 className="text-white font-semibold">Unlock Premium Features</h3>
          <p className="text-gray-400 text-sm">
            Get access to advanced scanners, real-time signals, options analytics & more
          </p>
        </div>
        
        <Link 
          to="/pricing" 
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-all whitespace-nowrap"
        >
          <Crown className="w-4 h-4" />
          Upgrade Now
        </Link>
      </div>
    </div>
  );
}

// Export helper function
export { isSubscriptionActive };

export default ProtectedRoute;
