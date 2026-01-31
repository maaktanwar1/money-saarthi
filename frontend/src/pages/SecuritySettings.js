import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ScrollArea } from '../components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger
} from '../components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '../components/ui/alert-dialog';
import {
  Shield, Smartphone, Key, Clock, History, FileText, Lock, Unlock, AlertTriangle,
  CheckCircle2, XCircle, Copy, Eye, EyeOff, RefreshCw, Trash2, Plus, LogOut,
  Monitor, Globe, MapPin, Calendar, ChevronRight, ShieldCheck, ShieldAlert,
  QrCode, Fingerprint, Bell, Mail, Settings, Download, ExternalLink
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// QR Code Component (using a simple SVG-based QR code generator concept)
const QRCodeDisplay = ({ uri }) => {
  // In production, use a proper QR library like qrcode.react
  // For now, we'll show the URI and instructions
  return (
    <div className="flex flex-col items-center p-6 rounded-xl" style={{ backgroundColor: '#2C2C2E' }}>
      <div 
        className="w-48 h-48 rounded-lg flex items-center justify-center mb-4"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <div className="text-center p-4">
          <QrCode className="h-16 w-16 mx-auto mb-2 text-gray-800" />
          <p className="text-xs text-gray-600">Scan with Authenticator App</p>
        </div>
      </div>
      <p className="text-xs text-center mt-2" style={{ color: '#8E8E93' }}>
        Can't scan? Enter code manually in your authenticator app
      </p>
    </div>
  );
};

// Security Score Component
const SecurityScore = ({ settings }) => {
  let score = 0;
  let maxScore = 100;
  
  if (settings?.two_factor_enabled) score += 40;
  if (settings?.login_notification_email) score += 15;
  if (settings?.suspicious_activity_alerts) score += 15;
  if (settings?.active_sessions <= 3) score += 15;
  if (settings?.backup_codes_remaining > 5) score += 15;
  
  const getScoreColor = () => {
    if (score >= 80) return '#30D158';
    if (score >= 50) return '#FFD60A';
    return '#FF453A';
  };
  
  const getScoreLabel = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 50) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div 
      className="p-6 rounded-2xl"
      style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6" style={{ color: getScoreColor() }} />
          <div>
            <h3 className="font-bold" style={{ color: '#FFFFFF' }}>Security Score</h3>
            <p className="text-sm" style={{ color: '#8E8E93' }}>{getScoreLabel()}</p>
          </div>
        </div>
        <div 
          className="text-3xl font-bold"
          style={{ color: getScoreColor() }}
        >
          {score}%
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="w-full h-2 rounded-full" style={{ backgroundColor: '#2C2C2E' }}>
        <div 
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${score}%`, backgroundColor: getScoreColor() }}
        />
      </div>
      
      {/* Recommendations */}
      {score < 100 && (
        <div className="mt-4 space-y-2">
          {!settings?.two_factor_enabled && (
            <div className="flex items-center gap-2 text-sm" style={{ color: '#FFD60A' }}>
              <AlertTriangle className="h-4 w-4" />
              <span>Enable 2FA for better security (+40%)</span>
            </div>
          )}
          {settings?.backup_codes_remaining <= 5 && settings?.two_factor_enabled && (
            <div className="flex items-center gap-2 text-sm" style={{ color: '#FFD60A' }}>
              <AlertTriangle className="h-4 w-4" />
              <span>Regenerate backup codes (+15%)</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function SecuritySettings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [devices, setDevices] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  
  // 2FA state
  const [twoFASetup, setTwoFASetup] = useState(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  
  // API Key state
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyPermissions, setNewKeyPermissions] = useState(['read']);
  const [newKeyExpiry, setNewKeyExpiry] = useState(90);
  const [createdApiKey, setCreatedApiKey] = useState(null);
  
  // Dialogs
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  
  const userId = localStorage.getItem('userId') || 'default';

  // Fetch all security data
  const fetchSecurityData = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, sessionsRes, historyRes, devicesRes, keysRes, logsRes] = await Promise.all([
        fetch(`${API_BASE}/api/security/settings/${userId}`),
        fetch(`${API_BASE}/api/security/sessions/${userId}`),
        fetch(`${API_BASE}/api/security/login-history/${userId}?limit=20`),
        fetch(`${API_BASE}/api/security/devices/${userId}`),
        fetch(`${API_BASE}/api/security/api-keys/${userId}`),
        fetch(`${API_BASE}/api/security/audit-logs/${userId}?limit=50`)
      ]);
      
      if (settingsRes.ok) setSettings(await settingsRes.json());
      if (sessionsRes.ok) {
        const data = await sessionsRes.json();
        setSessions(data.sessions || []);
      }
      if (historyRes.ok) {
        const data = await historyRes.json();
        setLoginHistory(data.history || []);
      }
      if (devicesRes.ok) {
        const data = await devicesRes.json();
        setDevices(data.devices || []);
      }
      if (keysRes.ok) {
        const data = await keysRes.json();
        setApiKeys(data.api_keys || []);
      }
      if (logsRes.ok) {
        const data = await logsRes.json();
        setAuditLogs(data.logs || []);
      }
    } catch (e) {
      console.error('Error fetching security data:', e);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchSecurityData();
  }, [fetchSecurityData]);

  // 2FA Setup
  const start2FASetup = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/security/2fa/setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId })
      });
      
      if (res.ok) {
        const data = await res.json();
        setTwoFASetup(data);
        setShow2FADialog(true);
      }
    } catch (e) {
      console.error('Error starting 2FA setup:', e);
    }
  };

  const verify2FASetup = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/security/2fa/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, code: verificationCode })
      });
      
      if (res.ok) {
        const data = await res.json();
        setBackupCodes(data.backup_codes || []);
        setShowBackupCodes(true);
        setShow2FADialog(false);
        setVerificationCode('');
        fetchSecurityData();
      } else {
        alert('Invalid verification code');
      }
    } catch (e) {
      console.error('Error verifying 2FA:', e);
    }
  };

  const disable2FA = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/security/2fa/disable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, password: '' })
      });
      
      if (res.ok) {
        fetchSecurityData();
      }
    } catch (e) {
      console.error('Error disabling 2FA:', e);
    }
  };

  // Session management
  const revokeSession = async (sessionId) => {
    try {
      const res = await fetch(`${API_BASE}/api/security/sessions/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId })
      });
      
      if (res.ok) {
        fetchSecurityData();
      }
    } catch (e) {
      console.error('Error revoking session:', e);
    }
  };

  const revokeAllSessions = async () => {
    try {
      await fetch(`${API_BASE}/api/security/sessions/revoke-all/${userId}?keep_current=true`, {
        method: 'POST'
      });
      fetchSecurityData();
    } catch (e) {
      console.error('Error revoking sessions:', e);
    }
  };

  // API Key management
  const createApiKey = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/security/api-keys/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newKeyName,
          permissions: newKeyPermissions,
          expires_days: newKeyExpiry
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setCreatedApiKey(data.api_key);
        setNewKeyName('');
        fetchSecurityData();
      }
    } catch (e) {
      console.error('Error creating API key:', e);
    }
  };

  const revokeApiKey = async (keyId) => {
    try {
      await fetch(`${API_BASE}/api/security/api-keys/${keyId}`, { method: 'DELETE' });
      fetchSecurityData();
    } catch (e) {
      console.error('Error revoking API key:', e);
    }
  };

  // Update settings
  const updateSetting = async (key, value) => {
    try {
      await fetch(`${API_BASE}/api/security/settings/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value })
      });
      setSettings(prev => ({ ...prev, [key]: value }));
    } catch (e) {
      console.error('Error updating setting:', e);
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-96">
          <RefreshCw className="h-8 w-8 animate-spin" style={{ color: '#5E5CE6' }} />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8" style={{ color: '#5E5CE6' }} />
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#FFFFFF' }}>Security Settings</h1>
              <p className="text-sm" style={{ color: '#8E8E93' }}>Manage your account security and privacy</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/settings')}>
            <Settings className="h-4 w-4 mr-2" /> General Settings
          </Button>
        </div>

        {/* Security Score */}
        <div className="mb-6">
          <SecurityScore settings={settings} />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="2fa" className="space-y-6">
          <TabsList className="grid grid-cols-6 gap-2" style={{ backgroundColor: '#1C1C1E' }}>
            <TabsTrigger value="2fa" className="data-[state=active]:bg-[#5E5CE6]">
              <Lock className="h-4 w-4 mr-2" /> 2FA
            </TabsTrigger>
            <TabsTrigger value="sessions" className="data-[state=active]:bg-[#5E5CE6]">
              <Monitor className="h-4 w-4 mr-2" /> Sessions
            </TabsTrigger>
            <TabsTrigger value="devices" className="data-[state=active]:bg-[#5E5CE6]">
              <Smartphone className="h-4 w-4 mr-2" /> Devices
            </TabsTrigger>
            <TabsTrigger value="api-keys" className="data-[state=active]:bg-[#5E5CE6]">
              <Key className="h-4 w-4 mr-2" /> API Keys
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-[#5E5CE6]">
              <History className="h-4 w-4 mr-2" /> History
            </TabsTrigger>
            <TabsTrigger value="audit" className="data-[state=active]:bg-[#5E5CE6]">
              <FileText className="h-4 w-4 mr-2" /> Audit Log
            </TabsTrigger>
          </TabsList>

          {/* 2FA Tab */}
          <TabsContent value="2fa">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 2FA Status Card */}
              <div 
                className="p-6 rounded-2xl"
                style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: settings?.two_factor_enabled ? 'rgba(48,209,88,0.15)' : 'rgba(255,69,58,0.15)' }}
                    >
                      {settings?.two_factor_enabled ? (
                        <ShieldCheck className="h-6 w-6 text-green-400" />
                      ) : (
                        <ShieldAlert className="h-6 w-6 text-red-400" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold" style={{ color: '#FFFFFF' }}>Two-Factor Authentication</h3>
                      <p className="text-sm" style={{ color: '#8E8E93' }}>
                        {settings?.two_factor_enabled ? 'Enabled' : 'Not enabled'}
                      </p>
                    </div>
                  </div>
                  
                  {settings?.two_factor_enabled ? (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="text-red-400">
                          <Unlock className="h-4 w-4 mr-2" /> Disable
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent style={{ backgroundColor: '#1C1C1E' }}>
                        <AlertDialogHeader>
                          <AlertDialogTitle style={{ color: '#FFFFFF' }}>Disable 2FA?</AlertDialogTitle>
                          <AlertDialogDescription style={{ color: '#8E8E93' }}>
                            This will make your account less secure. Are you sure?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={disable2FA} className="bg-red-500">
                            Disable 2FA
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <Button onClick={start2FASetup} className="bg-[#5E5CE6]">
                      <Lock className="h-4 w-4 mr-2" /> Enable 2FA
                    </Button>
                  )}
                </div>

                <p className="text-sm mb-4" style={{ color: '#8E8E93' }}>
                  Add an extra layer of security by requiring a verification code from your authenticator app when signing in.
                </p>

                {settings?.two_factor_enabled && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
                      <div className="flex items-center gap-2">
                        <Key className="h-4 w-4" style={{ color: '#FFD60A' }} />
                        <span className="text-sm" style={{ color: '#FFFFFF' }}>Backup codes remaining</span>
                      </div>
                      <Badge variant="outline">{settings?.backup_codes_remaining || 0}</Badge>
                    </div>
                    
                    <Button variant="outline" className="w-full" onClick={() => setShow2FADialog(true)}>
                      <RefreshCw className="h-4 w-4 mr-2" /> Regenerate Backup Codes
                    </Button>
                  </div>
                )}
              </div>

              {/* Security Preferences */}
              <div 
                className="p-6 rounded-2xl"
                style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <h3 className="font-bold mb-4" style={{ color: '#FFFFFF' }}>Security Preferences</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5" style={{ color: '#5E5CE6' }} />
                      <div>
                        <p className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Email on new login</p>
                        <p className="text-xs" style={{ color: '#8E8E93' }}>Get notified of new sign-ins</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings?.login_notification_email || false}
                      onCheckedChange={(v) => updateSetting('login_notification_email', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5" style={{ color: '#FFD60A' }} />
                      <div>
                        <p className="text-sm font-medium" style={{ color: '#FFFFFF' }}>Suspicious activity alerts</p>
                        <p className="text-xs" style={{ color: '#8E8E93' }}>Alert on unusual activity</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings?.suspicious_activity_alerts || false}
                      onCheckedChange={(v) => updateSetting('suspicious_activity_alerts', v)}
                    />
                  </div>

                  <div className="pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm" style={{ color: '#8E8E93' }}>Session timeout</span>
                      <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>
                        {settings?.session_timeout_minutes || 30} minutes
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Sessions Tab */}
          <TabsContent value="sessions">
            <div 
              className="p-6 rounded-2xl"
              style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold" style={{ color: '#FFFFFF' }}>Active Sessions ({sessions.length})</h3>
                <Button variant="outline" size="sm" onClick={revokeAllSessions}>
                  <LogOut className="h-4 w-4 mr-2" /> Sign out all other devices
                </Button>
              </div>

              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {sessions.map((session) => (
                    <div 
                      key={session.id}
                      className={`p-4 rounded-xl ${session.is_current ? 'border-2 border-[#5E5CE6]' : ''}`}
                      style={{ backgroundColor: '#2C2C2E' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: '#3C3C3E' }}
                          >
                            <Monitor className="h-5 w-5" style={{ color: '#5E5CE6' }} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium" style={{ color: '#FFFFFF' }}>
                                {session.browser} on {session.os}
                              </span>
                              {session.is_current && (
                                <Badge className="bg-[#5E5CE6]">Current</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs" style={{ color: '#8E8E93' }}>
                              <MapPin className="h-3 w-3" />
                              <span>{session.ip_address} • {session.location}</span>
                            </div>
                          </div>
                        </div>
                        
                        {!session.is_current && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-400"
                            onClick={() => revokeSession(session.id)}
                          >
                            <LogOut className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      
                      <div className="mt-2 flex items-center gap-4 text-xs" style={{ color: '#8E8E93' }}>
                        <span>Last active: {new Date(session.last_activity).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                  
                  {sessions.length === 0 && (
                    <div className="text-center py-8" style={{ color: '#8E8E93' }}>
                      No active sessions found
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Devices Tab */}
          <TabsContent value="devices">
            <div 
              className="p-6 rounded-2xl"
              style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <h3 className="font-bold mb-4" style={{ color: '#FFFFFF' }}>Known Devices ({devices.length})</h3>

              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {devices.map((device) => (
                    <div 
                      key={device.id}
                      className="p-4 rounded-xl"
                      style={{ backgroundColor: '#2C2C2E' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: '#3C3C3E' }}
                          >
                            {device.type === 'mobile' ? (
                              <Smartphone className="h-5 w-5" style={{ color: '#5E5CE6' }} />
                            ) : (
                              <Monitor className="h-5 w-5" style={{ color: '#5E5CE6' }} />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium" style={{ color: '#FFFFFF' }}>{device.name}</span>
                              {device.trusted && (
                                <Badge className="bg-green-500/20 text-green-400">Trusted</Badge>
                              )}
                            </div>
                            <div className="text-xs" style={{ color: '#8E8E93' }}>
                              {device.browser} • {device.os}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            {device.trusted ? 'Untrust' : 'Trust'}
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-400">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="mt-2 text-xs" style={{ color: '#8E8E93' }}>
                        First seen: {new Date(device.first_seen).toLocaleDateString()} •
                        Last seen: {new Date(device.last_seen).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                  
                  {devices.length === 0 && (
                    <div className="text-center py-8" style={{ color: '#8E8E93' }}>
                      No devices registered yet
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* API Keys Tab */}
          <TabsContent value="api-keys">
            <div 
              className="p-6 rounded-2xl"
              style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold" style={{ color: '#FFFFFF' }}>API Keys ({apiKeys.length})</h3>
                <Dialog open={showApiKeyDialog} onOpenChange={setShowApiKeyDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-[#5E5CE6]">
                      <Plus className="h-4 w-4 mr-2" /> Create API Key
                    </Button>
                  </DialogTrigger>
                  <DialogContent style={{ backgroundColor: '#1C1C1E' }}>
                    <DialogHeader>
                      <DialogTitle style={{ color: '#FFFFFF' }}>Create API Key</DialogTitle>
                      <DialogDescription style={{ color: '#8E8E93' }}>
                        Create a new API key for programmatic access
                      </DialogDescription>
                    </DialogHeader>
                    
                    {createdApiKey ? (
                      <div className="space-y-4">
                        <div 
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: '#2C2C2E' }}
                        >
                          <Label className="text-xs" style={{ color: '#8E8E93' }}>Your API Key</Label>
                          <div className="flex items-center gap-2 mt-2">
                            <code className="flex-1 p-2 rounded text-xs" style={{ backgroundColor: '#3C3C3E', color: '#30D158' }}>
                              {createdApiKey}
                            </code>
                            <Button variant="ghost" size="icon" onClick={() => copyToClipboard(createdApiKey)}>
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                          <p className="text-sm text-yellow-400">
                            ⚠️ Save this key now! It won't be shown again.
                          </p>
                        </div>
                        <Button className="w-full" onClick={() => { setShowApiKeyDialog(false); setCreatedApiKey(null); }}>
                          Done
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <Label style={{ color: '#FFFFFF' }}>Key Name</Label>
                          <Input
                            value={newKeyName}
                            onChange={(e) => setNewKeyName(e.target.value)}
                            placeholder="e.g., Trading Bot"
                            className="mt-2 bg-[#2C2C2E] border-white/10 text-white"
                          />
                        </div>
                        <div>
                          <Label style={{ color: '#FFFFFF' }}>Expires In (days)</Label>
                          <Input
                            type="number"
                            value={newKeyExpiry}
                            onChange={(e) => setNewKeyExpiry(parseInt(e.target.value))}
                            className="mt-2 bg-[#2C2C2E] border-white/10 text-white"
                          />
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setShowApiKeyDialog(false)}>Cancel</Button>
                          <Button onClick={createApiKey} className="bg-[#5E5CE6]">Create Key</Button>
                        </DialogFooter>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
              </div>

              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {apiKeys.map((key) => (
                    <div 
                      key={key.id}
                      className="p-4 rounded-xl"
                      style={{ backgroundColor: '#2C2C2E' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: '#3C3C3E' }}
                          >
                            <Key className="h-5 w-5" style={{ color: key.is_active ? '#30D158' : '#8E8E93' }} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium" style={{ color: '#FFFFFF' }}>{key.name}</span>
                              {!key.is_active && (
                                <Badge className="bg-red-500/20 text-red-400">Revoked</Badge>
                              )}
                            </div>
                            <code className="text-xs" style={{ color: '#8E8E93' }}>
                              {key.key_prefix}...
                            </code>
                          </div>
                        </div>
                        
                        {key.is_active && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-400"
                            onClick={() => revokeApiKey(key.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      
                      <div className="mt-2 flex items-center gap-4 text-xs" style={{ color: '#8E8E93' }}>
                        <span>Created: {new Date(key.created_at).toLocaleDateString()}</span>
                        {key.expires_at && (
                          <span>Expires: {new Date(key.expires_at).toLocaleDateString()}</span>
                        )}
                        <span>Used: {key.usage_count} times</span>
                      </div>
                    </div>
                  ))}
                  
                  {apiKeys.length === 0 && (
                    <div className="text-center py-8" style={{ color: '#8E8E93' }}>
                      No API keys created yet
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Login History Tab */}
          <TabsContent value="history">
            <div 
              className="p-6 rounded-2xl"
              style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <h3 className="font-bold mb-4" style={{ color: '#FFFFFF' }}>Login History</h3>

              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {loginHistory.map((entry, i) => (
                    <div 
                      key={i}
                      className="p-3 rounded-lg flex items-center justify-between"
                      style={{ backgroundColor: '#2C2C2E' }}
                    >
                      <div className="flex items-center gap-3">
                        {entry.status === 'success' ? (
                          <CheckCircle2 className="h-5 w-5 text-green-400" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-400" />
                        )}
                        <div>
                          <div className="text-sm" style={{ color: '#FFFFFF' }}>
                            {entry.browser} on {entry.os}
                          </div>
                          <div className="text-xs" style={{ color: '#8E8E93' }}>
                            {entry.ip_address} • {entry.location}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs" style={{ color: '#8E8E93' }}>
                          {new Date(entry.timestamp).toLocaleString()}
                        </div>
                        {entry.two_factor_used && (
                          <Badge variant="outline" className="text-xs">2FA</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {loginHistory.length === 0 && (
                    <div className="text-center py-8" style={{ color: '#8E8E93' }}>
                      No login history available
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Audit Log Tab */}
          <TabsContent value="audit">
            <div 
              className="p-6 rounded-2xl"
              style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold" style={{ color: '#FFFFFF' }}>Security Audit Log</h3>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" /> Export
                </Button>
              </div>

              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {auditLogs.map((log, i) => (
                    <div 
                      key={i}
                      className="p-3 rounded-lg"
                      style={{ backgroundColor: '#2C2C2E' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline"
                            className={
                              log.severity === 'warning' ? 'text-yellow-400' :
                              log.severity === 'error' ? 'text-red-400' : 'text-green-400'
                            }
                          >
                            {log.action.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                        <span className="text-xs" style={{ color: '#8E8E93' }}>
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {log.ip_address && (
                        <div className="text-xs mt-1" style={{ color: '#8E8E93' }}>
                          IP: {log.ip_address}
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {auditLogs.length === 0 && (
                    <div className="text-center py-8" style={{ color: '#8E8E93' }}>
                      No audit logs available
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>
        </Tabs>

        {/* Legal Links */}
        <div 
          className="mt-6 p-6 rounded-2xl"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <h3 className="font-bold mb-4" style={{ color: '#FFFFFF' }}>Legal & Compliance</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/legal/sebi-disclaimer')}
            >
              <FileText className="h-4 w-4 mr-2" /> SEBI Disclaimer
              <ChevronRight className="h-4 w-4 ml-auto" />
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/legal/privacy-policy')}
            >
              <Shield className="h-4 w-4 mr-2" /> Privacy Policy
              <ChevronRight className="h-4 w-4 ml-auto" />
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/legal/terms')}
            >
              <FileText className="h-4 w-4 mr-2" /> Terms of Service
              <ChevronRight className="h-4 w-4 ml-auto" />
            </Button>
          </div>
        </div>
      </div>

      {/* 2FA Setup Dialog */}
      <Dialog open={show2FADialog} onOpenChange={setShow2FADialog}>
        <DialogContent style={{ backgroundColor: '#1C1C1E', maxWidth: '500px' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#FFFFFF' }}>Set Up Two-Factor Authentication</DialogTitle>
            <DialogDescription style={{ color: '#8E8E93' }}>
              Scan the QR code with your authenticator app (Google Authenticator, Authy, etc.)
            </DialogDescription>
          </DialogHeader>
          
          {twoFASetup && (
            <div className="space-y-4">
              <QRCodeDisplay uri={twoFASetup.qr_uri} />
              
              <div className="p-3 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
                <Label className="text-xs" style={{ color: '#8E8E93' }}>Manual Entry Code</Label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 text-sm font-mono" style={{ color: '#FFFFFF' }}>
                    {twoFASetup.secret}
                  </code>
                  <Button variant="ghost" size="icon" onClick={() => copyToClipboard(twoFASetup.secret)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div>
                <Label style={{ color: '#FFFFFF' }}>Verification Code</Label>
                <Input
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="mt-2 bg-[#2C2C2E] border-white/10 text-white text-center text-2xl tracking-widest"
                />
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setShow2FADialog(false)}>Cancel</Button>
                <Button onClick={verify2FASetup} className="bg-[#5E5CE6]" disabled={verificationCode.length !== 6}>
                  Verify & Enable
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Backup Codes Dialog */}
      <Dialog open={showBackupCodes} onOpenChange={setShowBackupCodes}>
        <DialogContent style={{ backgroundColor: '#1C1C1E' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#FFFFFF' }}>Save Your Backup Codes</DialogTitle>
            <DialogDescription style={{ color: '#8E8E93' }}>
              Save these codes in a secure place. Each can be used once if you lose access to your authenticator.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-2 p-4 rounded-lg" style={{ backgroundColor: '#2C2C2E' }}>
            {backupCodes.map((code, i) => (
              <code key={i} className="p-2 text-center font-mono" style={{ color: '#FFFFFF' }}>
                {code}
              </code>
            ))}
          </div>
          
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
            <p className="text-sm text-yellow-400">
              ⚠️ These codes won't be shown again. Save them now!
            </p>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => copyToClipboard(backupCodes.join('\n'))}
            >
              <Copy className="h-4 w-4 mr-2" /> Copy All
            </Button>
            <Button onClick={() => setShowBackupCodes(false)} className="bg-[#5E5CE6]">
              I've Saved These Codes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
