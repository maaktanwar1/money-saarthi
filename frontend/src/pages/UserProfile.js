import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, Input, Button, Badge, Tabs, Select, MenuItem } from '../components/ui';
import { formatINR, isAdmin } from '../lib/utils';
import { getUserSubscription, hasProAccess, PLANS } from './Pricing';
import { getTokenBalance, getTokenPackages, rechargeTokens, getTokenHistory } from '../services/tokenService';
import { fetchWithAuth } from '../config/api';
import {
  Crown, Check, X, ArrowRight, Calendar, CreditCard, Shield, Sparkles,
  Zap, CheckCircle2, BarChart3, LogOut, Coins, Package, Star,
  History, Brain, Target, ShieldCheck
} from 'lucide-react';

// TokenPackageCard
const TokenPackageCard = ({ pkg, isPopular, isSelected, onSelect }) => {
  const getIcon = () => {
    switch(pkg.id) {
      case 'starter': return <Package className="w-6 h-6" />;
      case 'basic': return <Zap className="w-6 h-6" />;
      case 'pro': return <Star className="w-6 h-6" />;
      case 'unlimited': return <Crown className="w-6 h-6" />;
      default: return <Package className="w-6 h-6" />;
    }
  };

  const iconStyles = {
    starter: 'bg-blue-500/15 text-blue-500',
    basic: 'bg-emerald-500/15 text-emerald-500',
    pro: 'bg-violet-500/15 text-violet-500',
    unlimited: 'bg-amber-500/15 text-amber-500',
  };

  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card
        onClick={() => onSelect(pkg)}
        className={`cursor-pointer transition-all duration-200 relative overflow-hidden ${
          isSelected ? 'ring-2 ring-indigo-500 border-indigo-500' : ''
        } ${isPopular && !isSelected ? 'border-amber-500/30' : ''}`}
      >
        {isPopular && (
          <div className="absolute top-0 right-0 bg-amber-500 text-black text-xs font-bold px-3 py-1 rounded-bl-lg">
            POPULAR
          </div>
        )}
        <CardContent className="p-6">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${iconStyles[pkg.id] || iconStyles.starter}`}>
            {getIcon()}
          </div>
          <p className="text-lg font-bold mb-1">{pkg.name}</p>
          <p className="text-3xl font-bold mb-1 font-mono">
            {pkg.tokens}<span className="text-sm text-secondary ml-2">tokens</span>
          </p>
          <div className="flex items-baseline gap-2 mb-4">
            <p className="text-2xl font-bold text-indigo-400 font-mono">{'\u20B9'}{pkg.price}</p>
            <p className="text-xs text-secondary">({'\u20B9'}{pkg.price_per_token}/token)</p>
          </div>
          <div className="flex flex-col gap-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-secondary">
              <Check className="w-4 h-4 text-emerald-500" />
              <p className="text-sm text-secondary">{Math.floor(pkg.tokens / 20)} Portfolio Analyses</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-secondary">
              <Check className="w-4 h-4 text-emerald-500" />
              <p className="text-sm text-secondary">{Math.floor(pkg.tokens / 10)} Strategy Suggestions</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-secondary">
              <Check className="w-4 h-4 text-emerald-500" />
              <p className="text-sm text-secondary">Never expires</p>
            </div>
          </div>
          <Button variant={isSelected ? 'default' : 'outline'} className="w-full">
            {isSelected ? <><Check className="w-4 h-4 mr-2" />Selected</> : 'Select Package'}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Token Payment Modal
const DEFAULT_UPI = { upi_number: '9818856552', payee_name: 'mspay', upi_id: 'gpay-11206998739@okbizaxis' };

const TokenPaymentModal = ({ pkg, onClose, onSuccess }) => {
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [upiConfig, setUpiConfig] = useState(DEFAULT_UPI);

  useEffect(() => {
    fetchWithAuth('/payment/upi-config').then(res => res.json()).then(data => {
      if (data?.upi_number) setUpiConfig(data);
    }).catch(() => {});
  }, []);

  const getQrUrl = () => {
    const upiId = upiConfig.upi_id || `${upiConfig.upi_number}@ybl`;
    const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiConfig.payee_name)}&am=${pkg.price}&cu=INR`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiLink)}`;
  };

  const handleSubmit = async () => {
    if (!transactionId.trim()) return;
    setLoading(true);
    try {
      const result = await rechargeTokens(pkg.id, transactionId.trim());
      if (result.success) { setSubmitted(true); setTimeout(() => onSuccess(result), 1500); }
      else { alert(result.error || 'Submission failed. Try again.'); }
    } catch (err) { alert(err.message || 'Error submitting payment'); }
    finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg"
      >
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <p className="text-xl font-bold">Complete Payment</p>
            <p className="text-sm text-secondary">{pkg.name} - {pkg.tokens} tokens for {'\u20B9'}{pkg.price}</p>
          </div>
          {submitted ? (
            <div className="p-8 text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <p className="text-xl font-bold mb-2">Payment Submitted!</p>
              <p className="text-secondary">Tokens will be added after verification.</p>
            </div>
          ) : (
            <div className="p-6">
              <div className="flex flex-col gap-5">
                <div className="bg-white/5 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold">1</div>
                    <p className="font-semibold">Scan QR code to pay {'\u20B9'}{pkg.price}</p>
                  </div>
                  <div className="flex justify-center p-4 bg-white rounded-xl">
                    <img src={getQrUrl()} alt="UPI QR Code" className="w-56 h-56" />
                  </div>
                  <p className="text-xs text-secondary mt-3 text-center">
                    Open PhonePe, Google Pay, Paytm or any UPI app and scan this QR code
                  </p>
                  <p className="text-xs text-secondary text-center mt-1">
                    UPI ID: <span className="font-mono font-semibold">{upiConfig.upi_id || `${upiConfig.upi_number}@ybl`}</span>
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold">2</div>
                    <p className="font-semibold">Enter Transaction ID / UTR</p>
                  </div>
                  <input
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-indigo-500/40 font-mono"
                    value={transactionId}
                    onChange={e => setTransactionId(e.target.value)}
                    placeholder="Enter 12-digit UTR number"
                  />
                </div>
                <Button onClick={handleSubmit} disabled={!transactionId.trim() || loading} className="w-full h-12 text-base">
                  {loading ? 'Submitting...' : 'Submit Payment'}
                </Button>
                <button
                  onClick={onClose}
                  className="w-full text-sm text-secondary cursor-pointer bg-transparent border-none hover:text-primary transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

// Re-export isAdmin from utils for backward compatibility
export { isAdmin } from '../lib/utils';

export const getUserFromStorage = () => {
  try {
    const stored = localStorage.getItem('ms_user');
    if (stored) return JSON.parse(stored);
  } catch (e) {}
  return null;
};

export const saveUserToStorage = (user) => {
  localStorage.setItem('ms_user', JSON.stringify(user));
};

export const clearUserFromStorage = () => {
  localStorage.removeItem('ms_user');
};

export default function UserProfile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [subscription, setSubscription] = useState({ plan: 'free', status: 'inactive' });

  // Token states
  const [tokenPackages, setTokenPackages] = useState([]);
  const [selectedTokenPkg, setSelectedTokenPkg] = useState(null);
  const [showTokenPayment, setShowTokenPayment] = useState(false);
  const [tokenBalance, setTokenBalance] = useState(0);
  const [tokenHistory, setTokenHistory] = useState([]);

  // Load token data
  const loadTokenData = useCallback(async () => {
    try {
      const [packagesRes, balanceRes, historyRes] = await Promise.all([
        getTokenPackages(), getTokenBalance(), getTokenHistory()
      ]);
      setTokenPackages(packagesRes.packages || []);
      setTokenBalance(balanceRes.balance || 0);
      setTokenHistory(historyRes.history || []);
    } catch (e) { /* token data fetch failed - show defaults */ }
  }, []);

  useEffect(() => {
    const storedUser = getUserFromStorage();
    if (storedUser) {
      setUser(storedUser);
      setSubscription(getUserSubscription());
      loadTokenData();
    } else {
      navigate('/login');
    }
  }, [navigate, loadTokenData]);

  const userIsAdmin = user ? isAdmin(user.email) : false;

  // Profile handlers
  const handleSaveProfile = () => {
    const updatedUser = { ...user, ...editForm };
    updatedUser.isAdmin = isAdmin(updatedUser.email);
    setUser(updatedUser);
    saveUserToStorage(updatedUser);
    setIsEditing(false);
  };

  const handleLogout = () => {
    clearUserFromStorage();
    navigate('/');
  };

  if (!user) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  // Token handlers
  const handleSelectTokenPkg = (pkg) => { setSelectedTokenPkg(pkg); setShowTokenPayment(true); };
  const handleTokenPaymentSuccess = (result) => {
    setTokenBalance(result.new_balance);
    setShowTokenPayment(false);
    setSelectedTokenPkg(null);
    getTokenHistory().then(res => setTokenHistory(res.history || []));
  };

  // Build tabs
  const profileTabs = [
    { id: 'profile', label: '\u{1F464} Profile' },
    { id: 'stats', label: '\u{1F4CA} Stats' },
    { id: 'tokens', label: '\u{1FA99} AI Tokens' },
    { id: 'subscription', label: '\u{1F48E} Subscription' },
    { id: 'security', label: '\u{1F512} Security' },
  ];

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/profile')} path="/profile" />
      <PageHeader
        title="My Profile"
        description="Manage your account and preferences"
      />

      <Section>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-6">
          {/* LEFT SIDEBAR - Profile Card */}
          <div>
            <Card className="text-center sticky top-12">
              <CardContent className="pt-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-indigo-500 to-teal-600 flex items-center justify-center text-2xl font-bold text-white mb-3">
                  {user.name?.charAt(0) || 'U'}
                </div>
                <p className="text-lg font-bold">{user.name}</p>
                <p className="text-xs text-secondary">{user.email}</p>

                <div className="flex justify-center gap-2 mt-3">
                  <Badge variant={user.plan === 'premium' ? 'default' : 'secondary'}>
                    {user.plan === 'premium' ? '\u2B50 Premium' : 'Free Plan'}
                  </Badge>
                  {userIsAdmin && (
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                      {'\u{1F451}'} Admin
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-border">
                  <div>
                    <p className="text-xl font-bold text-indigo-400 font-mono">{user.stats?.totalTrades || 0}</p>
                    <p className="text-xs text-secondary">Trades</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-emerald-500 font-mono">{user.stats?.winRate || 0}%</p>
                    <p className="text-xs text-secondary">Win Rate</p>
                  </div>
                </div>

                {/* Admin link */}
                {userIsAdmin && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <Button variant="outline" className="w-full" onClick={() => navigate('/admin')}>
                      <Crown className="w-4 h-4 mr-2" />
                      Admin Panel
                    </Button>
                  </div>
                )}

                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full mt-4 text-red-500 border-red-500/20 hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT - Main Content */}
          <div>
            {/* Tab Navigation */}
            <div>
              <Tabs
                tabs={profileTabs}
                activeTab={activeTab}
                onChange={setActiveTab}
              />
            </div>

            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <Card className="mt-6">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Profile Information</CardTitle>
                  {!isEditing && (
                    <Button variant="outline" size="sm" onClick={() => { setEditForm(user); setIsEditing(true); }}>
                      Edit Profile
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div className="flex flex-col gap-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm text-secondary block mb-2">Full Name</label>
                          <Input value={editForm.name || ''} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                        </div>
                        <div>
                          <label className="text-sm text-secondary block mb-2">Email</label>
                          <Input type="email" value={editForm.email || ''} onChange={e => setEditForm({...editForm, email: e.target.value})} />
                          {isAdmin(editForm.email) && <p className="text-xs text-red-500 mt-1">{'\u{1F451}'} This email has admin privileges</p>}
                        </div>
                        <div>
                          <label className="text-sm text-secondary block mb-2">Phone</label>
                          <Input value={editForm.phone || ''} onChange={e => setEditForm({...editForm, phone: e.target.value})} />
                        </div>
                        <div>
                          <label className="text-sm text-secondary block mb-2">Default Index</label>
                          <Select
                            value={editForm.preferences?.defaultIndex || 'NIFTY'}
                            onChange={e => setEditForm({ ...editForm, preferences: {...editForm.preferences, defaultIndex: e.target.value} })}
                          >
                            <MenuItem value="NIFTY">NIFTY</MenuItem>
                            <MenuItem value="BANKNIFTY">BANKNIFTY</MenuItem>
                            <MenuItem value="FINNIFTY">FINNIFTY</MenuItem>
                          </Select>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button onClick={handleSaveProfile}>Save Changes</Button>
                        <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {[
                        { label: 'Full Name', value: user.name },
                        { label: 'Email', value: user.email },
                        { label: 'Phone', value: user.phone || 'Not set' },
                        { label: 'Member Since', value: new Date(user.joinedAt).toLocaleDateString() },
                        { label: 'Default Index', value: user.preferences?.defaultIndex || 'NIFTY' },
                      ].map(item => (
                        <div key={item.label} className="flex justify-between py-3 border-b border-border/50">
                          <p className="text-secondary">{item.label}</p>
                          <p className="font-medium">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* TRADING STATS TAB */}
            {activeTab === 'stats' && (
              <div className="flex flex-col gap-6 mt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Trades', value: user.stats?.totalTrades || 0, icon: '\u{1F4CA}' },
                    { label: 'Win Rate', value: `${user.stats?.winRate || 0}%`, icon: '\u{1F3AF}', color: 'text-emerald-500' },
                    { label: 'Total P&L', value: formatINR(user.stats?.totalPnL || 0), icon: '\u{1F4B0}', color: user.stats?.totalPnL >= 0 ? 'text-emerald-500' : 'text-red-500' },
                    { label: 'Win Streak', value: user.stats?.streak || 0, icon: '\u{1F525}' },
                  ].map(stat => (
                    <Card key={stat.label} className="p-4 text-center">
                      <p className="text-2xl mb-2">{stat.icon}</p>
                      <p className={`text-2xl font-bold font-mono ${stat.color || ''}`}>{stat.value}</p>
                      <p className="text-xs text-secondary">{stat.label}</p>
                    </Card>
                  ))}
                </div>
                <Card>
                  <CardHeader><CardTitle>Performance Overview</CardTitle></CardHeader>
                  <CardContent>
                    <div className="h-48 flex items-center justify-center text-secondary">
                      <p>Connect your broker to see detailed performance analytics</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* SUBSCRIPTION TAB */}
            {activeTab === 'subscription' && (
              <div className="flex flex-col gap-6 mt-6">
                <Card className={`border-2 ${hasProAccess() ? 'border-indigo-500 bg-indigo-500/5' : 'border-border'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${hasProAccess() ? 'bg-indigo-500/20' : 'bg-slate-500/20'}`}>
                            <Crown className="w-6 h-6" style={{ color: hasProAccess() ? '#6366f1' : '#94a3b8' }} />
                          </div>
                          <div>
                            <p className="text-2xl font-bold">{hasProAccess() ? 'Pro Plan' : 'Free Plan'}</p>
                            <p className="text-sm text-secondary">
                              {hasProAccess() ? `${subscription.billingCycle === 'yearly' ? 'Annual' : 'Monthly'} subscription` : 'Limited access to features'}
                            </p>
                          </div>
                        </div>
                        {hasProAccess() && subscription.expiresAt && (
                          <div className="flex items-center gap-2 mt-4 text-sm">
                            <Calendar className="w-4 h-4 text-secondary" />
                            <p className="text-secondary text-sm">
                              Renews on {new Date(subscription.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                          </div>
                        )}
                      </div>
                      {hasProAccess() ? (
                        <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">Active</Badge>
                      ) : (
                        <Button onClick={() => navigate('/pricing')} className="bg-gradient-to-r from-indigo-500 to-emerald-600 text-white">
                          <Crown className="w-4 h-4 mr-2" />Upgrade to Pro
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Plan Features</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className={`p-5 rounded-xl border ${!hasProAccess() ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-border'}`}>
                        <div className="flex items-center gap-2 mb-4">
                          <p className="text-lg font-bold">Free</p>
                          {!hasProAccess() && <Badge variant="outline" className="text-xs">Current</Badge>}
                        </div>
                        <ul className="flex flex-col gap-3 list-none p-0 m-0">
                          {PLANS.free.features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              {feature.included
                                ? <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                                : <X className="w-4 h-4 text-slate-500 flex-shrink-0" />
                              }
                              <p className={`text-sm ${!feature.included ? 'text-secondary' : ''}`}>{feature.name}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className={`p-5 rounded-xl border ${hasProAccess() ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-border'}`}>
                        <div className="flex items-center gap-2 mb-4">
                          <Crown className="w-5 h-5 text-indigo-400" />
                          <p className="text-lg font-bold">Pro</p>
                          {hasProAccess() && <Badge className="text-xs bg-indigo-500">Current</Badge>}
                        </div>
                        <ul className="flex flex-col gap-3 list-none p-0 m-0">
                          {PLANS.pro.features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                              <p className="text-sm">{feature.name}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    {!hasProAccess() && (
                      <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 to-amber-500/10 border border-indigo-500/20">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                          <div>
                            <div className="flex items-center gap-2 font-medium">
                              <Sparkles className="w-4 h-4 text-indigo-400" />
                              <p className="font-medium">Upgrade to Pro and unlock everything</p>
                            </div>
                            <p className="text-sm text-secondary mt-1">Starting at just {'\u20B9'}899/month or {'\u20B9'}4,999/year (save 53%)</p>
                          </div>
                          <Button onClick={() => navigate('/pricing')}>View Plans<ArrowRight className="w-4 h-4 ml-2" /></Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {hasProAccess() && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5" />Billing & Payment</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between p-4 rounded-lg bg-white/5">
                          <div>
                            <p className="font-medium">Current Plan</p>
                            <p className="text-sm text-secondary">Pro - {subscription.billingCycle === 'yearly' ? '\u20B94,999/year' : '\u20B9899/month'}</p>
                          </div>
                          <Button variant="outline" onClick={() => navigate('/pricing')}>Change Plan</Button>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-lg bg-white/5">
                          <div>
                            <p className="font-medium">Next Billing Date</p>
                            <p className="text-sm text-secondary">{subscription.expiresAt ? new Date(subscription.expiresAt).toLocaleDateString('en-IN') : 'N/A'}</p>
                          </div>
                          <Badge variant="success">Auto-renew On</Badge>
                        </div>
                        <div className="pt-4 border-t border-border">
                          <p className="text-sm text-secondary">Need help? Contact support at support@moneysaarthi.com</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <Card className="mt-6">
                <CardHeader><CardTitle>Security Settings</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-6">
                    {[
                      { title: 'Change Password', desc: 'Update your account password', action: 'Change' },
                      { title: 'Two-Factor Authentication', desc: 'Add an extra layer of security', action: 'Enable' },
                      { title: 'Active Sessions', desc: 'Manage your logged in devices', action: 'View' },
                    ].map(item => (
                      <div key={item.title} className="flex items-center justify-between p-4 rounded-lg bg-white/5">
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-secondary">{item.desc}</p>
                        </div>
                        <Button variant="outline">{item.action}</Button>
                      </div>
                    ))}
                    <div className="pt-4 border-t border-border">
                      <Button variant="outline" className="text-red-500 border-red-500/20 hover:bg-red-500/10">Delete Account</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI TOKENS TAB */}
            {activeTab === 'tokens' && (
              <div className="flex flex-col gap-6 mt-6">
                {/* Current Balance */}
                <div className="flex flex-wrap items-center gap-6 p-6 rounded-2xl bg-gradient-to-r from-indigo-500/20 to-violet-500/20 border border-indigo-500/20">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
                      <Coins className="w-7 h-7 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-sm text-secondary">Current Balance</p>
                      <p className="text-4xl font-bold font-mono">
                        {tokenBalance} <span className="text-lg text-secondary">tokens</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-wrap gap-4 justify-end">
                    <div className="text-center p-4 rounded-xl bg-white/5">
                      <p className="text-2xl font-bold font-mono">{Math.floor(tokenBalance / 20)}</p>
                      <p className="text-xs text-secondary">Portfolio Analyses</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-white/5">
                      <p className="text-2xl font-bold font-mono">{Math.floor(tokenBalance / 10)}</p>
                      <p className="text-xs text-secondary">Strategy Suggestions</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-white/5">
                      <p className="text-2xl font-bold font-mono">{Math.floor(tokenBalance / 5)}</p>
                      <p className="text-xs text-secondary">Trade Analyses</p>
                    </div>
                  </div>
                </div>

                {/* Token Costs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { action: 'Portfolio Review', tokens: 20, icon: <BarChart3 className="w-5 h-5" /> },
                    { action: 'Strategy Suggestion', tokens: 10, icon: <Target className="w-5 h-5" /> },
                    { action: 'Risk Assessment', tokens: 8, icon: <ShieldCheck className="w-5 h-5" /> },
                    { action: 'Trade Analysis', tokens: 5, icon: <Brain className="w-5 h-5" /> },
                  ].map(item => (
                    <Card key={item.action} className="text-center">
                      <CardContent className="p-4">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center mx-auto mb-3 text-indigo-400">{item.icon}</div>
                        <p className="text-sm font-medium mb-1">{item.action}</p>
                        <Badge variant="secondary">{item.tokens} tokens</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Bot Token Costs */}
                <div className="mt-6">
                  <p className="text-lg font-semibold mb-4">{'\u{1F916}'} Algo Bot Costs</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { name: 'VWAP Momentum', tokens: 15, color: '#3b82f6', desc: 'Basic bot' },
                      { name: 'Delta Neutral', tokens: 40, color: '#10b981', desc: 'Iron Condor / Butterfly / Strangle' },
                      { name: 'QuantStrangle AI', tokens: 60, color: '#a855f7', desc: 'AI + Auto Hedging' },
                    ].map(item => (
                      <Card key={item.name} className="text-center">
                        <CardContent className="p-4">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: `${item.color}26`, color: item.color }}>
                            <Brain className="w-5 h-5" />
                          </div>
                          <p className="text-sm font-medium mb-1">{item.name}</p>
                          <p className="text-xs text-secondary mb-2">{item.desc}</p>
                          <Badge variant="secondary" style={{ color: item.color }}>{item.tokens} tokens</Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Token Packages */}
                <div>
                  <p className="text-xl font-bold mb-6">Choose a Package</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tokenPackages.map(pkg => (
                      <TokenPackageCard key={pkg.id} pkg={pkg} isPopular={pkg.id === 'pro'}
                        isSelected={selectedTokenPkg?.id === pkg.id} onSelect={handleSelectTokenPkg} />
                    ))}
                  </div>
                </div>

                {/* Token History */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><History className="w-5 h-5" />Token History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!tokenHistory || tokenHistory.length === 0 ? (
                      <div className="py-8 text-center">
                        <History className="w-10 h-10 text-secondary mx-auto mb-3" />
                        <p className="text-secondary">No token history yet</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {tokenHistory.slice(0, 10).map((item, i) => (
                          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.tokens > 0 ? 'bg-emerald-500/15' : 'bg-red-500/15'}`}>
                                {item.tokens > 0
                                  ? <Coins className="w-4 h-4 text-emerald-500" />
                                  : <Brain className="w-4 h-4 text-red-500" />
                                }
                              </div>
                              <div>
                                <p className="text-sm font-medium">{item.type === 'purchase' ? `Purchased ${item.package}` : item.action}</p>
                                <p className="text-xs text-secondary">{new Date(item.timestamp).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <p className={`font-bold font-mono ${item.tokens > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                              {item.tokens > 0 ? '+' : ''}{item.tokens}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Token Payment Modal */}
                <AnimatePresence>
                  {showTokenPayment && selectedTokenPkg && (
                    <TokenPaymentModal pkg={selectedTokenPkg}
                      onClose={() => { setShowTokenPayment(false); setSelectedTokenPkg(null); }}
                      onSuccess={handleTokenPaymentSuccess} />
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </Section>
    </PageLayout>
  );
}
