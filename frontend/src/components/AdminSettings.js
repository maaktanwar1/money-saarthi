import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Settings, Palette, Database, Save, RefreshCw, Check, 
  Sun, Moon, Droplet, Eye, AlertCircle, CreditCard, Key,
  BookOpen, Plus, Trash2, Edit2, FileText, X, Server, Globe, Shield
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

// Helper to get auth headers
const getAuthHeaders = () => {
  const sessionId = localStorage.getItem('session_id');
  return sessionId ? { 'X-Session-ID': sessionId } : {};
};

// Create axios instance with auth
const authAxios = {
  get: (url, config = {}) => axios.get(url, { 
    ...config, 
    withCredentials: true, 
    headers: { ...getAuthHeaders(), ...config.headers } 
  }),
  post: (url, data, config = {}) => axios.post(url, data, { 
    ...config, 
    withCredentials: true, 
    headers: { ...getAuthHeaders(), ...config.headers } 
  }),
  put: (url, data, config = {}) => axios.put(url, data, { 
    ...config, 
    withCredentials: true, 
    headers: { ...getAuthHeaders(), ...config.headers } 
  }),
  delete: (url, config = {}) => axios.delete(url, { 
    ...config, 
    withCredentials: true, 
    headers: { ...getAuthHeaders(), ...config.headers } 
  }),
};

