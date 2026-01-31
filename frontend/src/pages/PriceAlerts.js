import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  Bell, BellRing, Plus, Trash2, RefreshCw, X, Check, AlertTriangle,
  TrendingUp, TrendingDown, ArrowUpCircle, ArrowDownCircle, Percent,
  Clock, Edit2, RotateCcw, Volume2, VolumeX
} from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { useWebSocketContext } from '../context/WebSocketContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Alert condition configurations
const ALERT_CONDITIONS = [
  { value: 'above', label: 'Price Above', icon: ArrowUpCircle, color: 'text-green-500' },
  { value: 'below', label: 'Price Below', icon: ArrowDownCircle, color: 'text-red-500' },
  { value: 'cross_above', label: 'Crosses Above', icon: TrendingUp, color: 'text-green-500' },
  { value: 'cross_below', label: 'Crosses Below', icon: TrendingDown, color: 'text-red-500' },
  { value: 'percent_change', label: 'Percent Change', icon: Percent, color: 'text-blue-500' },
];

// Alert status badges
const STATUS_BADGES = {
  active: { label: 'Active', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  triggered: { label: 'Triggered', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  expired: { label: 'Expired', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
  disabled: { label: 'Disabled', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

// Popular stocks for quick selection
const POPULAR_STOCKS = ['NIFTY', 'BANKNIFTY', 'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'SBIN'];

export default function PriceAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);
  const [filter, setFilter] = useState('all'); // all, active, triggered
  const [notifications, setNotifications] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Form state for creating/editing alerts
  const [formData, setFormData] = useState({
    symbol: '',
    condition: 'above',
    target_price: '',
    percent_change: '',
    note: '',
    expiry_days: '',
    repeat: false
  });

  // WebSocket for real-time notifications - always call the hook
  const wsContext = useWebSocketContext();

  // Fetch alerts
  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/alerts`, { withCredentials: true });
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Listen for WebSocket alert notifications
  useEffect(() => {
    if (wsContext?.isConnected) {
      // The WebSocket context already handles incoming messages
      // We can check for alert_triggered messages in the prices object
    }
  }, [wsContext]);

  // Create alert
  const handleCreateAlert = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        symbol: formData.symbol,
        condition: formData.condition,
        target_price: parseFloat(formData.target_price),
        percent_change: formData.condition === 'percent_change' ? parseFloat(formData.percent_change) : null,
        note: formData.note || null,
        expiry_days: formData.expiry_days ? parseInt(formData.expiry_days) : null,
        repeat: formData.repeat
      };

      if (editingAlert) {
        await axios.put(`${API}/alerts/${editingAlert.id}`, payload, { withCredentials: true });
      } else {
        await axios.post(`${API}/alerts`, payload, { withCredentials: true });
      }

      setShowCreateModal(false);
      setEditingAlert(null);
      resetForm();
      fetchAlerts();
    } catch (error) {
      console.error('Error creating alert:', error);
      alert(error.response?.data?.detail || 'Failed to create alert');
    }
  };

  // Delete alert
  const handleDeleteAlert = async (alertId) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) return;
    
    try {
      await axios.delete(`${API}/alerts/${alertId}`, { withCredentials: true });
      fetchAlerts();
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  // Reset alert
  const handleResetAlert = async (alertId) => {
    try {
      await axios.post(`${API}/alerts/${alertId}/reset`, {}, { withCredentials: true });
      fetchAlerts();
    } catch (error) {
      console.error('Error resetting alert:', error);
    }
  };

  // Toggle alert status
  const handleToggleStatus = async (alert) => {
    try {
      const newStatus = alert.status === 'active' ? 'disabled' : 'active';
      await axios.put(`${API}/alerts/${alert.id}`, { status: newStatus }, { withCredentials: true });
      fetchAlerts();
    } catch (error) {
      console.error('Error toggling alert:', error);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      symbol: '',
      condition: 'above',
      target_price: '',
      percent_change: '',
      note: '',
      expiry_days: '',
      repeat: false
    });
  };

  // Open edit modal
  const openEditModal = (alert) => {
    setEditingAlert(alert);
    setFormData({
      symbol: alert.symbol,
      condition: alert.condition,
      target_price: alert.target_price.toString(),
      percent_change: alert.percent_change?.toString() || '',
      note: alert.note || '',
      expiry_days: '',
      repeat: alert.repeat
    });
    setShowCreateModal(true);
  };

  // Filter alerts
  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'all') return true;
    return alert.status === filter;
  });

  // Get condition display
  const getConditionDisplay = (condition) => {
    return ALERT_CONDITIONS.find(c => c.value === condition) || ALERT_CONDITIONS[0];
  };

  // Play notification sound
  const playNotificationSound = () => {
    if (soundEnabled) {
      const audio = new Audio('/notification.mp3');
      audio.play().catch(() => {});
    }
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber-500/20">
              <Bell className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Price Alerts</h1>
              <p className="text-gray-400 text-sm">Get notified when prices hit your targets</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-lg transition-all ${soundEnabled ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}
              title={soundEnabled ? 'Sound On' : 'Sound Off'}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button
              onClick={() => { resetForm(); setEditingAlert(null); setShowCreateModal(true); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
            >
              <Plus className="w-4 h-4" />
              New Alert
            </button>
            <button
              onClick={fetchAlerts}
              disabled={loading}
              className="p-2 rounded-lg transition-all bg-white/10 hover:bg-white/20"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Alerts', count: alerts.length, color: 'bg-blue-500/20 text-blue-400' },
            { label: 'Active', count: alerts.filter(a => a.status === 'active').length, color: 'bg-green-500/20 text-green-400' },
            { label: 'Triggered', count: alerts.filter(a => a.status === 'triggered').length, color: 'bg-yellow-500/20 text-yellow-400' },
            { label: 'Expired', count: alerts.filter(a => a.status === 'expired').length, color: 'bg-gray-500/20 text-gray-400' },
          ].map((stat) => (
            <div key={stat.label} className={`p-4 rounded-xl ${stat.color} border border-white/10`}>
              <div className="text-2xl font-bold">{stat.count}</div>
              <div className="text-sm opacity-80">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4">
          {['all', 'active', 'triggered', 'expired', 'disabled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === status 
                  ? 'bg-purple-500 text-white' 
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Alerts List */}
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}>
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
            </div>
          ) : filteredAlerts.length > 0 ? (
            <div className="divide-y divide-white/10">
              {filteredAlerts.map((alert) => {
                const condition = getConditionDisplay(alert.condition);
                const ConditionIcon = condition.icon;
                const statusBadge = STATUS_BADGES[alert.status] || STATUS_BADGES.active;

                return (
                  <div 
                    key={alert.id} 
                    className={`p-4 hover:bg-white/5 transition-colors ${alert.status === 'triggered' ? 'bg-yellow-500/5' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {/* Condition Icon */}
                        <div className={`p-3 rounded-xl bg-white/10 ${condition.color}`}>
                          <ConditionIcon className="w-6 h-6" />
                        </div>

                        {/* Alert Details */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-lg">{alert.symbol}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs border ${statusBadge.color}`}>
                              {statusBadge.label}
                            </span>
                            {alert.repeat && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-purple-500/20 text-purple-400 border border-purple-500/30">
                                Repeat
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-400 mt-1">
                            {condition.label}: <span className="font-medium text-white">₹{alert.target_price?.toLocaleString('en-IN')}</span>
                            {alert.condition === 'percent_change' && (
                              <span> ({alert.percent_change}%)</span>
                            )}
                          </div>
                          {alert.note && (
                            <div className="text-xs text-gray-500 mt-1">📝 {alert.note}</div>
                          )}
                          {alert.triggered_at && (
                            <div className="text-xs text-yellow-400 mt-1">
                              Triggered at ₹{alert.triggered_price?.toLocaleString('en-IN')} on {new Date(alert.triggered_at).toLocaleString('en-IN')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {alert.status === 'triggered' && (
                          <button
                            onClick={() => handleResetAlert(alert.id)}
                            className="p-2 rounded-lg hover:bg-green-500/20 text-green-400 transition-colors"
                            title="Reset Alert"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleToggleStatus(alert)}
                          className={`p-2 rounded-lg transition-colors ${
                            alert.status === 'active' 
                              ? 'hover:bg-yellow-500/20 text-yellow-400' 
                              : 'hover:bg-green-500/20 text-green-400'
                          }`}
                          title={alert.status === 'active' ? 'Disable' : 'Enable'}
                        >
                          {alert.status === 'active' ? <VolumeX className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => openEditModal(alert)}
                          className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAlert(alert.id)}
                          className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center">
              <Bell className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400 mb-4">No alerts found</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 rounded-xl font-medium text-white"
                style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
              >
                Create Your First Alert
              </button>
            </div>
          )}
        </div>

        {/* Create/Edit Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div 
              className="w-full max-w-md rounded-2xl p-6 border border-white/10"
              style={{ backgroundColor: 'var(--theme-surface, #1a1a2e)' }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BellRing className="w-5 h-5 text-amber-500" />
                  {editingAlert ? 'Edit Alert' : 'Create Alert'}
                </h2>
                <button
                  onClick={() => { setShowCreateModal(false); setEditingAlert(null); resetForm(); }}
                  className="p-2 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateAlert} className="space-y-4">
                {/* Symbol */}
                <div>
                  <label className="block text-sm font-medium mb-2">Stock Symbol</label>
                  <input
                    type="text"
                    value={formData.symbol}
                    onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                    placeholder="e.g., RELIANCE"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
                    required
                  />
                  {/* Quick select */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {POPULAR_STOCKS.map((stock) => (
                      <button
                        key={stock}
                        type="button"
                        onClick={() => setFormData({ ...formData, symbol: stock })}
                        className="px-2 py-1 text-xs rounded bg-white/10 hover:bg-white/20 transition-colors"
                      >
                        {stock}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Condition */}
                <div>
                  <label className="block text-sm font-medium mb-2">Condition</label>
                  <div className="grid grid-cols-2 gap-2">
                    {ALERT_CONDITIONS.map((cond) => {
                      const Icon = cond.icon;
                      return (
                        <button
                          key={cond.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, condition: cond.value })}
                          className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                            formData.condition === cond.value
                              ? 'border-purple-500 bg-purple-500/20'
                              : 'border-white/20 bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${cond.color}`} />
                          <span className="text-sm">{cond.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Target Price */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {formData.condition === 'percent_change' ? 'Reference Price' : 'Target Price'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.target_price}
                      onChange={(e) => setFormData({ ...formData, target_price: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
                      required
                    />
                  </div>
                </div>

                {/* Percent Change (conditional) */}
                {formData.condition === 'percent_change' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Change Threshold (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        value={formData.percent_change}
                        onChange={(e) => setFormData({ ...formData, percent_change: e.target.value })}
                        placeholder="5.0"
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
                        required={formData.condition === 'percent_change'}
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                    </div>
                  </div>
                )}

                {/* Note */}
                <div>
                  <label className="block text-sm font-medium mb-2">Note (Optional)</label>
                  <input
                    type="text"
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    placeholder="e.g., Buy on breakout"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
                  />
                </div>

                {/* Expiry & Repeat */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Expiry (Days)</label>
                    <input
                      type="number"
                      value={formData.expiry_days}
                      onChange={(e) => setFormData({ ...formData, expiry_days: e.target.value })}
                      placeholder="Never"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 focus:border-purple-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Repeat Alert</label>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, repeat: !formData.repeat })}
                      className={`w-full px-4 py-3 rounded-xl border transition-all ${
                        formData.repeat 
                          ? 'border-green-500 bg-green-500/20 text-green-400' 
                          : 'border-white/20 bg-white/10'
                      }`}
                    >
                      {formData.repeat ? '✓ Repeat On' : 'One-time'}
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-medium text-white transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(to right, var(--theme-primary, #8b5cf6), var(--theme-secondary, #ec4899))' }}
                >
                  {editingAlert ? 'Update Alert' : 'Create Alert'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
