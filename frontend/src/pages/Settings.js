import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import { Card, CardContent, Button } from '../components/ui';
import { useConfirm } from '../hooks/useConfirm';

const SETTINGS_KEY = 'ms_settings';

const getSettings = () => {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
  } catch { return {}; }
};

const saveSettings = (settings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

// Custom toggle switch component
function Toggle({ checked, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-indigo-500' : 'bg-zinc-700'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </button>
  );
}

// Settings Page
export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(getSettings);
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const [ConfirmEl, confirm] = useConfirm();

  const update = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleSetting = (key) => update(key, !settings[key]);

  return (
    <PageLayout>
      {ConfirmEl}
      <SEO {...getSeoConfig('/settings')} path="/settings" />
      <PageHeader
        title="Settings"
        description="Customize your trading experience"
      />

      <Section>
        {saved && (
          <div className="rounded-lg px-4 py-3 text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
            Settings saved
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-6">
          {/* Sidebar */}
          <nav className="flex flex-col gap-1">
            {[
              { id: 'general', label: 'General', icon: '\u2699\uFE0F' },
              { id: 'notifications', label: 'Notifications', icon: '\uD83D\uDD14' },
              { id: 'api', label: 'Broker', icon: '\uD83D\uDD11' },
              { id: 'display', label: 'Display', icon: '\uD83C\uDFA8' },
              { id: 'data', label: 'Data & Privacy', icon: '\uD83D\uDD12' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                  activeTab === item.id
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-secondary hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="text-xl w-6 text-center">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Content */}
          <Card>
            <CardContent className="p-6">
              {activeTab === 'general' && (
                <div className="flex flex-col gap-6">
                  <h3 className="text-lg font-semibold text-primary">General Settings</h3>
                  <div className="flex flex-col gap-5">
                    <div>
                      <p className="text-sm text-secondary mb-2">Default Index</p>
                      <select
                        value={settings.defaultIndex || 'NIFTY'}
                        onChange={(e) => update('defaultIndex', e.target.value)}
                        className="w-full max-w-[300px] bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      >
                        <option value="NIFTY">NIFTY</option>
                        <option value="BANKNIFTY">BANKNIFTY</option>
                        <option value="FINNIFTY">FINNIFTY</option>
                      </select>
                    </div>
                    <div>
                      <p className="text-sm text-secondary mb-2">Default Expiry</p>
                      <select
                        value={settings.defaultExpiry || 'Weekly'}
                        onChange={(e) => update('defaultExpiry', e.target.value)}
                        className="w-full max-w-[300px] bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      >
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                      </select>
                    </div>
                    <div>
                      <p className="text-sm text-secondary mb-2">Timezone</p>
                      <select
                        value="Asia/Kolkata (IST)"
                        disabled
                        className="w-full max-w-[300px] bg-card border border-border rounded-lg px-3 py-2 text-sm text-muted opacity-60 cursor-not-allowed"
                      >
                        <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="flex flex-col gap-6">
                  <h3 className="text-lg font-semibold text-primary">Notification Preferences</h3>
                  <div className="flex flex-col gap-3">
                    {[
                      { key: 'notif_signals', label: 'Signal Alerts', desc: 'Get notified when new signals are generated' },
                      { key: 'notif_price', label: 'Price Alerts', desc: 'Notifications when prices hit your targets' },
                      { key: 'notif_news', label: 'Market News', desc: 'Breaking news and important updates' },
                      { key: 'notif_summary', label: 'Daily Summary', desc: 'End of day performance summary' },
                    ].map(item => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between p-4 rounded-lg bg-white/[0.02]"
                      >
                        <div>
                          <p className="text-sm font-medium text-primary">{item.label}</p>
                          <p className="text-sm text-secondary">{item.desc}</p>
                        </div>
                        <Toggle
                          checked={settings[item.key] !== false}
                          onChange={() => toggleSetting(item.key)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'api' && (
                <div className="flex flex-col gap-6">
                  <h3 className="text-lg font-semibold text-primary">Broker Connection</h3>
                  <div className="rounded-lg px-4 py-3 text-sm bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Connect your broker securely from the Algo Trading page. Your access token is stored locally and never shared.
                  </div>
                  <div className="flex flex-col gap-3">
                    {localStorage.getItem('ms_connected_broker') ? (
                      <div className="rounded-lg px-4 py-3 text-sm bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <p className="font-medium">
                          {localStorage.getItem('ms_connected_broker')?.toUpperCase()} Connected
                        </p>
                        <p className="text-sm text-secondary mt-1">
                          {localStorage.getItem('ms_is_sandbox') === 'true' ? 'Sandbox Mode' : 'Live Mode'}
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 rounded-lg bg-white/[0.02] border border-border">
                        <p className="text-secondary text-sm">No broker connected</p>
                      </div>
                    )}
                    <div>
                      <Button onClick={() => navigate('/algo')}>
                        {localStorage.getItem('ms_connected_broker') ? 'Manage Connection' : 'Connect Broker'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'display' && (
                <div className="flex flex-col gap-6">
                  <h3 className="text-lg font-semibold text-primary">Display Settings</h3>
                  <div className="flex flex-col gap-5">
                    <div>
                      <p className="text-sm text-secondary mb-2">Theme</p>
                      <div className="flex items-center gap-3">
                        <div
                          onClick={() => update('theme', 'dark')}
                          className={`p-3 rounded-lg border w-24 text-center cursor-pointer bg-black ${
                            settings.theme !== 'light'
                              ? 'border-indigo-500 text-white'
                              : 'border-border text-white/50'
                          }`}
                        >
                          Dark
                        </div>
                        <div
                          onClick={() => update('theme', 'light')}
                          className={`p-3 rounded-lg border w-24 text-center cursor-pointer bg-white ${
                            settings.theme === 'light'
                              ? 'border-indigo-500 text-black'
                              : 'border-border text-black/50'
                          }`}
                        >
                          Light
                        </div>
                      </div>
                      <span className="text-xs text-muted mt-2 block">
                        Dark theme is recommended for trading
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-primary">Compact Mode</p>
                        <span className="text-xs text-muted">
                          Reduce spacing for more data on screen
                        </span>
                      </div>
                      <Toggle
                        checked={!!settings.compactMode}
                        onChange={() => toggleSetting('compactMode')}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'data' && (
                <div className="flex flex-col gap-6">
                  <h3 className="text-lg font-semibold text-primary">Data & Privacy</h3>
                  <div className="flex flex-col gap-4">
                    <div className="p-4 rounded-lg bg-white/[0.02] border border-border">
                      <p className="font-medium text-primary mb-1">Your Data</p>
                      <p className="text-sm text-secondary">
                        All data is stored locally in your browser. Nothing is sent to external servers except broker API calls you initiate.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        onClick={() => {
                          const data = {};
                          for (let i = 0; i < localStorage.length; i++) {
                            const key = localStorage.key(i);
                            if (key.startsWith('ms_')) data[key] = localStorage.getItem(key);
                          }
                          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                          const a = document.createElement('a');
                          a.href = URL.createObjectURL(blob);
                          a.download = `money-saarthi-data-${new Date().toISOString().slice(0,10)}.json`;
                          a.click();
                        }}
                      >
                        Export My Data
                      </Button>
                      <Button
                        variant="outline"
                        className="text-red-500 border-red-500/30 hover:bg-red-500/10"
                        onClick={async () => {
                          const ok = await confirm({
                            title: 'Delete All Data',
                            message: 'This will delete all your local data including settings, saved signals, and broker tokens. Continue?',
                            confirmText: 'Delete All',
                            variant: 'destructive',
                          });
                          if (ok) {
                            const keysToRemove = [];
                            for (let i = 0; i < localStorage.length; i++) {
                              const key = localStorage.key(i);
                              if (key.startsWith('ms_')) keysToRemove.push(key);
                            }
                            keysToRemove.forEach(k => localStorage.removeItem(k));
                            localStorage.removeItem(SETTINGS_KEY);
                            setSettings({});
                          }
                        }}
                      >
                        Delete All Data
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Section>
    </PageLayout>
  );
}
