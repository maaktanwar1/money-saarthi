import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { motion } from 'framer-motion';
import {
  User, Mail, Phone, Shield, LogOut, ChevronRight, Crown,
  Bell, Calendar, CreditCard, Settings, Lock, ExternalLink, Sparkles
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

export default function UserSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {}
    }
    setLoading(false);
  }, []);

  const handleLogout = async () => {
    try {
      const sessionId = localStorage.getItem('session_id');
      const headers = sessionId ? { 'X-Session-ID': sessionId } : {};
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers
      });
    } catch (error) {}
    localStorage.removeItem('user');
    localStorage.removeItem('session_id');
    localStorage.removeItem('session_token');
    navigate('/login');
  };

  // Calculate days left
  const getDaysLeft = () => {
    if (!user?.subscription_end) return 0;
    try {
      const endDate = new Date(user.subscription_end);
      return Math.max(0, Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24)));
    } catch { return 0; }
  };

  const getPlanName = () => {
    if (!user?.is_paid) return 'Free';
    if (user.subscription_type === 'yearly') return 'Pro Annual';
    if (user.subscription_type === 'full_package') return 'VIP Package';
    return 'Plus Monthly';
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  const menuItems = [
    { icon: Shield, label: 'Security Settings', path: '/settings/security', desc: '2FA, Sessions, Passwords', gradient: 'from-emerald-500 to-teal-500' },
    { icon: Bell, label: 'Notifications', path: '/alerts', desc: 'Price alerts & notifications', gradient: 'from-blue-500 to-cyan-500' },
    { icon: CreditCard, label: 'Subscription', path: '/pricing', desc: 'Upgrade or manage plan', gradient: 'from-violet-500 to-purple-500' },
  ];

  return (
    <PageLayout>
      <div className="max-w-lg mx-auto space-y-4 pb-8">
        
        {/* Profile Card - Emergent Glassmorphism */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-2xl overflow-hidden"
        >
          {/* Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-purple-600/10 to-fuchsia-600/20" />
          <div className="absolute inset-0 backdrop-blur-xl bg-black/40 border border-white/[0.08] rounded-2xl" />
          
          <div className="relative p-5">
            <div className="flex items-center gap-4">
              {/* Avatar with Glow */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl blur-lg opacity-50" />
                {user?.picture ? (
                  <img src={user.picture} alt="" className="relative w-16 h-16 rounded-2xl object-cover ring-2 ring-violet-500/50" />
                ) : (
                  <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center ring-2 ring-violet-500/50">
                    <span className="text-2xl font-bold text-white">{user?.name?.[0] || 'U'}</span>
                  </div>
                )}
                {user?.is_paid && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center border-2 border-[#09090b] shadow-lg shadow-amber-500/30">
                    <Crown className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              
              {/* Info */}
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-white truncate">{user?.name || 'User'}</h2>
                <p className="text-sm text-zinc-400 truncate">{user?.email}</p>
                {user?.phone && (
                  <p className="text-xs text-zinc-500 mt-0.5">{user.phone}</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Subscription Card - Emergent Premium Gradient */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="relative rounded-2xl overflow-hidden"
        >
          {/* Animated Gradient Background for Paid Users */}
          {user?.is_paid ? (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-yellow-500/20 animate-pulse" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/50 to-zinc-900/50" />
          )}
          <div className="absolute inset-0 backdrop-blur-xl bg-black/30 border border-white/[0.08] rounded-2xl" />
          
          <div className="relative p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  user?.is_paid 
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/30' 
                    : 'bg-zinc-800'
                }`}>
                  <Crown className={`w-5 h-5 ${user?.is_paid ? 'text-white' : 'text-zinc-500'}`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{getPlanName()}</p>
                  {user?.is_paid && user?.subscription_end ? (
                    <p className="text-xs bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent font-medium">{getDaysLeft()} days remaining</p>
                  ) : (
                    <p className="text-xs text-zinc-500">Upgrade for premium features</p>
                  )}
                </div>
              </div>
              <button 
                onClick={() => navigate('/pricing')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  user?.is_paid 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40' 
                    : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40'
                }`}
              >
                {user?.is_paid ? 'Manage' : 'Upgrade'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Menu Items - Emergent Glass Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-2"
        >
          {menuItems.map((item, index) => (
            <motion.button
              key={item.path}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              onClick={() => navigate(item.path)}
              className="w-full relative rounded-xl overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/[0.03] to-white/[0.01] group-hover:from-white/[0.06] group-hover:to-white/[0.03] transition-all" />
              <div className="absolute inset-0 backdrop-blur-xl border border-white/[0.06] rounded-xl" />
              
              <div className="relative flex items-center gap-3 p-3">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center shadow-lg`}>
                  <item.icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-zinc-500">{item.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-0.5 transition-all" />
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* Logout Button - Emergent Danger Gradient */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          onClick={handleLogout}
          className="w-full relative rounded-2xl overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-rose-500/10 group-hover:from-red-500/20 group-hover:to-rose-500/20 transition-all" />
          <div className="absolute inset-0 backdrop-blur-xl border border-red-500/20 rounded-2xl" />
          
          <div className="relative flex items-center justify-center gap-2 p-4">
            <LogOut className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-400">Sign Out</span>
          </div>
        </motion.button>

        {/* App Info - Subtle */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center pt-4"
        >
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Sparkles className="w-3 h-3 text-violet-500" />
            <p className="text-xs bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent font-medium">Money Saarthi v2.0</p>
          </div>
          <p className="text-[10px] text-zinc-700">© 2026 All rights reserved</p>
        </motion.div>
      </div>
    </PageLayout>
  );
}
