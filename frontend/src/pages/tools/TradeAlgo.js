import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  Loader2, RefreshCcw, TrendingUp, TrendingDown, 
  Activity, Target, 
  CheckCircle, XCircle, AlertCircle,
  BarChart3, Link2, Eye, EyeOff,
  ExternalLink, Key, HelpCircle, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// API Functions
const fetchBrokerData = async (broker) => {
  const [tradesRes, positionsRes, fundsRes, ordersRes] = await Promise.all([
    fetch(`${API_BASE_URL}/api/trade-algo/trades?broker=${broker}`),
    fetch(`${API_BASE_URL}/api/trade-algo/positions?broker=${broker}`),
    fetch(`${API_BASE_URL}/api/trade-algo/funds?broker=${broker}`),
    fetch(`${API_BASE_URL}/api/trade-algo/orders?broker=${broker}`)
  ]);
  
  const [trades, positions, funds, orders] = await Promise.all([
    tradesRes.json(),
    positionsRes.json(),
    fundsRes.json(),
    ordersRes.json()
  ]);
  
  return { trades, positions, funds, orders };
};

const fetchDashboard = async () => {
  const response = await fetch(`${API_BASE_URL}/api/trade-algo/dashboard`);
  if (!response.ok) throw new Error('Failed to fetch dashboard');
  return response.json();
};

