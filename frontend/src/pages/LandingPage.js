import React, { useEffect, useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Zap, Target, BarChart3, Clock, Activity, 
  Eye, PieChart, BookOpen, Users, Star, Calendar, Calculator,
  Moon, Sun, ChevronRight, CheckCircle2, Sparkles, ArrowRight
} from 'lucide-react';
import { useTheme } from '../components/ThemeProvider';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

// TradeFinder-Style Feature Cards
const mainFeatures = [
  {
    id: 'option-apex',
    name: 'Option Apex',
    tagline: 'Track big player positions',
    description: 'Candle-by-candle analysis of how positions are being built in the options market',
    points: ['Track Big Player Positions', 'Identify The True Trend', 'Time your Entry - Exit'],
    icon: Activity,
    color: 'from-purple-500 to-indigo-600',
    path: '/options/chain'
  },
  {
    id: 'option-clock',
    name: 'Option Clock',
    tagline: 'Know institutional moves',
    description: 'Reveals exact moves made by major players in specific timeframes',
    points: ['Hold Winning Trades', 'Avoid False Breakouts', 'Know Institutional Positions'],
    icon: Clock,
    color: 'from-blue-500 to-cyan-600',
    path: '/tools/option-oi-chart'
  },
  {
    id: 'swing-spectrum',
    name: 'Swing Spectrum',
    tagline: 'Find breakout stocks',
    description: 'Stocks breaking barriers and signaling new trends and momentum',
    points: ['Find BO Stocks', 'Find Reversal Stocks', 'Get Broader Market Trend'],
    icon: TrendingUp,
    color: 'from-emerald-500 to-green-600',
    path: '/scanners/swing-spectrum'
  },
  {
    id: 'market-pulse',
    name: 'Market Pulse',
    tagline: 'Hot stocks in live market',
    description: 'Identifies stocks where big players are actively building positions',
    points: ['Find Hot Stocks', 'Track Volume Spikes', 'Spot Momentum Early'],
    icon: Zap,
    color: 'from-orange-500 to-red-600',
    path: '/scanners/market-pulse'
  },
  {
    id: 'sector-scope',
    name: 'Sector Scope',
    tagline: 'Sector momentum insights',
    description: 'Which sectors are driving market momentum and specific stocks within them',
    points: ['Sector Performance', 'Sector Rotation', 'Top Sector Stocks'],
    icon: PieChart,
    color: 'from-pink-500 to-rose-600',
    path: '/tools/sector-insights'
  },
  {
    id: 'insider-strategy',
    name: 'Insider Strategy',
    tagline: 'Backtested strategies',
    description: 'Trade without confusion using premium backtested strategies',
    points: ['AI Stock Screener', 'Pattern Recognition', 'Backtest Engine'],
    icon: Target,
    color: 'from-violet-500 to-purple-600',
    path: '/tools/ai-screener'
  }
];

// Utility Features
const utilityFeatures = [
  { name: 'Trading Journal', icon: BookOpen, desc: 'Record trades, improve & became profitable' },
  { name: 'FII-DII Data', icon: Users, desc: 'Insights into institutional positioning' },
  { name: 'Watchlist', icon: Star, desc: 'Monitor stocks with custom watchlist' },
  { name: 'Calendar', icon: Calendar, desc: 'Spot market volatility events' },
  { name: 'Calculator', icon: Calculator, desc: 'Risk & position calculators' },
  { name: 'Index Mover', icon: BarChart3, desc: 'See which stocks move the index' }
];

