import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import MarketTicker from './MarketTicker';
import { Menu } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

export default function PageLayout({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
        <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
      {/* Sidebar */}
      <Sidebar user={user} onLogout={handleLogout} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main Content Area */}
      <div className="lg:pl-64 transition-all">
        {/* Top Bar with Menu Button + Ticker */}
        <div className="sticky top-0 z-30">
          <div className="flex items-center gap-3 px-3 py-2 border-b border-white/10 lg:hidden" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg hover:bg-white/10"
            >
              <Menu className="w-5 h-5 text-gray-400" />
            </button>
            <span className="text-sm font-medium bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Money Saarthi</span>
          </div>
          <MarketTicker />
        </div>
        
        <main className="relative z-0">
          {children}
        </main>
      </div>
    </div>
  );
}
