import { useState, useEffect } from 'react';
import { CircleDot, Lock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';

export default function NetPosition() {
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
          <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20">
            <CircleDot className="w-8 h-8 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              Net Position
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
            Find net position of bulls and bears in selected time. Utilize this tool to enhance the accuracy of your trades 
            and align your decisions with the market's dominant forces!
          </p>
        </div>

        {isPremium ? (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Bulls vs Bears</h3>
              <div className="flex items-end justify-center gap-8 h-40">
                <div className="w-20 bg-red-400 rounded-t" style={{ height: '60%' }}></div>
                <div className="w-20 bg-green-400 rounded-t" style={{ height: '80%' }}></div>
              </div>
            </div>
            {/* Donut Chart */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Distribution</h3>
              <div className="flex justify-center">
                <div className="w-32 h-32 rounded-full border-8 border-green-400" style={{ borderRightColor: '#f87171', borderBottomColor: '#f87171' }}></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 blur-sm pointer-events-none">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="h-40 bg-white/5 rounded-xl"></div>
                <div className="h-40 bg-white/5 rounded-xl"></div>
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