export default function AdminSettings({ onThemeChange }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [presets, setPresets] = useState([]);
  const [activeTab, setActiveTab] = useState('theme');
  const [message, setMessage] = useState(null);
  
  // Theme form state
  const [theme, setTheme] = useState({
    primary_color: '#8b5cf6',
    secondary_color: '#ec4899',
    accent_color: '#10b981',
    background_color: '#0f172a',
    text_color: '#ffffff',
    card_background: 'rgba(255, 255, 255, 0.08)',
    tab_color: 'rgba(255, 255, 255, 0.1)',
    tab_active_color: '#8b5cf6',
    font_color: '#ffffff',
    positive_color: '#22c55e',
    negative_color: '#ef4444',
    mode: 'dark'
  });

  // Payment settings state
  const [paymentSettings, setPaymentSettings] = useState({
    razorpay_key_id: '',
    razorpay_key_secret: '',
    is_configured: false
  });

  // API Provider credentials state
  const [apiCredentials, setApiCredentials] = useState({
    upstox_api_key: '',
    upstox_api_secret: '',
    upstox_redirect_uri: '',
    dhan_client_id: '',
    dhan_access_token: '',
    fyers_app_id: '',
    fyers_secret_key: '',
    angel_api_key: '',
    angel_client_id: '',
    anthropic_api_key: '',  // Claude Opus 4.5 for AI Trading Agent
  });
  const [showApiCredentials, setShowApiCredentials] = useState(false);

  // Content management state
  const [courses, setCourses] = useState([]);
  const [strategies, setStrategies] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [editingStrategy, setEditingStrategy] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showStrategyModal, setShowStrategyModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      await fetchSettings();
      await fetchPresets();
      await fetchPaymentSettings();
      await fetchCourses();
      await fetchStrategies();
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await authAxios.get(`${API}/admin/settings`);
      setSettings(response.data);
      if (response.data.theme && Object.keys(response.data.theme).length > 0) {
        setTheme(prev => ({ ...prev, ...response.data.theme }));
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      showMessage('Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchPresets = async () => {
    try {
      const response = await authAxios.get(`${API}/admin/settings/theme/presets`);
      setPresets(response.data.presets || []);
    } catch (err) {
      console.error('Error fetching presets:', err);
    }
  };

  const fetchPaymentSettings = async () => {
    try {
      const response = await authAxios.get(`${API}/admin/settings/payment`);
      setPaymentSettings(response.data);
    } catch (err) {
      console.error('Error fetching payment settings:', err);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await authAxios.get(`${API}/admin/courses`);
      setCourses(response.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const fetchStrategies = async () => {
    try {
      const response = await authAxios.get(`${API}/admin/strategies`);
      setStrategies(response.data);
    } catch (err) {
      console.error('Error fetching strategies:', err);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleThemeChange = (key, value) => {
    setTheme(prev => ({ ...prev, [key]: value }));
  };

  const saveTheme = async () => {
    try {
      setSaving(true);
      await authAxios.put(`${API}/admin/settings/theme`, theme);
      showMessage('Theme saved successfully! Refresh page to see changes.');
      if (onThemeChange) onThemeChange(theme);
    } catch (err) {
      console.error('Error saving theme:', err);
      showMessage('Failed to save theme', 'error');
    } finally {
      setSaving(false);
    }
  };

  const resetTheme = async () => {
    if (!window.confirm('Reset theme to defaults?')) return;
    try {
      setSaving(true);
      await authAxios.post(`${API}/admin/settings/theme/reset`, {});
      await fetchSettings();
      showMessage('Theme reset to defaults');
      if (onThemeChange) onThemeChange(null);
    } catch (err) {
      showMessage('Failed to reset theme', 'error');
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset) => {
    setTheme(preset.theme);
    showMessage(`Applied "${preset.name}" preset. Click Save to apply permanently.`, 'success');
  };

  const updateApiProvider = async (providerId) => {
    try {
      setSaving(true);
      await authAxios.put(`${API}/admin/settings/provider`, { provider: providerId });
      showMessage(`Switched to ${providerId}`);
      await fetchSettings();
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Failed to switch provider', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveApiCredentials = async () => {
    try {
      setSaving(true);
      await authAxios.put(`${API}/admin/settings/api-credentials`, apiCredentials);
      showMessage('API credentials saved successfully! Restart server to apply.');
      await fetchSettings();
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Failed to save API credentials', 'error');
    } finally {
      setSaving(false);
    }
  };

  const fetchApiCredentials = async () => {
    try {
      const response = await authAxios.get(`${API}/admin/settings/api-credentials`);
      setApiCredentials(response.data);
    } catch (err) {
      console.error('Error fetching API credentials:', err);
    }
  };

  const savePaymentSettings = async () => {
    try {
      setSaving(true);
      await authAxios.put(`${API}/admin/settings/payment`, paymentSettings);
      showMessage('Payment settings saved successfully!');
      await fetchPaymentSettings();
    } catch (err) {
      showMessage('Failed to save payment settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveCourse = async () => {
    try {
      setSaving(true);
      if (editingCourse.isNew) {
        await authAxios.post(`${API}/admin/courses`, editingCourse);
        showMessage('Course created successfully!');
      } else {
        await authAxios.put(`${API}/admin/courses/${editingCourse.id}`, editingCourse);
        showMessage('Course updated successfully!');
      }
      setShowCourseModal(false);
      setEditingCourse(null);
      await fetchCourses();
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Failed to save course', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteCourse = async (courseId) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await authAxios.delete(`${API}/admin/courses/${courseId}`);
      showMessage('Course deleted');
      await fetchCourses();
    } catch (err) {
      showMessage('Failed to delete course', 'error');
    }
  };

  const saveStrategy = async () => {
    try {
      setSaving(true);
      if (editingStrategy.isNew) {
        await authAxios.post(`${API}/admin/strategies`, editingStrategy);
        showMessage('Strategy created successfully!');
      } else {
        await authAxios.put(`${API}/admin/strategies/${editingStrategy.id}`, editingStrategy);
        showMessage('Strategy updated successfully!');
      }
      setShowStrategyModal(false);
      setEditingStrategy(null);
      await fetchStrategies();
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Failed to save strategy', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteStrategy = async (strategyId) => {
    if (!window.confirm('Delete this strategy?')) return;
    try {
      await authAxios.delete(`${API}/admin/strategies/${strategyId}`);
      showMessage('Strategy deleted');
      await fetchStrategies();
    } catch (err) {
      showMessage('Failed to delete strategy', 'error');
    }
  };

  // Upstox OAuth Connect Component
  const UpstoxConnectButton = () => {
    const [upstoxStatus, setUpstoxStatus] = React.useState({ connected: false, loading: true });
    const [connecting, setConnecting] = React.useState(false);

    React.useEffect(() => {
      checkUpstoxStatus();
    }, []);

    const checkUpstoxStatus = async () => {
      try {
        const response = await authAxios.get(`${API}/upstox/status`);
        setUpstoxStatus({ ...response.data, loading: false });
      } catch (err) {
        setUpstoxStatus({ connected: false, loading: false, error: err.message });
      }
    };

    const connectUpstox = async () => {
      setConnecting(true);
      try {
        const response = await authAxios.get(`${API}/upstox/auth-url`);
        if (response.data.auth_url) {
          // Redirect to Upstox login
          window.location.href = response.data.auth_url;
        }
      } catch (err) {
        showMessage(err.response?.data?.detail || 'Failed to get auth URL', 'error');
        setConnecting(false);
      }
    };

    const disconnectUpstox = async () => {
      if (!window.confirm('Disconnect from Upstox?')) return;
      try {
        await authAxios.post(`${API}/upstox/disconnect`, {});
        showMessage('Upstox disconnected');
        setUpstoxStatus({ connected: false, loading: false });
      } catch (err) {
        showMessage('Failed to disconnect', 'error');
      }
    };

    if (upstoxStatus.loading) {
      return (
        <div className="mt-4 p-3 bg-white/5 rounded-lg text-center text-sm text-gray-400">
          Checking Upstox connection...
        </div>
      );
    }

    return (
      <div className="mt-4 p-4 bg-white/5 rounded-lg">
        {upstoxStatus.connected ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <p className="text-green-400 font-medium">Connected to Upstox</p>
                {upstoxStatus.user && (
                  <p className="text-xs text-gray-400">User: {upstoxStatus.user}</p>
                )}
              </div>
            </div>
            <button
              onClick={disconnectUpstox}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all text-sm"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-400 font-medium">Upstox Not Connected</p>
              <p className="text-xs text-gray-400">Click connect to authenticate with Upstox</p>
            </div>
            <button
              onClick={connectUpstox}
              disabled={connecting}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-sm flex items-center gap-2"
            >
              {connecting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>Connect with Upstox</>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  // Dhan Status & Connect Component
  const DhanConnectButton = () => {
    const [dhanStatus, setDhanStatus] = React.useState({ connected: false, loading: true });
    const [saving, setSaving] = React.useState(false);

    React.useEffect(() => {
      checkDhanStatus();
    }, []);

    const checkDhanStatus = async () => {
      try {
        const response = await axios.get(`${API}/dhan/status`, { withCredentials: true });
        setDhanStatus({ ...response.data, loading: false });
      } catch (err) {
        setDhanStatus({ connected: false, configured: false, loading: false, error: err.message });
      }
    };

    const saveDhanCredentials = async () => {
      if (!apiCredentials.dhan_client_id || !apiCredentials.dhan_access_token) {
        showMessage('Please enter both Client ID and Access Token', 'error');
        return;
      }
      setSaving(true);
      try {
        await axios.post(`${API}/dhan/configure`, {
          client_id: apiCredentials.dhan_client_id,
          access_token: apiCredentials.dhan_access_token
        }, { withCredentials: true });
        showMessage('Dhan credentials saved successfully');
        checkDhanStatus();
      } catch (err) {
        showMessage(err.response?.data?.detail || 'Failed to save credentials', 'error');
      }
      setSaving(false);
    };

    const disconnectDhan = async () => {
      if (!window.confirm('Disconnect from Dhan?')) return;
      try {
        await axios.post(`${API}/dhan/disconnect`, {}, { withCredentials: true });
        showMessage('Dhan disconnected');
        setApiCredentials(prev => ({ ...prev, dhan_client_id: '', dhan_access_token: '' }));
        setDhanStatus({ connected: false, configured: false, loading: false });
      } catch (err) {
        showMessage('Failed to disconnect', 'error');
      }
    };

    if (dhanStatus.loading) {
      return (
        <div className="mt-4 p-3 bg-white/5 rounded-lg text-center text-sm text-gray-400">
          Checking Dhan connection...
        </div>
      );
    }

    return (
      <div className="mt-4 p-4 bg-white/5 rounded-lg">
        {dhanStatus.connected ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <p className="text-green-400 font-medium">Connected to Dhan</p>
                <p className="text-xs text-gray-400">API is working</p>
              </div>
            </div>
            <button
              onClick={disconnectDhan}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all text-sm"
            >
              Disconnect
            </button>
          </div>
        ) : dhanStatus.configured ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-400 font-medium">Dhan Credentials Invalid</p>
              <p className="text-xs text-gray-400">{dhanStatus.message || 'Please check your credentials'}</p>
            </div>
            <button
              onClick={disconnectDhan}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all text-sm"
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 font-medium">Dhan Not Configured</p>
              <p className="text-xs text-gray-500">Enter Client ID & Access Token above, then click Save</p>
            </div>
            <button
              onClick={saveDhanCredentials}
              disabled={saving}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all text-sm flex items-center gap-2"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>Save & Connect</>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  const colorInputs = [
    { key: 'primary_color', label: 'Primary Color', description: 'Main accent (buttons, links)' },
    { key: 'secondary_color', label: 'Secondary Color', description: 'Secondary accent (gradients)' },
    { key: 'accent_color', label: 'Accent Color', description: 'Highlights and CTAs' },
    { key: 'background_color', label: 'Site Background', description: 'Main page background' },
    { key: 'card_background', label: 'Card Background', description: 'Card/panel backgrounds' },
    { key: 'text_color', label: 'Text Color', description: 'Primary text color' },
    { key: 'font_color', label: 'Font Color', description: 'Secondary text color' },
    { key: 'tab_color', label: 'Tab Color', description: 'Inactive tab background' },
    { key: 'tab_active_color', label: 'Active Tab', description: 'Selected tab color' },
    { key: 'positive_color', label: 'Positive/Gain', description: 'Green for gains' },
    { key: 'negative_color', label: 'Negative/Loss', description: 'Red for losses' }
  ];

  return (
    <div className="space-y-6">
      {/* Message Toast */}
      {message && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 ${
          message.type === 'error' ? 'bg-red-500' : 'bg-green-500'
        } text-white`}>
          {message.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      {/* Settings Tabs */}
      <div className="flex flex-wrap gap-3 border-b border-white/10 pb-4">
        {[
          { id: 'theme', label: 'Theme', icon: Palette },
          { id: 'payment', label: 'Payment', icon: CreditCard },
          { id: 'data', label: 'Data Provider', icon: Database },
          { id: 'courses', label: 'Courses', icon: BookOpen },
          { id: 'strategies', label: 'Strategies', icon: FileText },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === tab.id ? 'bg-purple-500 text-white' : 'bg-white/10 hover:bg-white/20'
            }`}
            data-testid={`settings-tab-${tab.id}`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Theme Tab */}
      {activeTab === 'theme' && (
        <div className="space-y-6">
          {/* Theme Presets */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              Theme Presets
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {presets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className="p-4 rounded-xl border border-white/10 hover:border-purple-500 transition-all group"
                  style={{ backgroundColor: preset.theme.background_color }}
                  data-testid={`preset-${preset.id}`}
                >
                  <div className="flex gap-1 mb-2">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.theme.primary_color }} />
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.theme.secondary_color }} />
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.theme.accent_color }} />
                  </div>
                  <p className="text-xs font-medium" style={{ color: preset.theme.text_color }}>
                    {preset.name}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker Grid */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Droplet className="w-5 h-5 text-purple-400" />
              Custom Colors
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {colorInputs.map(({ key, label, description }) => (
                <div key={key} className="bg-white/5 p-4 rounded-xl">
                  <label className="block text-sm font-medium mb-1">{label}</label>
                  <p className="text-xs text-gray-400 mb-2">{description}</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={theme[key]?.startsWith('rgba') ? '#ffffff' : theme[key]}
                      onChange={(e) => handleThemeChange(key, e.target.value)}
                      className="w-12 h-10 rounded-lg cursor-pointer border-0"
                      data-testid={`color-${key}`}
                    />
                    <input
                      type="text"
                      value={theme[key]}
                      onChange={(e) => handleThemeChange(key, e.target.value)}
                      className="flex-1 px-3 py-2 bg-white/10 border border-white/10 rounded-lg text-sm"
                      placeholder="#000000 or rgba(...)"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Mode Toggle */}
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-medium">Mode:</span>
              <button
                onClick={() => handleThemeChange('mode', 'dark')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  theme.mode === 'dark' ? 'bg-purple-500 text-white' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <Moon className="w-4 h-4" /> Dark
              </button>
              <button
                onClick={() => handleThemeChange('mode', 'light')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  theme.mode === 'light' ? 'bg-purple-500 text-white' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <Sun className="w-4 h-4" /> Light
              </button>
            </div>
          </div>

          {/* Live Preview */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              Live Preview
            </h3>
            <div 
              className="p-6 rounded-xl border border-white/10"
              style={{ backgroundColor: theme.background_color }}
            >
              <div 
                className="p-4 rounded-xl mb-4"
                style={{ backgroundColor: theme.card_background }}
              >
                <h4 style={{ color: theme.text_color }} className="font-bold text-lg mb-2">Sample Card</h4>
                <p style={{ color: theme.font_color }} className="text-sm mb-3">This is preview text</p>
                <div className="flex gap-3">
                  <span style={{ color: theme.positive_color }} className="font-bold">+2.5%</span>
                  <span style={{ color: theme.negative_color }} className="font-bold">-1.2%</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  className="px-4 py-2 rounded-lg font-medium"
                  style={{ backgroundColor: theme.tab_color, color: theme.text_color }}
                >
                  Inactive Tab
                </button>
                <button 
                  className="px-4 py-2 rounded-lg font-medium text-white"
                  style={{ backgroundColor: theme.tab_active_color }}
                >
                  Active Tab
                </button>
                <button 
                  className="px-4 py-2 rounded-lg font-medium text-white"
                  style={{ background: `linear-gradient(to right, ${theme.primary_color}, ${theme.secondary_color})` }}
                >
                  Gradient Button
                </button>
              </div>
            </div>
          </div>

          {/* Save/Reset Buttons */}
          <div className="flex gap-4">
            <button
              onClick={saveTheme}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl hover:scale-105 transition-all disabled:opacity-50"
              data-testid="save-theme-btn"
            >
              {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Theme
            </button>
            <button
              onClick={resetTheme}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-all disabled:opacity-50"
              data-testid="reset-theme-btn"
            >
              <RefreshCw className="w-5 h-5" />
              Reset to Default
            </button>
          </div>
        </div>
      )}

      {/* Payment Tab */}
      {activeTab === 'payment' && (
        <div className="space-y-6">
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-purple-400" />
              Razorpay Configuration
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Enter your Razorpay API keys to enable payment processing. Get your keys from{' '}
              <a href="https://dashboard.razorpay.com/app/keys" target="_blank" rel="noopener noreferrer" className="text-purple-400 underline">
                Razorpay Dashboard
              </a>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Razorpay Key ID</label>
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={paymentSettings.razorpay_key_id}
                    onChange={(e) => setPaymentSettings(prev => ({ ...prev, razorpay_key_id: e.target.value }))}
                    placeholder="rzp_test_xxxxxxxxxxxxx"
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                    data-testid="razorpay-key-id"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Razorpay Key Secret</label>
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={paymentSettings.razorpay_key_secret}
                    onChange={(e) => setPaymentSettings(prev => ({ ...prev, razorpay_key_secret: e.target.value }))}
                    placeholder="Enter secret key"
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                    data-testid="razorpay-key-secret"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 mt-6">
                <button
                  onClick={savePaymentSettings}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl hover:scale-105 transition-all disabled:opacity-50"
                  data-testid="save-payment-btn"
                >
                  {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Save Payment Settings
                </button>
                
                {paymentSettings.is_configured && (
                  <span className="flex items-center gap-2 text-green-400">
                    <Check className="w-5 h-5" />
                    Razorpay Configured
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Provider Tab */}
      {activeTab === 'data' && settings && (
        <div className="space-y-6">
          {/* Current Provider Selection */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-400" />
              Market Data Provider
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Choose your preferred data source for stock market data. Configure API credentials below to enable more providers.
            </p>
            
            <div className="space-y-4">
              {settings.available_providers?.map(provider => (
                <div 
                  key={provider.id}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    settings.api_provider === provider.id 
                      ? 'border-purple-500 bg-purple-500/10' 
                      : provider.status === 'not_configured' 
                        ? 'border-white/5 bg-white/2 opacity-60' 
                        : 'border-white/10 hover:border-white/30'
                  }`}
                  onClick={() => provider.status !== 'not_configured' && updateApiProvider(provider.id)}
                  data-testid={`provider-${provider.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        provider.id === 'yahoo_finance' ? 'bg-purple-500/20' :
                        provider.id === 'upstox' ? 'bg-green-500/20' :
                        provider.id === 'dhan' ? 'bg-blue-500/20' :
                        provider.id === 'fyers' ? 'bg-orange-500/20' :
                        provider.id === 'angel' ? 'bg-red-500/20' : 'bg-gray-500/20'
                      }`}>
                        <Globe className={`w-5 h-5 ${
                          provider.id === 'yahoo_finance' ? 'text-purple-400' :
                          provider.id === 'upstox' ? 'text-green-400' :
                          provider.id === 'dhan' ? 'text-blue-400' :
                          provider.id === 'fyers' ? 'text-orange-400' :
                          provider.id === 'angel' ? 'text-red-400' : 'text-gray-400'
                        }`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-bold">{provider.name}</h4>
                          {settings.api_provider === provider.id && (
                            <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full flex items-center gap-1">
                              <Check className="w-3 h-3" /> Active
                            </span>
                          )}
                          {provider.status === 'not_configured' && (
                            <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                              Needs Setup
                            </span>
                          )}
                          {provider.status === 'configured' && settings.api_provider !== provider.id && (
                            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                              Ready
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm">{provider.description}</p>
                        {provider.requires_key && (
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <Key className="w-3 h-3" /> Requires API credentials
                          </p>
                        )}
                      </div>
                    </div>
                    {settings.api_provider === provider.id && (
                      <Check className="w-6 h-6 text-green-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* API Credentials Configuration */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Key className="w-5 h-5 text-yellow-400" />
                API Credentials
              </h3>
              <button
                onClick={() => {
                  if (!showApiCredentials) fetchApiCredentials();
                  setShowApiCredentials(!showApiCredentials);
                }}
                className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all text-sm"
              >
                {showApiCredentials ? 'Hide Credentials' : 'Configure Credentials'}
              </button>
            </div>
            
            {showApiCredentials && (
              <div className="space-y-6 mt-6">
                {/* Upstox Credentials */}
                <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
                  <h4 className="font-semibold text-green-400 mb-4 flex items-center gap-2">
                    <Server className="w-4 h-4" /> Upstox API
                    <a href="https://upstox.com/developer/api" target="_blank" rel="noopener noreferrer" 
                       className="text-xs text-gray-400 hover:text-white ml-auto">
                      Get API Keys →
                    </a>
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">API Key</label>
                      <input
                        type="password"
                        value={apiCredentials.upstox_api_key}
                        onChange={(e) => setApiCredentials({...apiCredentials, upstox_api_key: e.target.value})}
                        placeholder="Enter Upstox API Key"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">API Secret</label>
                      <input
                        type="password"
                        value={apiCredentials.upstox_api_secret}
                        onChange={(e) => setApiCredentials({...apiCredentials, upstox_api_secret: e.target.value})}
                        placeholder="Enter Upstox API Secret"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm text-gray-400 mb-2">Redirect URI (for OAuth)</label>
                      <input
                        type="text"
                        value={apiCredentials.upstox_redirect_uri}
                        onChange={(e) => setApiCredentials({...apiCredentials, upstox_redirect_uri: e.target.value})}
                        placeholder="http://localhost:3000/callback/upstox"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                  </div>
                  {/* Upstox OAuth Connect Button */}
                  <UpstoxConnectButton />
                </div>

                {/* Dhan Credentials */}
                <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                  <h4 className="font-semibold text-blue-400 mb-4 flex items-center gap-2">
                    <Server className="w-4 h-4" /> Dhan API
                    <a href="https://dhanhq.co/knowledge-center/trading-with-api/" target="_blank" rel="noopener noreferrer" 
                       className="text-xs text-gray-400 hover:text-white ml-auto">
                      Get API Keys →
                    </a>
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Client ID</label>
                      <input
                        type="text"
                        value={apiCredentials.dhan_client_id}
                        onChange={(e) => setApiCredentials({...apiCredentials, dhan_client_id: e.target.value})}
                        placeholder="Your Dhan Client ID (e.g., 1100XXXXXX)"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Access Token</label>
                      <input
                        type="password"
                        value={apiCredentials.dhan_access_token}
                        onChange={(e) => setApiCredentials({...apiCredentials, dhan_access_token: e.target.value})}
                        placeholder="Your Dhan Access Token"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                  </div>
                  {/* Dhan Connect Button */}
                  <DhanConnectButton />
                </div>

                {/* Fyers Credentials */}
                <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl">
                  <h4 className="font-semibold text-orange-400 mb-4 flex items-center gap-2">
                    <Server className="w-4 h-4" /> Fyers API
                    <a href="https://myapi.fyers.in/docs/" target="_blank" rel="noopener noreferrer" 
                       className="text-xs text-gray-400 hover:text-white ml-auto">
                      Get API Keys →
                    </a>
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">App ID</label>
                      <input
                        type="text"
                        value={apiCredentials.fyers_app_id}
                        onChange={(e) => setApiCredentials({...apiCredentials, fyers_app_id: e.target.value})}
                        placeholder="Enter Fyers App ID"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Secret Key</label>
                      <input
                        type="password"
                        value={apiCredentials.fyers_secret_key}
                        onChange={(e) => setApiCredentials({...apiCredentials, fyers_secret_key: e.target.value})}
                        placeholder="Enter Fyers Secret Key"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Angel One Credentials */}
                <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
                  <h4 className="font-semibold text-red-400 mb-4 flex items-center gap-2">
                    <Server className="w-4 h-4" /> Angel One (SmartAPI)
                    <a href="https://smartapi.angelbroking.com/docs" target="_blank" rel="noopener noreferrer" 
                       className="text-xs text-gray-400 hover:text-white ml-auto">
                      Get API Keys →
                    </a>
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">API Key</label>
                      <input
                        type="password"
                        value={apiCredentials.angel_api_key}
                        onChange={(e) => setApiCredentials({...apiCredentials, angel_api_key: e.target.value})}
                        placeholder="Enter Angel One API Key"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Client ID</label>
                      <input
                        type="text"
                        value={apiCredentials.angel_client_id}
                        onChange={(e) => setApiCredentials({...apiCredentials, angel_client_id: e.target.value})}
                        placeholder="Enter Angel One Client ID"
                        className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Anthropic Claude AI */}
                <div className="p-6 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-xl border border-orange-500/20">
                  <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">🤖</span> Anthropic Claude API (AI Trading Agent)
                    <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full ml-2">Claude Opus 4.5</span>
                    <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300 text-sm ml-auto">
                      Get API Key →
                    </a>
                  </h4>
                  <div className="mb-4">
                    <label className="block text-sm text-gray-400 mb-2">Anthropic API Key</label>
                    <input
                      type="password"
                      value={apiCredentials.anthropic_api_key}
                      onChange={(e) => setApiCredentials({...apiCredentials, anthropic_api_key: e.target.value})}
                      placeholder="sk-ant-api03-... (Enter your Anthropic API Key)"
                      className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-500"
                    />
                  </div>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 text-orange-400" />
                    Powers the AI Trading Agent with Claude Opus 4.5 for intelligent NSE intraday trading recommendations
                  </p>
                </div>

                {/* Save Button */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={saveApiCredentials}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl hover:scale-105 transition-all disabled:opacity-50"
                  >
                    {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Save All Credentials
                  </button>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Shield className="w-4 h-4" />
                    Credentials are encrypted and stored securely
                  </p>
                </div>

                {/* Info Box */}
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                  <div className="flex gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-200">
                      <p className="font-semibold mb-1">How to get API credentials:</p>
                      <ol className="list-decimal list-inside space-y-1 text-blue-300">
                        <li>Create an account with your preferred broker (Upstox, Dhan, Fyers, or Angel One)</li>
                        <li>Apply for API access in their developer portal</li>
                        <li>Once approved, copy your API Key/Secret from the portal</li>
                        <li>Paste credentials above and save</li>
                        <li>Restart the server to apply changes</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                Course Management
              </h3>
              <button
                onClick={() => {
                  setEditingCourse({
                    isNew: true,
                    id: '',
                    title: '',
                    description: '',
                    video_url: '',
                    duration: '1 hour',
                    level: 'Beginner',
                    category: 'Technical Analysis',
                    modules: []
                  });
                  setShowCourseModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                data-testid="add-course-btn"
              >
                <Plus className="w-4 h-4" />
                Add Course
              </button>
            </div>
            
            <div className="space-y-3">
              {courses.map(course => (
                <div key={course.id} className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="font-bold">{course.title}</h4>
                    <p className="text-sm text-gray-400">{course.category} • {course.level} • {course.duration}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingCourse({ ...course, isNew: false });
                        setShowCourseModal(true);
                      }}
                      className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30"
                      data-testid={`edit-course-${course.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteCourse(course.id)}
                      className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
                      data-testid={`delete-course-${course.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Strategies Tab */}
      {activeTab === 'strategies' && (
        <div className="space-y-6">
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                Trading Strategies
              </h3>
              <button
                onClick={() => {
                  setEditingStrategy({
                    isNew: true,
                    id: '',
                    title: '',
                    description: '',
                    category: 'Price Action',
                    content: '',
                    difficulty: 'Intermediate',
                    tags: []
                  });
                  setShowStrategyModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                data-testid="add-strategy-btn"
              >
                <Plus className="w-4 h-4" />
                Add Strategy
              </button>
            </div>
            
            <div className="space-y-3">
              {strategies.map(strategy => (
                <div key={strategy.id} className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="font-bold">{strategy.title}</h4>
                    <p className="text-sm text-gray-400">{strategy.category} • {strategy.difficulty}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingStrategy({ ...strategy, isNew: false });
                        setShowStrategyModal(true);
                      }}
                      className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30"
                      data-testid={`edit-strategy-${strategy.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteStrategy(strategy.id)}
                      className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
                      data-testid={`delete-strategy-${strategy.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Course Edit Modal */}
      {showCourseModal && editingCourse && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">{editingCourse.isNew ? 'Add Course' : 'Edit Course'}</h3>
              <button onClick={() => setShowCourseModal(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Course ID</label>
                <input
                  type="text"
                  value={editingCourse.id}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, id: e.target.value }))}
                  disabled={!editingCourse.isNew}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl disabled:opacity-50"
                  placeholder="price-action-101"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  placeholder="Course Title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl h-24"
                  placeholder="Course description..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Level</label>
                  <select
                    value={editingCourse.level}
                    onChange={(e) => setEditingCourse(prev => ({ ...prev, level: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Duration</label>
                  <input
                    type="text"
                    value={editingCourse.duration}
                    onChange={(e) => setEditingCourse(prev => ({ ...prev, duration: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                    placeholder="2 hours"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={editingCourse.category}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                >
                  <option value="Technical Analysis">Technical Analysis</option>
                  <option value="Price Action">Price Action</option>
                  <option value="Options Trading">Options Trading</option>
                  <option value="Swing Trading">Swing Trading</option>
                  <option value="Risk Management">Risk Management</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Video URL (YouTube)</label>
                <input
                  type="text"
                  value={editingCourse.video_url || ''}
                  onChange={(e) => setEditingCourse(prev => ({ ...prev, video_url: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  placeholder="https://youtube.com/..."
                />
              </div>
            </div>
            
            <div className="flex gap-4 mt-6">
              <button
                onClick={saveCourse}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl"
              >
                {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Save Course
              </button>
              <button
                onClick={() => setShowCourseModal(false)}
                className="px-6 py-3 bg-white/10 rounded-xl font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Strategy Edit Modal */}
      {showStrategyModal && editingStrategy && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">{editingStrategy.isNew ? 'Add Strategy' : 'Edit Strategy'}</h3>
              <button onClick={() => setShowStrategyModal(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={editingStrategy.title}
                  onChange={(e) => setEditingStrategy(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  placeholder="Strategy Title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <input
                  type="text"
                  value={editingStrategy.description}
                  onChange={(e) => setEditingStrategy(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  placeholder="Brief description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    value={editingStrategy.category}
                    onChange={(e) => setEditingStrategy(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  >
                    <option value="Price Action">Price Action</option>
                    <option value="Swing Trading">Swing Trading</option>
                    <option value="Intraday">Intraday</option>
                    <option value="Options">Options</option>
                    <option value="Risk Management">Risk Management</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Difficulty</label>
                  <select
                    value={editingStrategy.difficulty}
                    onChange={(e) => setEditingStrategy(prev => ({ ...prev, difficulty: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Content (Markdown supported)</label>
                <textarea
                  value={editingStrategy.content}
                  onChange={(e) => setEditingStrategy(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl h-64 font-mono text-sm"
                  placeholder="## Strategy Details&#10;&#10;Write your strategy content here..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                <input
                  type="text"
                  value={(editingStrategy.tags || []).join(', ')}
                  onChange={(e) => setEditingStrategy(prev => ({ 
                    ...prev, 
                    tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
                  }))}
                  className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl"
                  placeholder="swing-trading, ema, trend-following"
                />
              </div>
            </div>
            
            <div className="flex gap-4 mt-6">
              <button
                onClick={saveStrategy}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl"
              >
                {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Save Strategy
              </button>
              <button
                onClick={() => setShowStrategyModal(false)}
                className="px-6 py-3 bg-white/10 rounded-xl font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
