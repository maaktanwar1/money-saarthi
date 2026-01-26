import { useState, useEffect } from 'react';
import { PieChart, Lock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';

export default function SectorScope() {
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
          <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
            <PieChart className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              Sector Scope
              <span className="ml-2 px-2 py-0.5 text-xs bg-blue-500 text-white rounded">ACTIVE</span>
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
            "Sector Scope" is your one-stop solution for finding market's momentum and, within them, 
            which specific stocks are where big players are building positions.
          </p>
        </div>

        {isPremium ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-end justify-between h-64 gap-2">
              {['IT', 'BANK', 'AUTO', 'PHARMA', 'METAL', 'ENERGY', 'FMCG', 'REALTY', 'INFRA', 'MEDIA'].map((sector, i) => (
                <div key={sector} className="flex flex-col items-center gap-1 flex-1">
                  <div className={`w-full rounded-t ${i % 3 === 0 ? 'bg-green-500' : 'bg-red-500'}`} style={{ height: `${Math.random() * 150 + 50}px` }}></div>
                  <span className="text-xs text-gray-400">{sector}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 blur-sm pointer-events-none">
              <div className="flex items-end justify-between h-64 gap-2">
                {[1,2,3,4,5,6,7,8,9,10].map(i => (
                  <div key={i} className={`flex-1 rounded-t ${i % 3 === 0 ? 'bg-green-500' : 'bg-red-500'}`} style={{ height: `${Math.random() * 150 + 50}px` }}></div>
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
