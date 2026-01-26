import { useState, useEffect } from 'react';
import { Calendar, Lock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/PageLayout';

export default function WeeklyWatch() {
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
          <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-violet-500/20">
            <Calendar className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              Weekly Watch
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
            "Weekly Watch" offers you a panoramic overview of the weekly changes in all major indices, keeping you in perfect 
            sync with the market's pulse. It ensures you never miss out on the best sectors for swing trading & investing.
          </p>
        </div>

        {isPremium ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            {/* Treemap placeholder */}
            <div className="grid grid-cols-4 gap-1 h-64">
              {['NIFTY', 'BANKNIFTY', 'IT', 'PHARMA', 'AUTO', 'METAL', 'REALTY', 'ENERGY'].map((sector, i) => (
                <div key={sector} className={`rounded flex items-center justify-center text-white text-sm font-medium ${i % 3 === 0 ? 'bg-green-600' : 'bg-red-600/70'}`}>
                  {sector}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 blur-sm pointer-events-none">
              <div className="grid grid-cols-4 gap-1 h-64">
                {[1,2,3,4,5,6,7,8].map(i => (
                  <div key={i} className={`rounded ${i % 3 === 0 ? 'bg-green-600' : 'bg-red-600/70'}`}></div>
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
