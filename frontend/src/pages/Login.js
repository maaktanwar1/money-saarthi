import React, { useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, TrendingUp, Zap, Target, BarChart3, BookOpen, Moon, Sun } from 'lucide-react';
import { useTheme } from '../components/ThemeProvider';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function Login() {
  const navigate = useNavigate();
  const { theme, toggleMode, isDark } = useTheme();

  const handleCredentialResponse = useCallback(async (response) => {
    try {
      console.log('Google credential received');
      
      const result = await axios.post(
        `${BACKEND_URL}/api/auth/google`,
        { credential: response.credential },
        { withCredentials: true }
      );

      console.log('Auth response:', result.data);
      
      const { user, needs_profile } = result.data;
      
      if (needs_profile) {
        navigate('/dashboard', { state: { user, showProfileForm: true } });
      } else {
        navigate('/dashboard', { state: { user } });
      }
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed. Please try again.');
    }
  }, [navigate]);

  useEffect(() => {
    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.google && GOOGLE_CLIENT_ID) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });
        
        // Render the button
        const buttonDiv = document.getElementById('google-signin-button');
        if (buttonDiv) {
          window.google.accounts.id.renderButton(buttonDiv, {
            theme: isDark ? 'filled_blue' : 'outline',
            size: 'large',
            shape: 'pill',
            text: 'continue_with',
            width: 280,
          });
        }
      }
    };

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [handleCredentialResponse, isDark]);

  return (
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: 'var(--theme-background)' }}
    >
      {/* Theme Toggle Button */}
      <div className="absolute top-6 right-6">
        <button
          onClick={toggleMode}
          className="p-3 rounded-2xl transition-all duration-300 hover:scale-105"
          style={{ 
            backgroundColor: 'var(--theme-surface)',
            border: '1px solid var(--theme-border)'
          }}
        >
          {isDark ? (
            <Sun className="w-5 h-5" style={{ color: '#FFD60A' }} />
          ) : (
            <Moon className="w-5 h-5" style={{ color: '#5E5CE6' }} />
          )}
        </button>
      </div>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <MoneySaarthiLogo size="xl" showText={false} />
          </div>
          
          <h1 
            className="text-5xl font-black mb-4"
            style={{ 
              background: 'linear-gradient(180deg, #FFE082 0%, #FFCA28 30%, #FF9800 55%, #E65100 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Money Saarthi
          </h1>
          <p 
            className="text-xl mb-8"
            style={{ color: 'var(--theme-text-secondary)' }}
          >
            Your Smart Financial Companion for F&O Trading
          </p>
          
          {/* Google Sign-In Button */}
          {GOOGLE_CLIENT_ID ? (
            <div id="google-signin-button" className="flex justify-center mb-4"></div>
          ) : (
            <div 
              className="px-6 py-4 rounded-2xl max-w-md mx-auto"
              style={{ 
                backgroundColor: 'rgba(255, 159, 10, 0.15)',
                border: '1px solid rgba(255, 159, 10, 0.3)'
              }}
            >
              <p className="font-semibold" style={{ color: '#FF9F0A' }}>⚠️ Google OAuth not configured</p>
              <p className="text-sm mt-2" style={{ color: 'var(--theme-text-secondary)' }}>
                Set REACT_APP_GOOGLE_CLIENT_ID in your .env file
              </p>
            </div>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 max-w-5xl mx-auto">
          {[
            { icon: TrendingUp, color: '#30D158', title: 'Day Gainers', desc: 'Discover top F&O gainers with volume & OI analysis' },
            { icon: Target, color: '#BF5AF2', title: 'Swing Scanner', desc: '50/200 EMA strategy with accurate signals' },
            { icon: Zap, color: '#FF9F0A', title: 'High Volume', desc: 'Stocks with unusually high trading volume' },
            { icon: BarChart3, color: '#5E5CE6', title: 'Sector Rotation', desc: 'Track sector performance and opportunities' },
            { icon: Target, color: '#0A84FF', title: 'Positional Buildups', desc: 'Long/Short buildup and unwinding signals' },
            { icon: BookOpen, color: '#FF375F', title: 'Learn Trading', desc: 'Comprehensive courses on price action & strategies' },
          ].map((feature, idx) => (
            <div 
              key={idx}
              className="p-6 rounded-2xl transition-all duration-300 hover:scale-105"
              style={{ 
                backgroundColor: 'var(--theme-surface)',
                border: '1px solid var(--theme-border)'
              }}
            >
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{ 
                  background: `linear-gradient(145deg, ${feature.color}40, ${feature.color}20)`,
                  boxShadow: `0 8px 20px ${feature.color}30`
                }}
              >
                <feature.icon className="w-7 h-7" style={{ color: feature.color }} />
              </div>
              <h3 
                className="text-xl font-bold mb-2"
                style={{ color: 'var(--theme-text)' }}
              >
                {feature.title}
              </h3>
              <p style={{ color: 'var(--theme-text-secondary)' }}>{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* PRO Badge */}
        <div className="mt-16 text-center">
          <div 
            className="inline-block px-8 py-3 rounded-full mb-4"
            style={{ 
              background: 'linear-gradient(135deg, #30D158, #0A84FF)',
              boxShadow: '0 8px 20px rgba(48, 209, 88, 0.3)'
            }}
          >
            <p className="text-white font-bold text-lg">💎 PRO Plans Starting at ₹199/week</p>
          </div>
          <div>
            <Link to="/pricing">
              <button 
                className="font-bold py-3 px-8 rounded-2xl transition-all duration-300 hover:scale-105"
                style={{ 
                  backgroundColor: 'var(--theme-primary)',
                  color: '#FFFFFF',
                  boxShadow: '0 8px 20px rgba(10, 132, 255, 0.3)'
                }}
              >
                View All Plans & Pricing
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
