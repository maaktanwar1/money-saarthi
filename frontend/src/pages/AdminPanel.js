import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, Shield, Ban, CheckCircle, XCircle, Trash2, 
  Gift, DollarSign, BarChart3, ArrowLeft, Search,
  Crown, UserX, UserCheck, RefreshCw, Settings, Palette,
  CreditCard, Clock, Check, X, AlertCircle
} from 'lucide-react';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import AdminSettings from '../components/AdminSettings';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AdminPanel() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [activeTab, setActiveTab] = useState('users');
  const [pendingPayments, setPendingPayments] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [paymentFilter, setPaymentFilter] = useState('pending');
  const [upiSettings, setUpiSettings] = useState({
    upi_id: '',
    merchant_name: '',
    qr_code_url: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'payments') {
      fetchPayments();
      fetchUpiSettings();
    }
  }, [activeTab, paymentFilter]);

  const fetchPayments = async () => {
    try {
      if (paymentFilter === 'pending') {
        const res = await axios.get(`${API}/admin/payments/pending`, { withCredentials: true });
        setPendingPayments(res.data.pending_payments || []);
      } else {
        const res = await axios.get(`${API}/admin/payments/all?status=${paymentFilter === 'all' ? '' : paymentFilter}`, { withCredentials: true });
        setAllPayments(res.data.payments || []);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
    }
  };

  const fetchUpiSettings = async () => {
    try {
      const res = await axios.get(`${API}/payment/upi-settings`);
      setUpiSettings(res.data);
    } catch (err) {
      console.error('Error fetching UPI settings:', err);
    }
  };

  const handleUpdateUpiSettings = async () => {
    try {
      await axios.put(`${API}/admin/settings/upi-payment`, upiSettings, { withCredentials: true });
      alert('UPI settings updated successfully!');
    } catch (err) {
      alert('Failed to update UPI settings');
    }
  };

  const handlePaymentAction = async (paymentId, action, reason = '') => {
    const actionText = action === 'approve' ? 'approve' : 'reject';
    if (!window.confirm(`Are you sure you want to ${actionText} this payment?`)) return;

    try {
      setActionLoading(paymentId);
      await axios.post(`${API}/admin/payments/approve`, {
        payment_id: paymentId,
        action: action,
        reason: reason
      }, { withCredentials: true });
      
      alert(action === 'approve' ? 'Payment approved! User subscription activated.' : 'Payment rejected.');
      fetchPayments();
      fetchData(); // Refresh user stats
    } catch (err) {
      alert(err.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [usersRes, statsRes, meRes] = await Promise.all([
        axios.get(`${API}/admin/users`, { withCredentials: true }),
        axios.get(`${API}/admin/stats`, { withCredentials: true }),
        axios.get(`${API}/auth/me`, { withCredentials: true })
      ]);
      
      setUsers(usersRes.data);
      setStats(statsRes.data);
      setCurrentUser(meRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      if (err.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else if (err.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load admin data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, userId, userName) => {
    const actionMessages = {
      block: `Block user ${userName}?`,
      unblock: `Unblock user ${userName}?`,
      'grant-access': `Grant free access to ${userName}?`,
      'revoke-access': `Revoke free access from ${userName}?`,
      delete: `DELETE user ${userName}? This cannot be undone!`
    };

    if (!window.confirm(actionMessages[action])) return;

    try {
      setActionLoading(userId);
      await axios.post(`${API}/admin/users/${userId}/${action}`, {}, { withCredentials: true });
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`DELETE user ${userName}? This action cannot be undone!`)) return;
    
    try {
      setActionLoading(userId);
      await axios.delete(`${API}/admin/users/${userId}`, { withCredentials: true });
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Delete failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleThemeChange = (newTheme) => {
    // Refresh theme in localStorage or context if needed
    if (newTheme) {
      localStorage.setItem('customTheme', JSON.stringify(newTheme));
    } else {
      localStorage.removeItem('customTheme');
    }
    // Force reload to apply theme
    window.location.reload();
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading admin panel...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-gray-400 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-purple-500 text-white px-6 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <MoneySaarthiLogo size="md" showText={true} />
          <div className="ml-4">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="w-6 h-6 text-purple-400" />
              Admin Panel
            </h1>
            <p className="text-gray-400 text-sm">Manage users, settings & customization</p>
          </div>
        </div>
        <button 
          onClick={fetchData}
          className="p-3 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
          data-testid="refresh-admin"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'users'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
              : 'bg-white/10 hover:bg-white/20'
          }`}
          data-testid="admin-tab-users"
        >
          <Users className="w-5 h-5" />
          User Management
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all relative ${
            activeTab === 'payments'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
              : 'bg-white/10 hover:bg-white/20'
          }`}
          data-testid="admin-tab-payments"
        >
          <CreditCard className="w-5 h-5" />
          Payments
          {pendingPayments.length > 0 && activeTab !== 'payments' && (
            <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-xs flex items-center justify-center">
              {pendingPayments.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'settings'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
              : 'bg-white/10 hover:bg-white/20'
          }`}
          data-testid="admin-tab-settings"
        >
          <Palette className="w-5 h-5" />
          Theme & Settings
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <>
          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/10">
                <Users className="w-8 h-8 text-blue-400 mb-2" />
                <p className="text-3xl font-bold">{stats.total_users}</p>
                <p className="text-gray-400 text-sm">Total Users</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/10">
                <DollarSign className="w-8 h-8 text-green-400 mb-2" />
                <p className="text-3xl font-bold">{stats.paid_users}</p>
                <p className="text-gray-400 text-sm">Paid Users</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/10">
                <Gift className="w-8 h-8 text-purple-400 mb-2" />
                <p className="text-3xl font-bold">{stats.free_access_users}</p>
                <p className="text-gray-400 text-sm">Free Access</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/10">
                <Ban className="w-8 h-8 text-red-400 mb-2" />
                <p className="text-3xl font-bold">{stats.blocked_users}</p>
                <p className="text-gray-400 text-sm">Blocked</p>
              </div>
            </div>
          )}

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
              data-testid="user-search"
            />
          </div>

          {/* Users Table */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">User</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Access</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Joined</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.user_id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {user.picture ? (
                            <img src={user.picture} alt="" className="w-10 h-10 rounded-full" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-purple-500/30 flex items-center justify-center">
                              {user.name?.[0] || 'U'}
                            </div>
                          )}
                          <div>
                            <p className="font-medium flex items-center gap-2">
                              {user.name}
                              {user.is_admin && <Crown className="w-4 h-4 text-yellow-400" />}
                            </p>
                            <p className="text-sm text-gray-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        {user.is_blocked ? (
                          <span className="px-3 py-1 rounded-full text-xs bg-red-500/20 text-red-400 flex items-center gap-1 w-fit">
                            <Ban className="w-3 h-3" /> Blocked
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400 flex items-center gap-1 w-fit">
                            <CheckCircle className="w-3 h-3" /> Active
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        {user.is_admin ? (
                          <span className="px-3 py-1 rounded-full text-xs bg-yellow-500/20 text-yellow-400">Admin</span>
                        ) : user.has_free_access ? (
                          <span className="px-3 py-1 rounded-full text-xs bg-purple-500/20 text-purple-400">Free Access</span>
                        ) : user.is_paid ? (
                          <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400">Paid</span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs bg-gray-500/20 text-gray-400">No Access</span>
                        )}
                      </td>
                      <td className="p-4 text-gray-400 text-sm">
                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* Don't show actions for current user or super admin (unless you are super admin) */}
                          {user.user_id !== currentUser?.user_id && (
                            <>
                              {/* Block/Unblock */}
                              {user.is_blocked ? (
                                <button
                                  onClick={() => handleAction('unblock', user.user_id, user.name)}
                                  disabled={actionLoading === user.user_id}
                                  className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-all"
                                  title="Unblock User"
                                  data-testid={`unblock-${user.user_id}`}
                                >
                                  <UserCheck className="w-4 h-4" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleAction('block', user.user_id, user.name)}
                                  disabled={actionLoading === user.user_id}
                                  className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                                  title="Block User"
                                  data-testid={`block-${user.user_id}`}
                                >
                                  <UserX className="w-4 h-4" />
                                </button>
                              )}
                              
                              {/* Grant/Revoke Access */}
                              {!user.is_admin && (
                                user.has_free_access ? (
                                  <button
                                    onClick={() => handleAction('revoke-access', user.user_id, user.name)}
                                    disabled={actionLoading === user.user_id}
                                    className="p-2 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30 transition-all"
                                    title="Revoke Free Access"
                                    data-testid={`revoke-${user.user_id}`}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleAction('grant-access', user.user_id, user.name)}
                                    disabled={actionLoading === user.user_id}
                                    className="p-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-all"
                                    title="Grant Free Access"
                                    data-testid={`grant-${user.user_id}`}
                                  >
                                    <Gift className="w-4 h-4" />
                                  </button>
                                )
                              )}
                              
                              {/* Delete */}
                              {!user.is_admin && (
                                <button
                                  onClick={() => handleDeleteUser(user.user_id, user.name)}
                                  disabled={actionLoading === user.user_id}
                                  className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                                  title="Delete User"
                                  data-testid={`delete-${user.user_id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                          
                          {actionLoading === user.user_id && (
                            <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredUsers.length === 0 && (
              <div className="p-8 text-center text-gray-400">
                No users found
              </div>
            )}
          </div>
        </>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          {/* UPI Settings */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/10 p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-purple-400" />
              UPI Payment Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">UPI ID</label>
                <input
                  type="text"
                  value={upiSettings.upi_id}
                  onChange={(e) => setUpiSettings({...upiSettings, upi_id: e.target.value})}
                  placeholder="yourname@upi"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Merchant Name</label>
                <input
                  type="text"
                  value={upiSettings.merchant_name}
                  onChange={(e) => setUpiSettings({...upiSettings, merchant_name: e.target.value})}
                  placeholder="Money Saarthi"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">QR Code URL (optional)</label>
                <input
                  type="text"
                  value={upiSettings.qr_code_url}
                  onChange={(e) => setUpiSettings({...upiSettings, qr_code_url: e.target.value})}
                  placeholder="https://..."
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
            <button
              onClick={handleUpdateUpiSettings}
              className="mt-4 px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:opacity-90"
            >
              Save UPI Settings
            </button>
          </div>

          {/* Payment Filter */}
          <div className="flex gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((filter) => (
              <button
                key={filter}
                onClick={() => setPaymentFilter(filter)}
                className={`px-4 py-2 rounded-lg font-medium transition-all capitalize ${
                  paymentFilter === filter
                    ? 'bg-purple-500 text-white'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                {filter} {filter === 'pending' && pendingPayments.length > 0 && `(${pendingPayments.length})`}
              </button>
            ))}
          </div>

          {/* Payments List */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-4 text-gray-400 font-medium">User</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Plan</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Amount</th>
                    <th className="text-left p-4 text-gray-400 font-medium">UTR Number</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Date</th>
                    <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                    <th className="text-right p-4 text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(paymentFilter === 'pending' ? pendingPayments : allPayments).map((payment) => (
                    <tr key={payment.payment_id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="p-4">
                        <p className="font-medium">{payment.email}</p>
                        <p className="text-xs text-gray-500">{payment.user_id}</p>
                      </td>
                      <td className="p-4">
                        <span className="px-3 py-1 rounded-full text-xs bg-purple-500/20 text-purple-400">
                          {payment.plan_name}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-emerald-400">
                        ₹{payment.amount}
                        {payment.amount !== payment.expected_amount && (
                          <span className="text-xs text-yellow-400 block">
                            (Expected: ₹{payment.expected_amount})
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <code className="text-sm bg-white/10 px-2 py-1 rounded font-mono">
                          {payment.utr_number}
                        </code>
                      </td>
                      <td className="p-4 text-sm text-gray-400">
                        {new Date(payment.created_at).toLocaleString()}
                      </td>
                      <td className="p-4">
                        {payment.status === 'pending' && (
                          <span className="px-3 py-1 rounded-full text-xs bg-yellow-500/20 text-yellow-400 flex items-center gap-1 w-fit">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                        {payment.status === 'approved' && (
                          <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400 flex items-center gap-1 w-fit">
                            <CheckCircle className="w-3 h-3" /> Approved
                          </span>
                        )}
                        {payment.status === 'rejected' && (
                          <span className="px-3 py-1 rounded-full text-xs bg-red-500/20 text-red-400 flex items-center gap-1 w-fit">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          {payment.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handlePaymentAction(payment.payment_id, 'approve')}
                                disabled={actionLoading === payment.payment_id}
                                className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-all"
                                title="Approve Payment"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  const reason = prompt('Rejection reason (optional):');
                                  handlePaymentAction(payment.payment_id, 'reject', reason);
                                }}
                                disabled={actionLoading === payment.payment_id}
                                className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                                title="Reject Payment"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {payment.status === 'rejected' && payment.rejection_reason && (
                            <span className="text-xs text-red-400" title={payment.rejection_reason}>
                              {payment.rejection_reason.substring(0, 20)}...
                            </span>
                          )}
                          {actionLoading === payment.payment_id && (
                            <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {(paymentFilter === 'pending' ? pendingPayments : allPayments).length === 0 && (
              <div className="p-8 text-center text-gray-400">
                <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No {paymentFilter} payments found</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <AdminSettings onThemeChange={handleThemeChange} />
      )}
    </div>
  );
}
