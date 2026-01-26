import { useState, useEffect } from 'react';
import { ArrowDownUp, Lock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';

export default function DayHLReversal() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const isPremium = user?.is_paid || user?.is_admin || user?.has_free_access;

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-rose-500/20 to-pink-500/20">
            <ArrowDownUp className="w-8 h-8 text-rose-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              Day H/L Reversal
              <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded">LIVE</span>
            </h1>
            <p className="text-gray-400 text-sm">
              <Link to="#" className="text-blue-400 hover:underline flex items-center gap-1">
                <Play className="w-3 h-3" /> How to use
              </Link>
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-white/10 bg-white/5">
          <p className="text-gray-300">
            Catch the Turnaround Before it Unfolds! These stocks are trading near their day's high or low but are 
            showing signs of a reversal & offering potentially higher rewards due to strong shift in momentum.
          </p>
        </div>

        {isPremium ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <p className="text-gray-400 text-center">Day H/L Reversal data loading...</p>
          </div>
        ) : (
          <div className="relative rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 blur-sm pointer-events-none">
              <div className="space-y-3">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-600 rounded"></div>
                      <div className="h-4 w-24 bg-gray-600 rounded"></div>
                    </div>
                    <div className="flex gap-4">
                      <div className="h-4 w-16 bg-green-600/50 rounded"></div>
                      <div className="h-4 w-16 bg-red-600/50 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Link to="/pricing" className="flex items-center gap-2 px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition-all">
                <Lock className="w-5 h-5" />
                Unlock Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
