import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, TrendingUp, Zap, Target, BarChart3, BookOpen, Moon, Sun } from 'lucide-react';
import { useTheme } from '../components/ThemeProvider';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

function Login() {
  const navigate = useNavigate();
  const { theme, toggleMode, isDark } = useTheme();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Load Google Sign-In script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleSignIn;
    document.body.appendChild(script);

    return () => {
      // Cleanup
      const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  const initializeGoogleSignIn = () => {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      window.google.accounts.id.renderButton(
        document.getElementById('google-signin-button'),
        {
          theme: isDark ? 'filled_black' : 'outline',
          size: 'large',
          width: 300,
          text: 'continue_with',
          shape: 'pill',
        }
      );
    }
  };

  const handleGoogleResponse = async (response) => {
    setIsLoading(true);
    try {
      const result = await fetch(`${BACKEND_URL}/api/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ credential: response.credential }),
      });

      const data = await result.json();
      
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/dashboard', { state: { user: data.user } });
      }
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Re-render Google button when theme changes
  useEffect(() => {
    if (window.google) {
      initializeGoogleSignIn();
    }
  }, [isDark]);

  const features = [
    { icon: Target, title: 'Options Chain', desc: 'Real-time options data with OI analysis' },
    { icon: BarChart3, title: 'Technical Charts', desc: 'Advanced TradingView integration' },
    { icon: Zap, title: 'Smart Scanners', desc: 'Pre-built & custom market scanners' },
    { icon: BookOpen, title: 'Trading Journal', desc: 'Track and analyze your trades' },
  ];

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
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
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
          
          {/* Google Sign-In Card */}
          <div 
            className="max-w-md mx-auto p-8 rounded-3xl"
            style={{ 
              backgroundColor: 'var(--theme-surface)',
              border: '1px solid var(--theme-border)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <LogIn style={{ color: 'var(--theme-primary)' }} className="w-6 h-6" />
              <span 
                className="text-xl font-semibold"
                style={{ color: 'var(--theme-text)' }}
              >
                Get Started
              </span>
            </div>
            
            {/* Google Sign-In Button Container */}
            <div className="flex justify-center mb-4">
              <div id="google-signin-button"></div>
            </div>

            {isLoading && (
              <div className="flex items-center justify-center mt-4">
                <div 
                  className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: 'var(--theme-primary)', borderTopColor: 'transparent' }}
                ></div>
                <span 
                  className="ml-2"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  Signing in...
                </span>
              </div>
            )}
            
            <p 
              className="text-sm mt-6"
              style={{ color: 'var(--theme-text-tertiary)' }}
            >
              By signing in, you agree to our{' '}
              <Link to="/terms" style={{ color: 'var(--theme-primary)' }}>Terms of Service</Link>
              {' '}and{' '}
              <Link to="/privacy" style={{ color: 'var(--theme-primary)' }}>Privacy Policy</Link>
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="max-w-4xl mx-auto mt-16">
          <h2 
            className="text-2xl font-bold text-center mb-8"
            style={{ color: 'var(--theme-text)' }}
          >
            Everything you need for smarter trading
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105"
                style={{ 
                  backgroundColor: 'var(--theme-surface)',
                  border: '1px solid var(--theme-border)'
                }}
              >
                <feature.icon 
                  className="w-10 h-10 mx-auto mb-4" 
                  style={{ color: 'var(--theme-primary)' }}
                />
                <h3 
                  className="font-semibold mb-2"
                  style={{ color: 'var(--theme-text)' }}
                >
                  {feature.title}
                </h3>
                <p 
                  className="text-sm"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16">
          <p style={{ color: 'var(--theme-text-tertiary)' }}>
            © 2025 Money Saarthi. Made with ❤️ for Indian Traders
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