function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleMode, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('features');

  const handleCredentialResponse = useCallback(async (response) => {
    try {
      const result = await axios.post(
        `${BACKEND_URL}/api/auth/google`,
        { credential: response.credential },
        { withCredentials: true }
      );
      
      const { user, needs_profile } = result.data;
      
      if (needs_profile) {
        navigate('/dashboard', { state: { user, showProfileForm: true } });
      } else {
        navigate('/dashboard', { state: { user } });
      }
    } catch (error) {
      console.error('Login failed:', error);
      // For now, navigate anyway in development
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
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
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b" style={{ borderColor: 'var(--theme-border)', backgroundColor: 'var(--theme-surface-alpha)' }}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <MoneySaarthiLogo size="sm" showText={true} />
          
          <div className="flex items-center gap-4">
            <button
              onClick={toggleMode}
              className="p-2 rounded-xl transition-all duration-300 hover:scale-105"
              style={{ backgroundColor: 'var(--theme-surface)', border: '1px solid var(--theme-border)' }}
            >
              {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            </button>
            
            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
              className="hidden sm:flex"
            >
              Login Now
            </Button>
            
            <Button 
              className="bg-gradient-to-r from-emerald-500 to-green-600 text-white"
              onClick={() => navigate('/pricing')}
            >
              Buy Now
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section - Compact on mobile */}
      <section className="pt-20 sm:pt-24 pb-6 sm:pb-12 px-3 sm:px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full mb-4 sm:mb-6 text-xs sm:text-sm"
            style={{ backgroundColor: 'var(--theme-primary-alpha)', color: 'var(--theme-primary)' }}>
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
            India's No.1 Trade Finder
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 sm:mb-6" style={{ color: 'var(--theme-text)' }}>
            Money Saarthi
          </h1>
          
          <div className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
            <p className="text-sm sm:text-xl md:text-2xl flex items-center justify-center gap-1.5 sm:gap-2" style={{ color: 'var(--theme-text-secondary)' }}>
              <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6 text-emerald-500" />
              Find Best Trades In Live Market
            </p>
            <p className="text-sm sm:text-xl md:text-2xl flex items-center justify-center gap-1.5 sm:gap-2" style={{ color: 'var(--theme-text-secondary)' }}>
              <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6 text-emerald-500" />
              Properly Entry & Exit Trade
            </p>
            <p className="text-sm sm:text-xl md:text-2xl flex items-center justify-center gap-1.5 sm:gap-2" style={{ color: 'var(--theme-text-secondary)' }}>
              <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6 text-emerald-500" />
              Use Small Capital Efficiently
            </p>
          </div>

          {/* Auth Buttons - Compact on mobile */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div id="google-signin-button"></div>
            
            <Button 
              size="lg"
              className="bg-gradient-to-r from-emerald-500 to-green-600 text-white px-6 sm:px-8 h-10 sm:h-12 text-sm sm:text-base"
              onClick={() => navigate('/pricing')}
            >
              Buy Now <ArrowRight className="ml-1.5 sm:ml-2 w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
          
          {/* Quick Access - Skip login for demo */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
            <span>or</span>
            <button 
              onClick={() => navigate('/')}
              className="text-primary underline hover:no-underline"
            >
              Continue to Dashboard →
            </button>
          </div>
        </div>
      </section>

      {/* Main Features Grid - Horizontal scroll on mobile */}
      <section className="py-6 sm:py-12 px-3 sm:px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Mobile: Horizontal scroll */}
          <div className="flex sm:hidden overflow-x-auto gap-3 pb-4 -mx-3 px-3 snap-x snap-mandatory scrollbar-hide">
            {mainFeatures.map((feature) => (
              <Card 
                key={feature.id}
                className="group cursor-pointer overflow-hidden transition-all duration-300 min-w-[200px] snap-start"
                style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
                onClick={() => navigate(feature.path)}
              >
                <CardContent className="p-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-3`}>
                    <feature.icon className="w-5 h-5 text-white" />
                  </div>
                  
                  <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--theme-text)' }}>
                    {feature.name}
                  </h3>
                  <p className="text-[10px] mb-2" style={{ color: 'var(--theme-text-secondary)' }}>
                    {feature.tagline}
                  </p>
                  
                  <ul className="space-y-1">
                    {feature.points.slice(0, 2).map((point, idx) => (
                      <li key={idx} className="flex items-center gap-1 text-[10px]" style={{ color: 'var(--theme-text)' }}>
                        <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Desktop: Grid */}
          <div className="hidden sm:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mainFeatures.map((feature) => (
              <Card 
                key={feature.id}
                className="group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]"
                style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
                onClick={() => navigate(feature.path)}
              >
                <CardContent className="p-6">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--theme-text)' }}>
                    {feature.name}
                  </h3>
                  <p className="text-sm mb-3" style={{ color: 'var(--theme-text-secondary)' }}>
                    {feature.tagline}
                  </p>
                  
                  <ul className="space-y-2">
                    {feature.points.map((point, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm" style={{ color: 'var(--theme-text)' }}>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="mt-4 flex items-center text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Utility Features - Compact on mobile */}
      <section className="py-6 sm:py-12 px-3 sm:px-4" style={{ backgroundColor: 'var(--theme-surface)' }}>
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-lg sm:text-2xl font-bold text-center mb-4 sm:mb-8" style={{ color: 'var(--theme-text)' }}>
            Unlock Everything
          </h2>
          
          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
            {utilityFeatures.map((feature, idx) => (
              <div 
                key={idx}
                className="p-2 sm:p-4 rounded-lg sm:rounded-xl text-center transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: 'var(--theme-background)', border: '1px solid var(--theme-border)' }}
              >
                <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-1.5 sm:mb-3">
                  <feature.icon className="w-4 h-4 sm:w-6 sm:h-6 text-primary" />
                </div>
                <p className="text-[10px] sm:text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{feature.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Hidden on mobile */}
      <section className="py-8 sm:py-16 px-3 sm:px-4 hidden sm:block">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4" style={{ color: 'var(--theme-text)' }}>
            Start Trading Smarter Today
          </h2>
          <p className="text-sm sm:text-lg mb-6 sm:mb-8" style={{ color: 'var(--theme-text-secondary)' }}>
            Join thousands of traders who use Money Saarthi to find the best trades in live market
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button 
              size="lg"
              variant="outline"
              onClick={() => navigate('/')}
              className="w-full sm:w-auto"
            >
              Login Now
            </Button>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-emerald-500 to-green-600 text-white w-full sm:w-auto"
              onClick={() => navigate('/pricing')}
            >
              Buy Now - Get Started
            </Button>
          </div>
        </div>
      </section>

      {/* Footer - Compact on mobile */}
      <footer className="py-4 sm:py-8 px-3 sm:px-4 border-t" style={{ borderColor: 'var(--theme-border)' }}>
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-2">
              <MoneySaarthiLogo size="xs" showText={true} />
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[10px] sm:text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              <Link to="/legal/disclaimer" className="hover:text-primary">Disclaimer</Link>
              <Link to="/legal/privacy" className="hover:text-primary">Privacy</Link>
              <Link to="/legal/terms" className="hover:text-primary">Terms</Link>
              <Link to="/legal/refund" className="hover:text-primary">Refund</Link>
            </div>
            
            <p className="text-[10px] sm:text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
              © 2026 Money Saarthi
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
