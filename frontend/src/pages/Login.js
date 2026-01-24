import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, TrendingUp, Zap, Target, BarChart3, BookOpen, Moon, Sun, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../components/ThemeProvider';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

function Login() {
  const navigate = useNavigate();
  const { theme, toggleMode, isDark } = useTheme();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        // Sign Up
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }

        const result = await axios.post(
          `${BACKEND_URL}/api/auth/register`,
          {
            name: formData.name,
            email: formData.email,
            password: formData.password
          },
          { withCredentials: true }
        );

        const { user } = result.data;
        localStorage.setItem('user', JSON.stringify(user));
        navigate('/dashboard', { state: { user } });
      } else {
        // Login
        const result = await axios.post(
          `${BACKEND_URL}/api/auth/login`,
          {
            email: formData.email,
            password: formData.password
          },
          { withCredentials: true }
        );

        const { user } = result.data;
        localStorage.setItem('user', JSON.stringify(user));
        navigate('/dashboard', { state: { user } });
      }
    } catch (error) {
      console.error('Auth failed:', error);
      setError(error.response?.data?.detail || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
          
          {/* Login/Signup Form */}
          <div 
            className="max-w-md mx-auto p-8 rounded-3xl"
            style={{ 
              backgroundColor: 'var(--theme-surface)',
              border: '1px solid var(--theme-border)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}
          >
            <h2 
              className="text-2xl font-bold mb-6"
              style={{ color: 'var(--theme-text)' }}
            >
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>

            {error && (
              <div 
                className="mb-4 p-3 rounded-xl text-sm"
                style={{ 
                  backgroundColor: 'rgba(255, 59, 48, 0.15)',
                  color: '#FF3B30',
                  border: '1px solid rgba(255, 59, 48, 0.3)'
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="relative">
                  <User 
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{ color: 'var(--theme-text-tertiary)' }}
                  />
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-4 rounded-xl outline-none transition-all"
                    style={{ 
                      backgroundColor: 'var(--theme-background)',
                      color: 'var(--theme-text)',
                      border: '1px solid var(--theme-border)'
                    }}
                  />
                </div>
              )}

              <div className="relative">
                <Mail 
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--theme-text-tertiary)' }}
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-4 rounded-xl outline-none transition-all"
                  style={{ 
                    backgroundColor: 'var(--theme-background)',
                    color: 'var(--theme-text)',
                    border: '1px solid var(--theme-border)'
                  }}
                />
              </div>

              <div className="relative">
                <Lock 
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: 'var(--theme-text-tertiary)' }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-12 py-4 rounded-xl outline-none transition-all"
                  style={{ 
                    backgroundColor: 'var(--theme-background)',
                    color: 'var(--theme-text)',
                    border: '1px solid var(--theme-border)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" style={{ color: 'var(--theme-text-tertiary)' }} />
                  ) : (
                    <Eye className="w-5 h-5" style={{ color: 'var(--theme-text-tertiary)' }} />
                  )}
                </button>
              </div>

              {isSignUp && (
                <div className="relative">
                  <Lock 
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{ color: 'var(--theme-text-tertiary)' }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-4 rounded-xl outline-none transition-all"
                    style={{ 
                      backgroundColor: 'var(--theme-background)',
                      color: 'var(--theme-text)',
                      border: '1px solid var(--theme-border)'
                    }}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105 disabled:opacity-50"
                style={{ 
                  background: 'linear-gradient(135deg, #0A84FF, #5E5CE6)',
                  color: '#FFFFFF',
                  boxShadow: '0 8px 20px rgba(10, 132, 255, 0.3)'
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Please wait...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <LogIn className="w-5 h-5" />
                    {isSignUp ? 'Create Account' : 'Sign In'}
                  </span>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError('');
                  setFormData({ name: '', email: '', password: '', confirmPassword: '' });
                }}
                className="text-sm hover:underline"
                style={{ color: 'var(--theme-primary)' }}
              >
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 max-w-5xl mx-auto">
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
        <div className="mt-12 text-center">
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
