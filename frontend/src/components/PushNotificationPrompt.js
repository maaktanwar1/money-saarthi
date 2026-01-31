import React, { useState, useEffect } from 'react';
import { Bell, X, Check } from 'lucide-react';
import { requestPermission, shouldAskPermission, getPermissionStatus } from '../services/PushNotificationService';

const PushNotificationPrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    // Check after 60 seconds if we should show the prompt
    const timeout = setTimeout(() => {
      if (shouldAskPermission()) {
        setShowPrompt(true);
      }
    }, 60000);

    return () => clearTimeout(timeout);
  }, []);

  const handleEnable = async () => {
    setStatus('loading');
    const result = await requestPermission();
    if (result.success) {
      setStatus('granted');
      setTimeout(() => setShowPrompt(false), 2000);
    } else {
      setStatus('denied');
      setTimeout(() => setShowPrompt(false), 2000);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('push_permission_asked', 'true');
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-300 max-w-sm">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-4 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="bg-violet-500/20 p-3 rounded-xl flex-shrink-0">
            <Bell className="w-6 h-6 text-violet-400" />
          </div>
          
          <div className="flex-1">
            <h4 className="text-white font-semibold mb-1">Enable Market Alerts?</h4>
            <p className="text-zinc-400 text-sm mb-4">
              Get notified about NIFTY breakouts, breakout stocks, and market timing alerts.
            </p>
            
            {status === 'pending' && (
              <div className="flex gap-2">
                <button
                  onClick={handleEnable}
                  className="bg-violet-500 hover:bg-violet-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  Enable
                </button>
                <button
                  onClick={handleDismiss}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Not Now
                </button>
              </div>
            )}
            
            {status === 'loading' && (
              <div className="flex items-center gap-2 text-zinc-400">
                <div className="w-5 h-5 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                <span>Requesting permission...</span>
              </div>
            )}
            
            {status === 'granted' && (
              <div className="flex items-center gap-2 text-emerald-400">
                <Check className="w-5 h-5" />
                <span>Notifications enabled!</span>
              </div>
            )}
            
            {status === 'denied' && (
              <p className="text-amber-400 text-sm">
                Permission denied. You can enable later in browser settings.
              </p>
            )}
          </div>
          
          <button
            onClick={handleDismiss}
            className="text-zinc-500 hover:text-white transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PushNotificationPrompt;
