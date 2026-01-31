import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LogIn, Eye, EyeOff, TrendingUp, Shield, Zap, BarChart3, 
  Layers, Brain, Users, Gift, ChevronRight, Sparkles
} from 'lucide-react';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import { convertReferral } from '../services/ReferralService';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '517321998192-gu0hj5qc1chlau76fvkqrndslfvrh9ja.apps.googleusercontent.com';

// Features showcase
const features = [
  { icon: Layers, title: 'Option Chain', desc: 'Real-time Greeks & OI', color: 'violet' },
  { icon: Brain, title: 'AI Signals', desc: 'Smart trade signals', color: 'fuchsia' },
  { icon: Users, title: 'FII/DII Data', desc: 'Institutional tracking', color: 'cyan' },
  { icon: BarChart3, title: 'Scanners', desc: 'Find opportunities', color: 'emerald' },
];

export default function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) navigate('/');
  }, [navigate]);

  // Initialize Google Sign In
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && GOOGLE_CLIENT_ID) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
          auto_select: false,
        });
        const btn = document.getElementById('google-signin-button');
        if (btn) {
          window.google.accounts.id.renderButton(btn, {
            theme: 'filled_black',
            size: 'large',
            width: 320,
            text: 'continue_with',
            shape: 'pill',
          });
        }
      }
    };
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  const handleGoogleResponse = async (response) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await fetch(`${BACKEND_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ credential: response.credential }),
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.detail || 'Google login failed');
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.session_id) localStorage.setItem('session_id', data.session_id);
        // Track referral conversion
        convertReferral(data.user.user_id, data.user.email);
        window.location.href = '/';
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister 
        ? { name: formData.name, email: formData.email, password: formData.password }
        : { email: formData.email, password: formData.password };

      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Authentication failed');
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.session_id) localStorage.setItem('session_id', data.session_id);
        // Track referral conversion for email signup
        convertReferral(data.user.user_id, data.user.email);
        window.location.href = '/';
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#0a0a14' }}>
      {/* Left Panel - Features (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0" style={{ 
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.1) 50%, rgba(15, 15, 30, 0.95) 100%)' 
        }} />
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col justify-center px-12 py-16">
          {/* Logo */}
          <div className="mb-8">
            <MoneySaarthiLogo size="lg" showText={true} />
          </div>

          <h1 className="text-4xl font-bold text-white mb-4">
            Your Trading
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent"> Command Center</span>
          </h1>
          
          <p className="text-gray-400 text-lg mb-8 max-w-md">
            Professional tools for options trading, market analysis, and smart investment decisions.
          </p>

          {/* Free Tools Badge */}
          <div className="flex items-center gap-2 mb-8 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 max-w-fit">
            <Gift className="w-5 h-5 text-emerald-400" />
            <span className="text-emerald-400 font-semibold">Free Tools Included</span>
            <span className="text-emerald-300 text-sm">• News, Crypto, Watchlist & more</span>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-4">
            {features.map((f, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-violet-500/30 transition-all">
                <div className={`w-10 h-10 rounded-lg bg-${f.color}-500/10 flex items-center justify-center mb-3`}>
                  <f.icon className={`w-5 h-5 text-${f.color}-400`} />
                </div>
                <h3 className="text-white font-semibold mb-1">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <MoneySaarthiLogo size="lg" showText={true} />
            <div className="flex items-center justify-center gap-2 mt-4 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <Gift className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 text-sm font-medium">Free Tools Included</span>
            </div>
          </div>

          {/* Auth Card */}
          <div className="p-8 rounded-3xl border border-white/10" style={{ backgroundColor: 'rgba(20, 20, 35, 0.9)' }}>
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center">
                <LogIn className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">
                {isRegister ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-gray-500 mt-1">
                {isRegister ? 'Start your free 4-day trial' : 'Sign in to continue trading'}
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Google Button */}
            <div id="google-signin-button" className="flex justify-center mb-6"></div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px bg-white/10"></div>
              <span className="text-gray-500 text-sm">or continue with email</span>
              <div className="flex-1 h-px bg-white/10"></div>
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 focus:outline-none transition-all"
                    placeholder="John Doe"
                    required
                  />
                </div>
              )}
              
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 focus:outline-none transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 focus:outline-none transition-all pr-12"
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:shadow-xl hover:shadow-violet-500/25 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {isRegister ? 'Create Account' : 'Sign In'}
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            {/* Toggle */}
            <div className="mt-6 text-center">
              <button
                onClick={() => { setIsRegister(!isRegister); setError(''); }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                <span className="text-violet-400 font-medium">
                  {isRegister ? 'Sign In' : 'Sign Up Free'}
                </span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-gray-600 text-xs mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
