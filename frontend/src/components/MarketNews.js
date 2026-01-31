import { useState, useEffect } from 'react';
import { Newspaper, Clock, ExternalLink, TrendingUp, Building, Globe, Car, Briefcase } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

const categoryIcons = {
  'Market Update': TrendingUp,
  'Monetary Policy': Building,
  'Sector News': Briefcase,
  'Banking': Building,
  'Global Markets': Globe,
  'Auto Sector': Car,
};

export default function MarketNews({ darkMode }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch(`${API}/news`);
        if (response.ok) {
          const data = await response.json();
          setNews(data);
        }
      } catch (error) {
        console.error('Error fetching news:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
    const interval = setInterval(fetchNews, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  if (loading) {
    return (
      <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
        <div className="animate-pulse">
          <div className={`h-8 ${darkMode ? 'bg-white/10' : 'bg-gray-200'} rounded w-1/3 mb-4`}></div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`h-24 ${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-xl`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className={`text-2xl font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          <Newspaper className="w-7 h-7 text-blue-500" />
          Market News
        </h3>
        <span className={`px-3 py-1 rounded-full text-xs ${darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
          Live Updates
        </span>
      </div>

      <div className="space-y-4 max-h-[500px] overflow-y-auto">
        {news.map((item) => {
          const IconComponent = categoryIcons[item.category] || Newspaper;
          
          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-all cursor-pointer group`}
              data-testid={`news-${item.id}`}
            >
              <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center ${darkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                  <IconComponent className="w-6 h-6 text-blue-500" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'} group-hover:text-blue-500 transition-colors line-clamp-2`}>
                      {item.title}
                    </h4>
                    <ExternalLink className={`w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                  </div>
                  
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} line-clamp-2 mb-2`}>
                    {item.summary}
                  </p>
                  
                  <div className="flex items-center gap-3 text-xs">
                    <span className={`px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      {item.category}
                    </span>
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>
                      {item.source}
                    </span>
                    <span className={`flex items-center gap-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      <Clock className="w-3 h-3" />
                      {formatTime(item.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .glass-dark {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .glass-light {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(0, 0, 0, 0.1);
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
