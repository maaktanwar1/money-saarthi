/**
 * Admin Panel - Super Admin Dashboard
 * Complete platform control with user management, payments, signals & settings
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import { Card, CardHeader, CardTitle, CardContent, Input, Button, Badge, Tabs } from '../components/ui';
import { formatINR } from '../lib/utils';
import { getUserFromStorage, isAdmin } from './UserProfile';
import * as adminService from '../services/adminService';
import { useConfirm } from '../hooks/useConfirm';
import {
  Users, Crown, TrendingUp, DollarSign, Activity, Settings, Shield,
  Bell, FileText, BarChart3, Zap, AlertTriangle, CheckCircle, XCircle,
  Search, Filter, Download, RefreshCw, Eye, Edit, Trash2, UserPlus,
  CreditCard, Calendar, Mail, Send, Database, Server, Globe, Lock, Clock
} from 'lucide-react';

// ===============================================================================
// ADMIN PANEL - Enhanced Super Admin Dashboard with Real Data
// ===============================================================================

export default function AdminPanel() {
  const navigate = useNavigate();
  const [ConfirmEl, confirmAction] = useConfirm();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [refreshKey, setRefreshKey] = useState(0);

  // Real data states
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [signals, setSignals] = useState([]);
  const [stats, setStats] = useState({});
  const [systemConfig, setSystemConfig] = useState({});
  const [paymentConfig, setPaymentConfig] = useState({});

  // Signal form state
  const [signalForm, setSignalForm] = useState({
    symbol: '',
    type: 'BUY',
    confidence: 75,
    targetPrice: '',
    rationale: ''
  });

  // Broadcast form state
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    audience: 'all',
    priority: 'normal'
  });

  // Load data function
  const loadData = useCallback(async () => {
    const currentUser = getUserFromStorage();
    if (currentUser) {
      adminService.saveUserToList(currentUser);
    }

    let fetchedUsers = [];
    try {
      fetchedUsers = await adminService.fetchUsersFromBackend();
      setUsers(fetchedUsers);
    } catch (e) {
      console.error('Error loading users:', e);
      fetchedUsers = adminService.getAllUsers();
      setUsers(fetchedUsers);
    }

    const [userStats, revenueStats, pendingPayments, sysConfig, pmtConfig] = await Promise.all([
      adminService.getUserStats().catch(() => ({})),
      adminService.getRevenueStats().catch(() => ({})),
      adminService.getAllTransactions().catch(() => []),
      adminService.getSystemConfig().catch(() => ({})),
      adminService.getPaymentConfig().catch(() => ({})),
    ]);
    const signalStats = adminService.getSignalStats();

    setStats({
      ...userStats,
      ...signalStats,
      totalUsers: userStats.totalUsers || fetchedUsers.length,
      activeUsers: userStats.activeUsers || fetchedUsers.filter(u => !u.is_blocked).length,
      paidUsers: userStats.proUsers || revenueStats.paidUsers || 0,
      freeAccessUsers: userStats.freeAccessUsers || revenueStats.freeAccessUsers || 0,
      blockedUsers: userStats.blockedUsers || 0,
      pendingPayments: pendingPayments.length || 0,
    });

    setTransactions(pendingPayments);
    setSignals(adminService.getAllSignals());
    setSystemConfig(sysConfig);
    setPaymentConfig(pmtConfig);
  }, []);

  useEffect(() => {
    const storedUser = getUserFromStorage();
    if (storedUser && isAdmin(storedUser.email)) {
      setUser(storedUser);
      setIsAuthorized(true);
      loadData();
    } else {
      setIsAuthorized(false);
    }
  }, [loadData, refreshKey]);

  const handleRefresh = () => setRefreshKey(k => k + 1);

  const handleDeleteUser = async (email) => {
    const ok = await confirmAction({
      title: 'Delete User',
      message: `Are you sure you want to delete user ${email}?`,
      confirmText: 'Delete',
      variant: 'destructive',
    });
    if (ok) {
      await adminService.deleteUser(email);
      loadData();
    }
  };

  const handleToggleUserStatus = async (email, currentStatus) => {
    const isBlocked = currentStatus === 'active';
    await adminService.updateUser(email, { is_blocked: isBlocked });
    loadData();
  };

  const handleGenerateSignal = () => {
    if (!signalForm.symbol) { alert('Please enter a symbol'); return; }
    adminService.addSignal(signalForm);
    setSignalForm({ symbol: '', type: 'BUY', confidence: 75, targetPrice: '', rationale: '' });
    loadData();
    alert('Signal broadcasted successfully!');
  };

  const handleCloseSignal = (id) => {
    adminService.updateSignal(id, { status: 'closed' });
    loadData();
  };

  const handleDeleteSignal = async (id) => {
    const ok = await confirmAction({
      title: 'Delete Signal',
      message: 'Are you sure you want to delete this signal?',
      confirmText: 'Delete',
      variant: 'destructive',
    });
    if (ok) {
      adminService.deleteSignal(id);
      loadData();
    }
  };

  const handleBroadcast = () => {
    if (!broadcastForm.title || !broadcastForm.message) { alert('Please fill in title and message'); return; }
    adminService.addAnnouncement(broadcastForm);
    setBroadcastForm({ title: '', message: '', audience: 'all', priority: 'normal' });
    alert('Broadcast sent successfully!');
  };

  const handleSaveConfig = async () => {
    await adminService.updateSystemConfig(systemConfig);
    alert('Configuration saved!');
  };

  const handleSavePaymentConfig = async () => {
    await adminService.updatePaymentConfig(paymentConfig);
    alert('Payment settings saved successfully!');
  };

  const handleExportData = () => {
    const data = adminService.exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneysaarthi_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleClearCache = async () => {
    const ok = await confirmAction({
      title: 'Clear Cache',
      message: 'This will clear all cached data. Continue?',
      confirmText: 'Clear Cache',
      variant: 'destructive',
    });
    if (ok) {
      adminService.clearAllCache();
      alert('Cache cleared!');
    }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // ACCESS DENIED
  // ─────────────────────────────────────────────────────────────────────────────

  if (!isAuthorized) {
    return (
      <PageLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Card>
            <CardContent className="p-8 text-center max-w-[400px] mx-auto">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
                <Lock className="w-10 h-10 text-red-500" />
              </div>
              <h5 className="text-xl font-bold text-zinc-100 mb-2">Access Denied</h5>
              <p className="text-sm text-zinc-400 mb-6">
                You don't have permission to access the admin panel.
                Only administrators can view this page.
              </p>
              <Button onClick={() => navigate('/')}>Go to Dashboard</Button>
            </CardContent>
          </Card>
        </div>
      </PageLayout>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // MAIN RENDER
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <PageLayout>
      {ConfirmEl}
      <PageHeader
        title="Admin Panel"
        subtitle="Complete control over Money Saarthi platform"
      />

      {/* Admin Badge */}
      <div
        className="mb-6 p-4 rounded-xl border border-red-500/20 flex items-center justify-between"
        style={{ background: 'linear-gradient(to right, rgba(239,68,68,0.1), rgba(249,115,22,0.1), rgba(234,179,8,0.1))' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)' }}>
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="font-semibold text-base text-zinc-100">Super Admin Access</p>
            <p className="text-sm text-zinc-400">Logged in as {user?.email}</p>
          </div>
        </div>
        <Badge variant="outline">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block mr-1.5 animate-pulse" />
          System Online
        </Badge>
      </div>

      <Section>
        <Tabs
          tabs={[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'users', label: 'Users' },
            { id: 'subscriptions', label: 'Subscriptions' },
            { id: 'signals', label: 'Signals' },
            { id: 'content', label: 'Content' },
            { id: 'settings', label: 'Settings' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* ═══════════════════════════════════════════════════════════════════
            DASHBOARD TAB
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-6 mt-6">
            {/* Period Selector & Refresh */}
            <div className="flex justify-between items-center">
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh Data
              </Button>
              <div className="inline-flex bg-zinc-800 border border-white/[0.06] rounded-lg p-1">
                {['24h', '7d', '30d', '90d'].map(period => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-3 py-1.5 rounded-md text-[0.8125rem] font-medium border-none cursor-pointer transition-all ${
                      selectedPeriod === period
                        ? 'bg-indigo-500 text-white'
                        : 'bg-transparent text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            {/* Revenue Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Paid Users', value: stats.paidUsers || 0, icon: DollarSign, color: '#22c55e', badge: stats.paidUsers > 0 ? 'Live' : null },
                { label: 'Free Access Grants', value: stats.freeAccessUsers || 0, icon: CreditCard, color: '#3b82f6', badge: 'Free Access' },
                { label: 'Pending Payments', value: stats.pendingPayments || 0, icon: Crown, color: '#8b5cf6', badge: 'Pending' },
                { label: 'Total Users', value: (stats.totalUsers || 0).toLocaleString(), icon: Users, color: '#6366f1', badge: null },
              ].map(item => (
                <motion.div key={item.label} whileHover={{ scale: 1.02 }}>
                  <Card>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}33` }}>
                          <item.icon className="w-5 h-5" style={{ color: item.color }} />
                        </div>
                        {item.badge && <Badge variant="outline">{item.badge}</Badge>}
                      </div>
                      <h5 className="text-xl font-bold text-zinc-100">{item.value}</h5>
                      <p className="text-sm text-zinc-400">{item.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Engagement Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Active Users', value: (stats.activeUsers || 0).toLocaleString(), icon: Activity, color: '#22c55e' },
                { label: 'Total Signals', value: (stats.totalSignals || 0).toLocaleString(), icon: Zap, color: '#f59e0b' },
                { label: 'Active Signals', value: (stats.activeSignals || 0).toLocaleString(), icon: TrendingUp, color: '#3b82f6' },
                { label: 'Transactions', value: (stats.totalTransactions || 0).toLocaleString(), icon: CreditCard, color: '#8b5cf6' },
              ].map(stat => (
                <Card key={stat.label}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}33` }}>
                        <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                      </div>
                      <div>
                        <p className="text-base font-bold text-zinc-100">{stat.value}</p>
                        <span className="text-xs text-zinc-400">{stat.label}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Activity Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recent Transactions */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between w-full">
                    <CardTitle>Recent Transactions</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('subscriptions')}>View All</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {transactions.length === 0 ? (
                    <div className="text-center py-8">
                      <CreditCard className="w-12 h-12 mx-auto mb-2 opacity-50 text-zinc-400" />
                      <p className="text-zinc-400">No pending payments</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {transactions.slice(0, 4).map(tx => (
                        <div key={tx._id || tx.id} className="flex items-center justify-between p-3 rounded-lg bg-[#09090b]/50">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                              <Clock className="w-4 h-4 text-amber-500" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-zinc-100">{tx.email || tx.user}</p>
                              <span className="text-xs text-zinc-400">{tx.plan_name || tx.plan_id || tx.plan}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-amber-500">{formatINR(tx.amount)}</p>
                            <span className="text-xs text-zinc-400">{tx.utr_number ? `UTR: ${tx.utr_number}` : tx.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* System Status */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between w-full">
                    <CardTitle>System Status</CardTitle>
                    <Badge variant="success">All Systems Operational</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-4">
                    {[
                      { label: 'API Server', icon: Server },
                      { label: 'Database', icon: Database },
                      { label: 'WebSocket', icon: Globe },
                      { label: 'Payment (UPI)', icon: CreditCard },
                    ].map(item => (
                      <div key={item.label} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <item.icon className="w-4 h-4 text-zinc-400" />
                          <span className="text-sm text-zinc-100">{item.label}</span>
                        </div>
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                      </div>
                    ))}

                    <hr className="border-zinc-800" />

                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-zinc-400">Pending Payments</span>
                        <span className="text-sm font-medium text-zinc-100">{stats.pendingPayments || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-zinc-400">Blocked Users</span>
                        <span className="text-sm font-medium text-zinc-100">{stats.blockedUsers || 0}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Broadcast Alert', icon: Bell, color: '#3b82f6', action: () => setActiveTab('content') },
                    { label: 'Generate Signal', icon: Zap, color: '#f59e0b', action: () => setActiveTab('signals') },
                    { label: 'Export Data', icon: Download, color: '#22c55e', action: handleExportData },
                    { label: 'Clear Cache', icon: RefreshCw, color: '#f97316', action: handleClearCache },
                  ].map(action => (
                    <button
                      key={action.label}
                      onClick={action.action}
                      className="flex flex-col items-center gap-2 py-4 rounded-lg border border-white/[0.06] bg-transparent cursor-pointer transition-all hover:bg-white/[0.03]"
                    >
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${action.color}33` }}>
                        <action.icon className="w-5 h-5" style={{ color: action.color }} />
                      </div>
                      <span className="text-sm text-zinc-100">{action.label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            USERS TAB
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'users' && (
          <div className="flex flex-col gap-6 mt-6">
            {/* User Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-blue-500 font-mono">{stats.totalUsers || 0}</h5>
                  <p className="text-sm text-zinc-400">Total Users</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-green-500 font-mono">{stats.activeUsers || 0}</h5>
                  <p className="text-sm text-zinc-400">Active Users</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-purple-500 font-mono">{(stats.proMonthly || 0) + (stats.proYearly || 0)}</h5>
                  <p className="text-sm text-zinc-400">Pro Users</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-indigo-500 font-mono">+{stats.newUsersWeek || 0}</h5>
                  <p className="text-sm text-zinc-400">New This Week</p>
                </CardContent>
              </Card>
            </div>

            {/* User Management Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between w-full flex-wrap gap-4">
                  <CardTitle>User Management</CardTitle>
                  <div className="flex items-center gap-3">
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-100 placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none"
                      />
                    </div>
                    <Button size="sm" onClick={handleRefresh}>
                      <RefreshCw className="w-4 h-4 mr-2" /> Refresh
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredUsers.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 mx-auto mb-4 opacity-50 text-zinc-400" />
                    <p className="text-base font-medium text-zinc-400">No users found</p>
                    <p className="text-sm text-zinc-400">Users will appear here when they sign in</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-zinc-900/50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">User</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Plan</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Last Active</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-zinc-400 uppercase tracking-wider">Revenue</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-zinc-400 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(u => {
                          const userPlan = u.is_paid ? 'pro' : (u.plan || 'free');
                          const userStatus = u.is_blocked ? 'blocked' : (u.status || 'active');
                          const lastActive = u.last_login || u.lastActive;
                          const userName = u.name || u.display_name || u.email?.split('@')[0] || 'Unknown';

                          return (
                            <tr key={u.id || u.user_id || u.email} className="border-b border-zinc-800 hover:bg-white/[0.02]">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  {(u.picture || u.photo_url) ? (
                                    <img src={u.picture || u.photo_url} alt="" className="w-10 h-10 rounded-full object-cover" />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-500 font-medium">
                                      {(userName || '?').charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-zinc-100">{userName}</p>
                                    <span className="text-xs text-zinc-400">{u.email}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <Badge variant={userPlan === 'pro' ? 'default' : 'secondary'}>
                                    {userPlan === 'pro' && <Crown className="w-3 h-3 mr-1" />}
                                    {userPlan}
                                  </Badge>
                                  {u.billingCycle && <span className="text-xs text-zinc-400">({u.billingCycle})</span>}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div onClick={() => handleToggleUserStatus(u.email, userStatus)} className="cursor-pointer inline-block">
                                  <Badge variant={userStatus === 'active' ? 'success' : userStatus === 'blocked' ? 'destructive' : 'secondary'}>
                                    {userStatus}
                                  </Badge>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-sm text-zinc-400">{lastActive ? adminService.formatTimeAgo(lastActive) : 'Never'}</span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <span className="text-sm font-medium text-zinc-100">{u.revenue > 0 ? formatINR(u.revenue) : '-'}</span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-1">
                                  <Button
                                    size="icon" variant="ghost"
                                    onClick={() => alert(`User: ${userName}\nEmail: ${u.email}\nPlan: ${userPlan}\nJoined: ${u.joinedAt || u.created_at}`)}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button size="icon" variant="ghost" className="text-red-500" onClick={() => handleDeleteUser(u.email)}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            SUBSCRIPTIONS TAB
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'subscriptions' && (
          <div className="flex flex-col gap-6 mt-6">
            {/* Subscription Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-zinc-500/20 flex items-center justify-center">
                      <Users className="w-7 h-7 text-zinc-400" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-zinc-100">{stats.freeUsers || 0}</h4>
                      <p className="text-zinc-400">Free Users</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-indigo-500/30">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                      <Crown className="w-7 h-7 text-indigo-500" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-zinc-100">{stats.proMonthly || 0}</h4>
                      <p className="text-zinc-400">Pro Monthly</p>
                      <p className="text-sm text-indigo-500">{formatINR((stats.proMonthly || 0) * 899)}/mo</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-amber-500/30">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-amber-500/20 flex items-center justify-center">
                      <Crown className="w-7 h-7 text-amber-500" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-zinc-100">{stats.proYearly || 0}</h4>
                      <p className="text-zinc-400">Pro Yearly</p>
                      <p className="text-sm text-amber-500">{formatINR((stats.proYearly || 0) * 4999)}/yr</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment History */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between w-full">
                  <CardTitle>Payment History</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleExportData}>
                    <Download className="w-4 h-4 mr-2" /> Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-12">
                    <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-50 text-zinc-400" />
                    <p className="text-base font-medium text-zinc-400">No transactions yet</p>
                    <p className="text-sm text-zinc-400">Transactions will appear here when users subscribe</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-zinc-900/50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">User</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Plan</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Amount</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Payment ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map(tx => (
                          <tr key={tx.id} className="border-b border-zinc-800 hover:bg-white/[0.02]">
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-zinc-100">{tx.user}</p>
                              <span className="text-xs text-zinc-400">{tx.email}</span>
                            </td>
                            <td className="px-4 py-3 text-sm text-zinc-300">{tx.plan}</td>
                            <td className="px-4 py-3 text-sm font-medium text-zinc-100">{formatINR(tx.amount)}</td>
                            <td className="px-4 py-3">
                              <Badge variant={tx.status === 'success' ? 'success' : 'destructive'}>{tx.status}</Badge>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-xs text-zinc-400 font-mono">{tx.paymentId}</span>
                            </td>
                            <td className="px-4 py-3 text-sm text-zinc-300">{tx.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            SIGNALS TAB
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'signals' && (
          <div className="flex flex-col gap-6 mt-6">
            {/* Signal Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-zinc-100 font-mono">{stats.totalSignals || 0}</h5>
                  <p className="text-sm text-zinc-400">Total Signals</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-green-500 font-mono">{stats.avgConfidence || 0}%</h5>
                  <p className="text-sm text-zinc-400">Avg Confidence</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-blue-500 font-mono">{stats.activeSignals || 0}</h5>
                  <p className="text-sm text-zinc-400">Active Signals</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="text-xl font-bold text-purple-500 font-mono">{stats.closedSignals || 0}</h5>
                  <p className="text-sm text-zinc-400">Closed Signals</p>
                </CardContent>
              </Card>
            </div>

            {/* Active Signals */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between w-full">
                  <CardTitle>Signal Management</CardTitle>
                  <Button size="sm" onClick={handleRefresh}>
                    <RefreshCw className="w-4 h-4 mr-2" /> Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {signals.length === 0 ? (
                  <div className="text-center py-12">
                    <Zap className="w-16 h-16 mx-auto mb-4 opacity-50 text-zinc-400" />
                    <p className="text-base font-medium text-zinc-400">No signals generated yet</p>
                    <p className="text-sm text-zinc-400">Use the form below to create your first signal</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {signals.map(signal => (
                      <div key={signal.id} className="flex items-center justify-between p-4 rounded-lg bg-[#09090b]/50 flex-wrap gap-2">
                        <div className="flex items-center gap-4">
                          <Badge variant={signal.type === 'BUY' ? 'success' : 'destructive'}>{signal.type}</Badge>
                          <div>
                            <p className="text-sm font-medium text-zinc-100">{signal.symbol}</p>
                            <span className="text-xs text-zinc-400">
                              {signal.createdAt ? adminService.formatTimeAgo(signal.createdAt) : signal.generated}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-6 flex-wrap">
                          <div className="text-center">
                            <p className="text-sm font-medium text-zinc-100">{signal.confidence}%</p>
                            <span className="text-xs text-zinc-400">Confidence</span>
                          </div>
                          {signal.targetPrice && (
                            <div className="text-center">
                              <p className="text-sm font-medium text-zinc-100">{'\u20B9'}{signal.targetPrice}</p>
                              <span className="text-xs text-zinc-400">Target</span>
                            </div>
                          )}
                          <Badge variant={signal.status === 'active' ? 'default' : 'secondary'}>{signal.status}</Badge>
                          {signal.status === 'active' && (
                            <Button size="sm" variant="outline" onClick={() => handleCloseSignal(signal.id)}>Close</Button>
                          )}
                          <Button size="icon" variant="ghost" className="text-red-500" onClick={() => handleDeleteSignal(signal.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Manual Signal Generator */}
            <Card>
              <CardHeader><CardTitle>Generate New Signal</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Symbol *</p>
                    <Input placeholder="e.g., NIFTY 22500 CE" value={signalForm.symbol} onChange={e => setSignalForm(f => ({ ...f, symbol: e.target.value }))} />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Type</p>
                    <select value={signalForm.type} onChange={e => setSignalForm(f => ({ ...f, type: e.target.value }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Confidence (%)</p>
                    <Input type="number" placeholder="75" value={signalForm.confidence} onChange={e => setSignalForm(f => ({ ...f, confidence: parseInt(e.target.value) || 75 }))} />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Target Price</p>
                    <Input type="number" placeholder="0.00" value={signalForm.targetPrice} onChange={e => setSignalForm(f => ({ ...f, targetPrice: e.target.value }))} />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-zinc-400 mb-2">Rationale</p>
                  <textarea
                    rows={3}
                    placeholder="Enter signal rationale..."
                    value={signalForm.rationale}
                    onChange={e => setSignalForm(f => ({ ...f, rationale: e.target.value }))}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none resize-none"
                  />
                </div>
                <Button className="mt-4" onClick={handleGenerateSignal}>
                  <Send className="w-4 h-4 mr-2" /> Broadcast Signal
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            CONTENT TAB
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'content' && (
          <div className="flex flex-col gap-6 mt-6">
            <Card>
              <CardHeader><CardTitle>Content Management</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { label: 'Announcements', desc: 'Manage platform announcements', icon: Bell, count: adminService.getAllAnnouncements().length },
                    { label: 'Active Signals', desc: 'Currently broadcasting', icon: Zap, count: signals.filter(s => s.status === 'active').length },
                    { label: 'Total Users', desc: 'Registered users', icon: Users, count: users.length },
                    { label: 'Pro Subscribers', desc: 'Paid members', icon: Crown, count: users.filter(u => u.plan === 'pro').length },
                    { label: 'Transactions', desc: 'Payment history', icon: CreditCard, count: transactions.length },
                    { label: 'System Config', desc: 'Platform settings', icon: Settings, count: '\u2192' },
                  ].map(item => (
                    <div
                      key={item.label}
                      onClick={() => {
                        if (item.label === 'System Config') setActiveTab('settings');
                        else if (item.label === 'Active Signals') setActiveTab('signals');
                        else if (item.label.includes('Users') || item.label.includes('Subscribers')) setActiveTab('users');
                        else if (item.label === 'Transactions') setActiveTab('subscriptions');
                      }}
                      className="flex items-center gap-4 p-4 rounded-lg bg-[#09090b]/50 cursor-pointer transition-all hover:bg-zinc-800"
                    >
                      <div className="w-12 h-12 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                        <item.icon className="w-6 h-6 text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-zinc-100">{item.label}</p>
                        <span className="text-xs text-zinc-400">{item.desc}</span>
                      </div>
                      <Badge variant="outline">{item.count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Broadcast Message */}
            <Card>
              <CardHeader><CardTitle>Broadcast Message</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Title *</p>
                    <Input placeholder="Announcement title..." value={broadcastForm.title} onChange={e => setBroadcastForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Message *</p>
                    <textarea
                      rows={5}
                      placeholder="Write your message..."
                      value={broadcastForm.message}
                      onChange={e => setBroadcastForm(f => ({ ...f, message: e.target.value }))}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none resize-none"
                    />
                  </div>
                  <div className="flex items-start gap-4 flex-wrap">
                    <div>
                      <p className="text-sm text-zinc-400 mb-2">Target Audience</p>
                      <select value={broadcastForm.audience} onChange={e => setBroadcastForm(f => ({ ...f, audience: e.target.value }))} className="min-w-[180px] bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
                        <option value="all">All Users</option>
                        <option value="pro">Pro Users Only</option>
                        <option value="free">Free Users Only</option>
                      </select>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-400 mb-2">Priority</p>
                      <select value={broadcastForm.priority} onChange={e => setBroadcastForm(f => ({ ...f, priority: e.target.value }))} className="min-w-[150px] bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <Button onClick={handleBroadcast}>
                      <Send className="w-4 h-4 mr-2" /> Send Broadcast
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Announcements */}
            {adminService.getAllAnnouncements().length > 0 && (
              <Card>
                <CardHeader><CardTitle>Recent Announcements</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    {adminService.getAllAnnouncements().slice(0, 5).map(ann => (
                      <div key={ann.id} className="p-4 rounded-lg bg-[#09090b]/50">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium text-zinc-100">{ann.title}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant={ann.priority === 'urgent' ? 'destructive' : ann.priority === 'high' ? 'default' : 'secondary'}>{ann.priority}</Badge>
                            <Badge variant="outline">{ann.audience}</Badge>
                          </div>
                        </div>
                        <p className="text-sm text-zinc-400">{ann.message}</p>
                        <span className="text-xs text-zinc-400 mt-2 block">{adminService.formatTimeAgo(ann.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            SETTINGS TAB
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-6 mt-6">
            {/* Payment Configuration */}
            <Card className="border-indigo-500/20">
              <CardHeader>
                <CardTitle>
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-indigo-500" />
                    Payment Settings
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-6">
                  {/* Tip */}
                  <div className="p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                    <p className="text-sm text-zinc-100">
                      <strong>Tip:</strong> Configure your payment details here. Users will see these options when subscribing.
                    </p>
                  </div>

                  {/* UPI Settings */}
                  <div className="border border-zinc-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <span className="text-xs font-bold text-purple-500">UPI</span>
                      </div>
                      <p className="font-semibold text-zinc-100">UPI Payment Details</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">UPI ID</p>
                        <Input placeholder="yourname@paytm or yourname@upi" value={paymentConfig.upiId || ''} onChange={e => setPaymentConfig(c => ({ ...c, upiId: e.target.value }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Merchant Name</p>
                        <Input placeholder="Money Saarthi" value={paymentConfig.merchantName || ''} onChange={e => setPaymentConfig(c => ({ ...c, merchantName: e.target.value }))} />
                      </div>
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="border border-zinc-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-base">{'\uD83D\uDCF1'}</div>
                      <p className="font-semibold text-zinc-100">Phone Numbers (for PhonePe, GPay, Paytm)</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">PhonePe Number</p>
                        <Input placeholder="9999999999" value={paymentConfig.phonepeNumber || ''} onChange={e => setPaymentConfig(c => ({ ...c, phonepeNumber: e.target.value }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Google Pay Number</p>
                        <Input placeholder="9999999999" value={paymentConfig.gpayNumber || ''} onChange={e => setPaymentConfig(c => ({ ...c, gpayNumber: e.target.value }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Paytm Number</p>
                        <Input placeholder="9999999999" value={paymentConfig.paytmNumber || ''} onChange={e => setPaymentConfig(c => ({ ...c, paytmNumber: e.target.value }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">WhatsApp Support Number</p>
                        <Input placeholder="919999999999 (with country code)" value={paymentConfig.whatsappNumber || ''} onChange={e => setPaymentConfig(c => ({ ...c, whatsappNumber: e.target.value }))} />
                      </div>
                    </div>
                  </div>

                  {/* Bank Details */}
                  <div className="border border-zinc-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-base">{'\uD83C\uDFE6'}</div>
                      <p className="font-semibold text-zinc-100">Bank Account Details (for NEFT/IMPS)</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Account Holder Name</p>
                        <Input placeholder="Account holder name" value={paymentConfig.bankDetails?.accountName || ''} onChange={e => setPaymentConfig(c => ({ ...c, bankDetails: { ...(c.bankDetails || {}), accountName: e.target.value } }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Account Number</p>
                        <Input placeholder="XXXXXXXXXXXX" value={paymentConfig.bankDetails?.accountNumber || ''} onChange={e => setPaymentConfig(c => ({ ...c, bankDetails: { ...(c.bankDetails || {}), accountNumber: e.target.value } }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">IFSC Code</p>
                        <Input placeholder="SBIN0XXXXXX" value={paymentConfig.bankDetails?.ifscCode || ''} onChange={e => setPaymentConfig(c => ({ ...c, bankDetails: { ...(c.bankDetails || {}), ifscCode: e.target.value } }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Bank Name</p>
                        <Input placeholder="State Bank of India" value={paymentConfig.bankDetails?.bankName || ''} onChange={e => setPaymentConfig(c => ({ ...c, bankDetails: { ...(c.bankDetails || {}), bankName: e.target.value } }))} />
                      </div>
                    </div>
                  </div>

                  {/* Razorpay */}
                  <div className="border border-zinc-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-base">{'\uD83D\uDCB3'}</div>
                      <p className="font-semibold text-zinc-100">Razorpay (Optional - for Card/Net Banking)</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Razorpay API Key</p>
                        <Input placeholder="rzp_live_XXXXXX" value={paymentConfig.razorpayKey || ''} onChange={e => setPaymentConfig(c => ({ ...c, razorpayKey: e.target.value }))} />
                      </div>
                      <div>
                        <p className="text-sm text-zinc-400 mb-2">Enable Razorpay</p>
                        <select value={paymentConfig.razorpayEnabled ? 'yes' : 'no'} onChange={e => setPaymentConfig(c => ({ ...c, razorpayEnabled: e.target.value === 'yes' }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
                          <option value="no">No (Hide Razorpay option)</option>
                          <option value="yes">Yes (Show Razorpay option)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Button onClick={handleSavePaymentConfig}>
                      <CreditCard className="w-4 h-4 mr-2" /> Save Payment Settings
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Configuration */}
            <Card>
              <CardHeader><CardTitle>System Configuration</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-zinc-400 mb-2">API Rate Limit (per min)</p>
                      <Input type="number" value={systemConfig.apiRateLimit || 60} onChange={e => setSystemConfig(c => ({ ...c, apiRateLimit: parseInt(e.target.value) }))} />
                    </div>
                    <div>
                      <p className="text-sm text-zinc-400 mb-2">Cache TTL (seconds)</p>
                      <Input type="number" value={systemConfig.cacheTTL || 300} onChange={e => setSystemConfig(c => ({ ...c, cacheTTL: parseInt(e.target.value) }))} />
                    </div>
                    <div>
                      <p className="text-sm text-zinc-400 mb-2">Max Concurrent Users</p>
                      <Input type="number" value={systemConfig.maxConcurrentUsers || 1000} onChange={e => setSystemConfig(c => ({ ...c, maxConcurrentUsers: parseInt(e.target.value) }))} />
                    </div>
                    <div>
                      <p className="text-sm text-zinc-400 mb-2">Maintenance Mode</p>
                      <select value={systemConfig.maintenanceMode ? 'on' : 'off'} onChange={e => setSystemConfig(c => ({ ...c, maintenanceMode: e.target.value === 'on' }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 outline-none">
                        <option value="off">Off</option>
                        <option value="on">On</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <Button onClick={handleSaveConfig}>Save Configuration</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-500/20">
              <CardHeader>
                <CardTitle>
                  <div className="flex items-center gap-2 text-red-500">
                    <AlertTriangle className="w-5 h-5" />
                    Danger Zone
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  {[
                    { label: 'Clear All Cache', desc: 'Remove all cached data', action: 'Clear Cache', onClick: handleClearCache },
                    { label: 'Export All Data', desc: 'Download backup JSON', action: 'Export', onClick: handleExportData },
                    { label: 'Reset All Signals', desc: 'Close all active signals', action: 'Reset Signals', onClick: async () => {
                      const ok = await confirmAction({ title: 'Reset All Signals', message: 'Close all active signals? This cannot be undone.', confirmText: 'Reset Signals', variant: 'destructive' });
                      if (ok) { signals.forEach(s => s.status === 'active' && adminService.updateSignal(s.id, { status: 'closed' })); loadData(); alert('All signals closed!'); }
                    }},
                    { label: 'Clear All Data', desc: 'Remove all stored data (dangerous!)', action: 'Clear All', onClick: async () => {
                      const ok = await confirmAction({ title: 'Clear ALL Data', message: 'This will permanently delete ALL stored data. This action cannot be undone. Are you absolutely sure?', confirmText: 'Delete Everything', variant: 'destructive' });
                      if (ok) { localStorage.clear(); navigate('/login'); }
                    }},
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between p-4 rounded-lg border border-red-500/20 bg-red-500/5">
                      <div>
                        <p className="text-sm font-medium text-zinc-100">{item.label}</p>
                        <span className="text-xs text-zinc-400">{item.desc}</span>
                      </div>
                      <Button variant="outline" className="text-red-500 border-red-500/30 hover:bg-red-500/10" onClick={item.onClick}>
                        {item.action}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </Section>
    </PageLayout>
  );
}
