import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, Shield, Ban, CheckCircle, XCircle, Trash2, 
  Gift, DollarSign, BarChart3, ArrowLeft, Search,
  Crown, UserX, UserCheck, RefreshCw, Settings, Palette
} from 'lucide-react';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import AdminSettings from '../components/AdminSettings';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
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

  const getAuthHeaders = useCallback(() => {
    const sessionId = localStorage.getItem('session_id');
    console.log('Session ID:', sessionId); // Debug log
    return sessionId ? { 'X-Session-ID': sessionId } : {};
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const headers = getAuthHeaders();
      console.log('API URL:', API); // Debug log
      console.log('Headers:', headers); // Debug log
      
      // First check if user is authenticated
      const meRes = await axios.get(`${API}/auth/me`, { withCredentials: true, headers });
      setCurrentUser(meRes.data);
      
      // Check if user is admin (by email or is_admin flag)
      const isAdmin = meRes.data.is_admin || meRes.data.email === 'maaktanwar@gmail.com';
      if (!isAdmin) {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }
      
      // Now fetch admin data
      const [usersRes, statsRes] = await Promise.all([
        axios.get(`${API}/admin/users`, { withCredentials: true, headers }),
        axios.get(`${API}/admin/stats`, { withCredentials: true, headers })
      ]);
      
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      if (err.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else if (err.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load admin data: ' + (err.response?.data?.detail || err.message));
      }
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, navigate]);

  useEffect(() => {
    // Check if user is logged in first
    const user = localStorage.getItem('user');
    const sessionId = localStorage.getItem('session_id');
    
    if (!user || !sessionId) {
      navigate('/login');
      return;
    }
    
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      const headers = getAuthHeaders();
      await axios.post(`${API}/admin/users/${userId}/${action}`, {}, { withCredentials: true, headers });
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
      const headers = getAuthHeaders();
      await axios.delete(`${API}/admin/users/${userId}`, { withCredentials: true, headers });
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
    const storedUser = localStorage.getItem('user');
    const userInfo = storedUser ? JSON.parse(storedUser) : null;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-gray-400 mb-4">{error}</p>
          {userInfo && (
            <div className="bg-white/5 rounded-lg p-4 mb-4 text-left">
              <p className="text-sm text-gray-400">Logged in as:</p>
              <p className="text-white">{userInfo.email}</p>
              <p className="text-xs text-gray-500 mt-1">
                Admin: {userInfo.is_admin ? '✅ Yes' : '❌ No'}
              </p>
            </div>
          )}
          <div className="flex gap-3 justify-center">
            <button 
              onClick={() => navigate('/')}
              className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
            >
              Go Back
            </button>
            <button 
              onClick={() => {
                localStorage.clear();
                navigate('/login');
              }}
              className="bg-white/10 text-white px-6 py-2 rounded-lg hover:bg-white/20"
            >
              Re-Login
            </button>
          </div>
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
      <div className="flex gap-3 mb-6">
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

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <AdminSettings onThemeChange={handleThemeChange} />
      )}
    </div>
  );
}