const configureBroker = async (credentials) => {
  const response = await fetch(`${API_BASE_URL}/api/trade-algo/configure-broker`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  if (!response.ok) throw new Error('Failed to configure broker');
  return response.json();
};

// Upstox OAuth Functions
const getUpstoxOAuthUrl = async (apiKey) => {
  const response = await fetch(
    `${API_BASE_URL}/api/trade-algo/upstox/oauth-url?api_key=${apiKey}&redirect_uri=${encodeURIComponent('https://moneysaarthi.in/trade-algo/callback')}`
  );
  return response.json();
};

const exchangeUpstoxToken = async (apiKey, apiSecret, code) => {
  const response = await fetch(`${API_BASE_URL}/api/trade-algo/upstox/exchange-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      api_secret: apiSecret,
      code: code,
      redirect_uri: 'https://moneysaarthi.in/trade-algo/callback'
    })
  });
  return response.json();
};

// Broker Configuration Data
const BROKER_CONFIG = {
  dhan: {
    name: 'Dhan',
    logo: '🟢',
    color: 'green',
    fields: [
      { key: 'client_id', label: 'Client ID', placeholder: 'Your Dhan Client ID (e.g., 1100976957)' },
      { key: 'access_token', label: 'Access Token', placeholder: 'Your Dhan API Access Token', isSecret: true }
    ],
    instructions: {
      title: 'How to Get Dhan API Credentials',
      steps: [
        'Login to your Dhan account at https://dhan.co',
        'Go to Profile → API Access (or visit https://dhan.co/api-access)',
        'Click on "Generate API Key" button',
        'Copy your Client ID and Access Token',
        'Access Token is valid for 1 day, regenerate daily for trading'
      ],
      links: [
        { label: 'Dhan API Portal', url: 'https://dhan.co/api-access' },
        { label: 'Dhan API Documentation', url: 'https://api.dhan.co' }
      ],
      notes: [
        'Access Token expires daily at 6:30 AM IST',
        'Client ID remains same, only regenerate Access Token',
        'Enable "Market Data" permission for live prices',
        'Enable "Order Placement" for auto-trading (optional)'
      ]
    }
  },
  upstox: {
    name: 'Upstox',
    logo: '🟣',
    color: 'violet',
    hasOAuth: true,
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your Upstox API Key' },
      { key: 'api_secret', label: 'API Secret', placeholder: 'Your Upstox API Secret', isSecret: true },
      { key: 'auth_code', label: 'Authorization Code (from OAuth)', placeholder: 'Paste code from redirect URL', isSecret: false },
      { key: 'access_token', label: 'Access Token (auto-generated)', placeholder: 'Generated from OAuth flow', isSecret: true }
    ],
    instructions: {
      title: 'How to Get Upstox API Credentials',
      steps: [
        'Login to Upstox Developer Console at https://developer.upstox.com',
        'Create a new App (My Apps → Create App)',
        'Set Redirect URL as: https://moneysaarthi.in/trade-algo/callback',
        'Copy API Key and API Secret from app details',
        'Generate Access Token using OAuth flow or API'
      ],
      links: [
        { label: 'Upstox Developer Portal', url: 'https://developer.upstox.com' },
        { label: 'Upstox API Documentation', url: 'https://upstox.com/developer/api-documentation' }
      ],
      notes: [
        '⚠️ Access Token expires DAILY - regenerate each morning',
        'API Key and Secret are permanent - never change',
        'Use the OAuth flow below to generate fresh token',
        'Redirect URL MUST be: https://moneysaarthi.in/trade-algo/callback'
      ],
      oauthSteps: [
        '1. Enter your API Key and API Secret above',
        '2. Click "Start OAuth Login" button',
        '3. Login to Upstox in the popup',
        '4. Copy the authorization code from redirect page',
        '5. Paste code and click "Exchange for Token"'
      ]
    }
  },
  zerodha: {
    name: 'Zerodha',
    logo: '🔵',
    color: 'blue',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your Zerodha Kite API Key' },
      { key: 'api_secret', label: 'API Secret', placeholder: 'Your Zerodha API Secret', isSecret: true },
      { key: 'access_token', label: 'Access Token', placeholder: 'Your Zerodha Access Token', isSecret: true }
    ],
    instructions: {
      title: 'How to Get Zerodha Kite API Credentials',
      steps: [
        'Go to Zerodha Kite Connect at https://kite.trade',
        'Create a new App (costs ₹2000/month)',
        'Get API Key and API Secret from app dashboard',
        'Generate access token daily using OAuth or KiteConnect SDK'
      ],
      links: [
        { label: 'Kite Connect Portal', url: 'https://kite.trade' },
        { label: 'Kite API Documentation', url: 'https://kite.trade/docs/connect/v3/' }
      ],
      notes: [
        'Kite Connect API has monthly subscription fee',
        'Access token valid until next trading day 6 AM',
        'Use kiteconnect Python library for easier integration'
      ]
    },
    comingSoon: true
  },
  angelone: {
    name: 'Angel One',
    logo: '🟠',
    color: 'orange',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your Angel One API Key' },
      { key: 'client_id', label: 'Client ID', placeholder: 'Your Angel One Client ID' },
      { key: 'password', label: 'Password', placeholder: 'Your Trading Password', isSecret: true },
      { key: 'totp_secret', label: 'TOTP Secret', placeholder: 'Your TOTP Secret for 2FA', isSecret: true }
    ],
    instructions: {
      title: 'How to Get Angel One API Credentials',
      steps: [
        'Go to Angel One SmartAPI at https://smartapi.angelone.in',
        'Register and create a new app',
        'Get your API Key from the dashboard',
        'Use your trading Client ID and Password',
        'For TOTP, setup Google Authenticator and get the secret key'
      ],
      links: [
        { label: 'Angel One SmartAPI', url: 'https://smartapi.angelone.in' },
        { label: 'SmartAPI Documentation', url: 'https://smartapi.angelone.in/docs' }
      ],
      notes: [
        'SmartAPI is free to use',
        'TOTP is required for automated login',
        'Session valid until 6 AM next day'
      ]
    },
    comingSoon: true
  }
};

function TradeAlgo() {
  const [activeBroker, setActiveBroker] = useState('dhan');
  const [showCredentials, setShowCredentials] = useState({});
  const [credentials, setCredentials] = useState({});
  const [showInstructions, setShowInstructions] = useState(false);
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [configMessage, setConfigMessage] = useState(null);
  const [isExchangingToken, setIsExchangingToken] = useState(false);
  const queryClient = useQueryClient();

  // Upstox OAuth flow handler
  const handleStartUpstoxOAuth = async () => {
    if (!credentials.api_key) {
      setConfigMessage({ type: 'error', text: 'Enter API Key first to start OAuth' });
      return;
    }
    
    try {
      const result = await getUpstoxOAuthUrl(credentials.api_key);
      if (result.oauth_url) {
        window.open(result.oauth_url, '_blank', 'width=600,height=700');
        setConfigMessage({ 
          type: 'info', 
          text: 'OAuth window opened! Login to Upstox, authorize, then paste the code from redirect URL here.' 
        });
      }
    } catch (error) {
      setConfigMessage({ type: 'error', text: 'Failed to generate OAuth URL: ' + error.message });
    }
  };

  const handleExchangeUpstoxToken = async () => {
    if (!credentials.api_key || !credentials.api_secret || !credentials.auth_code) {
      setConfigMessage({ type: 'error', text: 'API Key, Secret, and Auth Code are required' });
      return;
    }

    setIsExchangingToken(true);
    setConfigMessage(null);

    try {
      const result = await exchangeUpstoxToken(
        credentials.api_key, 
        credentials.api_secret, 
        credentials.auth_code
      );
      
      if (result.status === 'success' && result.access_token) {
        setCredentials(prev => ({ ...prev, access_token: result.access_token, auth_code: '' }));
        setConfigMessage({ type: 'success', text: '✅ Access Token generated and saved! Upstox is now connected.' });
        queryClient.invalidateQueries(['trade-algo']);
      } else {
        setConfigMessage({ type: 'error', text: 'Failed: ' + (result.message || JSON.stringify(result.error)) });
      }
    } catch (error) {
      setConfigMessage({ type: 'error', text: 'Error: ' + error.message });
    } finally {
      setIsExchangingToken(false);
    }
  };

  // Fetch broker-specific data
  const brokerDataQuery = useQuery({
    queryKey: ['trade-algo', 'broker-data', activeBroker],
    queryFn: () => fetchBrokerData(activeBroker),
    refetchInterval: 60000,
    enabled: !BROKER_CONFIG[activeBroker]?.comingSoon
  });

  // Fetch dashboard for broker status
  const dashboardQuery = useQuery({
    queryKey: ['trade-algo', 'dashboard'],
    queryFn: fetchDashboard,
    refetchInterval: 60000
  });

  const brokerStatus = dashboardQuery.data?.dashboard?.brokers || {};
  const brokerData = brokerDataQuery.data || {};
  const currentBrokerConfig = BROKER_CONFIG[activeBroker];

  // Handle broker configuration
  const handleConfigureBroker = async () => {
    setIsConfiguring(true);
    setConfigMessage(null);
    
    try {
      const payload = {
        broker: activeBroker,
        ...credentials
      };
      
      const result = await configureBroker(payload);
      
      if (result.status === 'success') {
        setConfigMessage({ type: 'success', text: `${currentBrokerConfig.name} connected successfully!` });
        queryClient.invalidateQueries(['trade-algo']);
        setCredentials({});
      } else {
        setConfigMessage({ type: 'error', text: result.message || 'Failed to connect' });
      }
    } catch (error) {
      setConfigMessage({ type: 'error', text: error.message });
    } finally {
      setIsConfiguring(false);
    }
  };

  // Toggle credential visibility
  const toggleShowCredential = (key) => {
    setShowCredentials(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Trade Row Component
  const TradeRow = ({ trade }) => (
    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-white/5 hover:bg-slate-800/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          trade.trade_type === 'BUY' ? 'bg-green-500/20' : 'bg-red-500/20'
        }`}>
          {trade.trade_type === 'BUY' ? (
            <TrendingUp className="w-5 h-5 text-green-400" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-400" />
          )}
        </div>
        <div>
          <p className="font-semibold text-white">{trade.symbol}</p>
          <p className="text-xs text-muted-foreground">
            {trade.quantity} @ ₹{trade.price?.toFixed(2)} • {trade.segment}
          </p>
        </div>
      </div>
      <div className="text-right">
        <Badge variant={trade.trade_type === 'BUY' ? 'success' : 'destructive'} className="text-xs">
          {trade.trade_type}
        </Badge>
        <p className="text-xs text-muted-foreground mt-1">
          {trade.trade_time ? new Date(trade.trade_time).toLocaleTimeString() : '-'}
        </p>
      </div>
    </div>
  );

  // Position Row Component
  const PositionRow = ({ position }) => (
    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-white/5">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          position.pnl >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'
        }`}>
          {position.pnl >= 0 ? (
            <TrendingUp className="w-5 h-5 text-green-400" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-400" />
          )}
        </div>
        <div>
          <p className="font-semibold text-white">{position.symbol}</p>
          <p className="text-xs text-muted-foreground">
            Qty: {position.quantity} @ Avg ₹{position.avg_price?.toFixed(2)}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-bold ${position.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {position.pnl >= 0 ? '+' : ''}₹{position.pnl?.toFixed(2)}
        </p>
        <p className={`text-xs ${position.pnl_percent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {position.pnl_percent >= 0 ? '+' : ''}{position.pnl_percent?.toFixed(2)}%
        </p>
      </div>
    </div>
  );

  // Broker Tab Content
  const BrokerTabContent = () => {
    const isConnected = brokerStatus[activeBroker]?.configured;
    const isComingSoon = currentBrokerConfig?.comingSoon;

    if (isComingSoon) {
      return (
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-yellow-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{currentBrokerConfig.name} - Coming Soon!</h3>
            <p className="text-muted-foreground">
              We're working on integrating {currentBrokerConfig.name}. Stay tuned!
            </p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        {/* Connection Status & Config */}
        <Card className="border-violet-500/30">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{currentBrokerConfig.logo}</span>
                <div>
                  <CardTitle className="text-lg">{currentBrokerConfig.name}</CardTitle>
                  <CardDescription>
                    {isConnected ? 
                      `Connected • Client ID: ${brokerStatus[activeBroker]?.client_id || '****'}` : 
                      'Not Connected - Configure below'}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={isConnected ? 'success' : 'destructive'} className="text-sm px-3 py-1">
                {isConnected ? (
                  <><CheckCircle className="w-4 h-4 mr-1 inline" /> Connected</>
                ) : (
                  <><XCircle className="w-4 h-4 mr-1 inline" /> Disconnected</>
                )}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* API Configuration Form */}
            <div className="p-4 rounded-xl bg-slate-800/50 border border-white/10">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-violet-400" />
                  API Credentials
                </h4>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowInstructions(!showInstructions)}
                  className="text-violet-400 hover:text-violet-300"
                >
                  <HelpCircle className="w-4 h-4 mr-1" />
                  How to get API?
                </Button>
              </div>

              {/* Instructions Panel */}
              <AnimatePresence>
                {showInstructions && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4 p-4 rounded-lg bg-slate-900/50 border border-violet-500/20 overflow-hidden"
                  >
                    <h5 className="font-semibold text-violet-400 mb-3 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      {currentBrokerConfig.instructions.title}
                    </h5>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Steps:</p>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-white/80">
                          {currentBrokerConfig.instructions.steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Important Links:</p>
                        <div className="flex flex-wrap gap-2">
                          {currentBrokerConfig.instructions.links.map((link, i) => (
                            <a
                              key={i}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-violet-500/20 text-violet-400 text-xs hover:bg-violet-500/30 transition-colors"
                            >
                              {link.label}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Notes:</p>
                        <ul className="list-disc list-inside space-y-1 text-xs text-yellow-400/80">
                          {currentBrokerConfig.instructions.notes.map((note, i) => (
                            <li key={i}>{note}</li>
                          ))}
                        </ul>
                      </div>

                      {currentBrokerConfig.instructions.oauthSteps && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-2">OAuth Steps (for Access Token):</p>
                          <ol className="list-decimal list-inside space-y-1 text-xs text-white/70">
                            {currentBrokerConfig.instructions.oauthSteps.map((step, i) => (
                              <li key={i} className="break-all">{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Credential Input Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentBrokerConfig.fields.map((field) => (
                  <div key={field.key} className={field.key === 'access_token' ? 'md:col-span-2' : ''}>
                    <label className="text-sm text-muted-foreground">{field.label}</label>
                    <div className="relative mt-1">
                      <Input 
                        type={field.isSecret && !showCredentials[field.key] ? 'password' : 'text'}
                        placeholder={field.placeholder}
                        value={credentials[field.key] || ''}
                        onChange={(e) => setCredentials({...credentials, [field.key]: e.target.value})}
                        className="pr-10"
                      />
                      {field.isSecret && (
                        <button
                          type="button"
                          onClick={() => toggleShowCredential(field.key)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
                        >
                          {showCredentials[field.key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Upstox OAuth Buttons */}
              {currentBrokerConfig.hasOAuth && activeBroker === 'upstox' && (
                <div className="mt-4 p-4 rounded-lg bg-violet-500/10 border border-violet-500/30">
                  <h5 className="text-sm font-semibold text-violet-400 mb-3">🔐 Upstox OAuth Flow (Daily Token Generation)</h5>
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      onClick={handleStartUpstoxOAuth}
                      disabled={!credentials.api_key}
                      className="bg-violet-600 hover:bg-violet-700"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      1. Start OAuth Login
                    </Button>
                    <Button 
                      onClick={handleExchangeUpstoxToken}
                      disabled={!credentials.api_key || !credentials.api_secret || !credentials.auth_code || isExchangingToken}
                      variant="outline"
                      className="border-violet-500/50"
                    >
                      {isExchangingToken ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Key className="w-4 h-4 mr-2" />
                      )}
                      2. Exchange for Token
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    First enter API Key & Secret, click OAuth Login, login to Upstox, copy code from redirect, paste above, click Exchange.
                  </p>
                </div>
              )}

              {/* Config Message */}
              {configMessage && (
                <div className={`mt-3 p-3 rounded-lg ${
                  configMessage.type === 'success' ? 'bg-green-500/20 text-green-400' : 
                  configMessage.type === 'info' ? 'bg-blue-500/20 text-blue-400' : 
                  'bg-red-500/20 text-red-400'
                }`}>
                  {configMessage.text}
                </div>
              )}

              {/* Connect Button */}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button 
                  onClick={handleConfigureBroker}
                  disabled={isConfiguring || !Object.values(credentials).some(v => v)}
                  className="bg-violet-600 hover:bg-violet-700"
                >
                  {isConfiguring ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Link2 className="w-4 h-4 mr-2" />
                  )}
                  {isConnected ? 'Update Connection' : 'Connect Broker'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => brokerDataQuery.refetch()}
                  disabled={!isConnected || brokerDataQuery.isFetching}
                >
                  {brokerDataQuery.isFetching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCcw className="w-4 h-4" />
                  )}
                  <span className="ml-2">Refresh Data</span>
                </Button>
              </div>
            </div>

            {/* Broker Data Display - Only show if connected */}
            {isConnected && (
              <div className="space-y-4">
                {/* Funds Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Card className="bg-slate-800/30">
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground">Available Balance</p>
                      <p className="text-xl font-bold text-white">
                        ₹{brokerData.funds?.brokers?.[activeBroker]?.available_balance?.toFixed(2) || '0.00'}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-800/30">
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground">Utilized Amount</p>
                      <p className="text-xl font-bold text-orange-400">
                        ₹{brokerData.funds?.brokers?.[activeBroker]?.utilized_amount?.toFixed(2) || '0.00'}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-800/30">
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground">Today's Trades</p>
                      <p className="text-xl font-bold text-violet-400">
                        {brokerData.trades?.total_count || 0}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-800/30">
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground">Open Positions</p>
                      <p className="text-xl font-bold text-blue-400">
                        {brokerData.positions?.total_count || 0}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Trades List */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Activity className="w-5 h-5 text-violet-400" />
                      Today's Trades
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {brokerDataQuery.isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
                      </div>
                    ) : brokerData.trades?.trades?.length > 0 ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {brokerData.trades.trades.map((trade, i) => (
                          <TradeRow key={trade.trade_id || i} trade={trade} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No trades executed today</p>
                        <p className="text-xs mt-1">Place a trade in your {currentBrokerConfig.name} app to see it here</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Positions List */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Target className="w-5 h-5 text-green-400" />
                      Open Positions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {brokerDataQuery.isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
                      </div>
                    ) : brokerData.positions?.positions?.length > 0 ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {brokerData.positions.positions.map((position, i) => (
                          <PositionRow key={i} position={position} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Target className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No open positions</p>
                        <p className="text-xs mt-1">Your open positions will appear here</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Orders List */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-blue-400" />
                      Today's Orders
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {brokerDataQuery.isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
                      </div>
                    ) : brokerData.orders?.orders?.length > 0 ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {brokerData.orders.orders.map((order, i) => (
                          <div key={order.orderId || i} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-white/5">
                            <div>
                              <p className="font-semibold text-white">{order.tradingSymbol || order.symbol}</p>
                              <p className="text-xs text-muted-foreground">
                                {order.transactionType || order.transaction_type} • {order.quantity || order.qty} @ ₹{order.price || order.limitPrice || 'Market'}
                              </p>
                            </div>
                            <Badge variant={
                              order.orderStatus === 'TRADED' || order.status === 'complete' ? 'success' :
                              order.orderStatus === 'PENDING' || order.status === 'pending' ? 'warning' : 'secondary'
                            }>
                              {order.orderStatus || order.status || 'Unknown'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No orders today</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <PageLayout 
      title="Trade Algo" 
      subtitle="Connect brokers & auto-fetch your trades"
      showBackButton={true}
    >
      <div className="space-y-6">
        {/* Broker Tabs */}
        <Tabs value={activeBroker} onValueChange={setActiveBroker} className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-auto p-1">
            {Object.entries(BROKER_CONFIG).map(([key, config]) => (
              <TabsTrigger 
                key={key} 
                value={key}
                className="flex items-center gap-2 py-3 data-[state=active]:bg-violet-600"
              >
                <span className="text-lg">{config.logo}</span>
                <span className="hidden sm:inline">{config.name}</span>
                {brokerStatus[key]?.configured && (
                  <CheckCircle className="w-3 h-3 text-green-400" />
                )}
                {config.comingSoon && (
                  <Badge variant="secondary" className="text-[10px] px-1 py-0">Soon</Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.keys(BROKER_CONFIG).map((key) => (
            <TabsContent key={key} value={key} className="mt-4">
              <BrokerTabContent />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </PageLayout>
  );
}

export default TradeAlgo;
