import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

const InstallAppPrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return; // App is already installed
    }

    // Check if dismissed recently (don't show for 7 days)
    const dismissed = localStorage.getItem('installPromptDismissed');
    if (dismissed && Date.now() - parseInt(dismissed) < 7 * 24 * 60 * 60 * 1000) {
      return;
    }

    // Check for iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // Listen for beforeinstallprompt (Chrome, Edge, etc.)
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show prompt after 30 seconds of browsing
      setTimeout(() => setShowPrompt(true), 30000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // For iOS, show custom prompt after delay
    if (isIOSDevice) {
      setTimeout(() => setShowPrompt(true), 30000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('installPromptDismissed', Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:w-96 z-40 animate-in slide-in-from-bottom duration-300">
      <div className="bg-gradient-to-r from-violet-900/90 to-purple-900/90 backdrop-blur-lg border border-violet-500/30 rounded-2xl p-4 shadow-2xl">
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 text-white/60 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div className="bg-violet-500/20 p-3 rounded-xl">
            <Smartphone className="w-8 h-8 text-violet-400" />
          </div>
          
          <div className="flex-1">
            <h4 className="text-white font-semibold mb-1">Install Money Saarthi</h4>
            <p className="text-violet-200 text-sm mb-3">
              {isIOS 
                ? 'Tap Share → Add to Home Screen for the best experience!'
                : 'Get quick access from your home screen. Works offline!'}
            </p>
            
            {!isIOS && deferredPrompt && (
              <button
                onClick={handleInstall}
                className="bg-white text-violet-900 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:bg-violet-100 transition-colors"
              >
                <Download className="w-4 h-4" />
                Install App
              </button>
            )}
            
            {isIOS && (
              <div className="text-xs text-violet-300">
                <span className="inline-flex items-center gap-1">
                  Tap <span className="bg-violet-500/30 px-1.5 py-0.5 rounded">Share</span> then 
                  <span className="bg-violet-500/30 px-1.5 py-0.5 rounded">Add to Home Screen</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstallAppPrompt;
