import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';
import MarketTicker from './MarketTicker';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PageLayout({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
        setUser(response.data);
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
    localStorage.removeItem('session_token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--theme-background)' }}
      >
        <div 
          className="animate-spin w-10 h-10 border-4 rounded-full"
          style={{ 
            borderColor: 'var(--theme-border)',
            borderTopColor: 'var(--theme-primary)'
          }}
        />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{ 
        backgroundColor: 'var(--theme-background)',
        color: 'var(--theme-text)'
      }}
    >
      {/* Left Sidebar Navigation */}
      <Navbar user={user} onLogout={handleLogout} />
      
      {/* Main Content Area - offset by sidebar width */}
      <div className="ml-56">
        {/* Market Ticker at top */}
        <div className="sticky top-0 z-40">
          <MarketTicker />
        </div>
        
        {/* Page Content */}
        <main className="p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
