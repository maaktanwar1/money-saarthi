import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

export default function UpstoxCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('processing');
  const [message, setMessage] = useState('Connecting to Upstox...');
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const errorParam = searchParams.get('error');

      if (errorParam) {
        setStatus('error');
        setError(searchParams.get('error_description') || 'Authorization failed');
        return;
      }

      if (!code || !state) {
        setStatus('error');
        setError('Invalid callback parameters');
        return;
      }

      try {
        setMessage('Exchanging authorization code...');
        
        const response = await fetch(
          `${API_URL}/api/upstox/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
          { credentials: 'include' }
        );

        const data = await response.json();

        if (response.ok && data.status === 'success') {
          setStatus('success');
          setMessage(data.message || 'Upstox connected successfully!');
          
          // Redirect to admin settings after 2 seconds
          setTimeout(() => {
            navigate('/admin?tab=settings&section=data');
          }, 2000);
        } else {
          setStatus('error');
          setError(data.detail || data.message || 'Failed to connect');
        }
      } catch (err) {
        console.error('Callback error:', err);
        setStatus('error');
        setError(err.message || 'Connection failed');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="max-w-md w-full bg-white/10 backdrop-blur-lg border-white/20">
        <CardContent className="pt-8 pb-8">
          <div className="text-center">
            {status === 'processing' && (
              <>
                <Loader2 className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Connecting to Upstox</h2>
                <p className="text-gray-300">{message}</p>
              </>
            )}

            {status === 'success' && (
              <>
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Connected!</h2>
                <p className="text-gray-300">{message}</p>
                <p className="text-sm text-gray-400 mt-4">Redirecting to settings...</p>
              </>
            )}

            {status === 'error' && (
              <>
                <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Connection Failed</h2>
                <p className="text-red-300 mb-4">{error}</p>
                <button
                  onClick={() => navigate('/admin')}
                  className="px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-all"
                >
                  Back to Admin
                </button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
