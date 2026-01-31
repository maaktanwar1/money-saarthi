import { useState, useEffect } from 'react';
import { Calendar, AlertCircle, Star, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

const impactColors = {
  'Critical': 'bg-red-500/20 text-red-500 border-red-500/30',
  'High': 'bg-orange-500/20 text-orange-500 border-orange-500/30',
  'Medium': 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  'Low': 'bg-blue-500/20 text-blue-500 border-blue-500/30',
};

const typeColors = {
  'National Holiday': 'bg-red-500',
  'Trading Holiday': 'bg-orange-500',
  'Monetary Policy': 'bg-purple-500',
  'Government': 'bg-blue-500',
  'Budget': 'bg-green-500',
  'Earnings': 'bg-yellow-500',
  'Derivatives': 'bg-pink-500',
  'Calendar': 'bg-gray-500',
};

export default function MarketCalendar({ darkMode }) {
  const [calendarData, setCalendarData] = useState({ holidays: [], events: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const response = await fetch(`${API}/calendar/all`);
        if (response.ok) {
          const data = await response.json();
          setCalendarData(data);
        }
      } catch (error) {
        console.error('Error fetching calendar:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCalendar();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const isUpcoming = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  const getDaysUntil = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return 'Passed';
    return `${diffDays} days`;
  };

  // Combine and sort all items
  const allItems = [
    ...calendarData.holidays.map(h => ({ ...h, isHoliday: true })),
    ...calendarData.events.map(e => ({ ...e, isHoliday: false }))
  ].filter(item => isUpcoming(item.date))
   .sort((a, b) => new Date(a.date) - new Date(b.date));

  const filteredItems = activeTab === 'all' 
    ? allItems 
    : activeTab === 'holidays' 
      ? allItems.filter(i => i.isHoliday)
      : allItems.filter(i => !i.isHoliday);

  if (loading) {
    return (
      <div className={`${darkMode ? 'glass-dark' : 'glass-light'} p-6 rounded-2xl`}>
        <div className="animate-pulse">
          <div className={`h-8 ${darkMode ? 'bg-white/10' : 'bg-gray-200'} rounded w-1/3 mb-4`}></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`h-16 ${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-xl`}></div>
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
          <Calendar className="w-7 h-7 text-purple-500" />
          Market Calendar
        </h3>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { id: 'all', label: 'All' },
          { id: 'holidays', label: 'Holidays' },
          { id: 'events', label: 'Events' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                : darkMode ? 'bg-white/10 hover:bg-white/20 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Calendar Items */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            No upcoming {activeTab === 'all' ? 'items' : activeTab}
          </div>
        ) : (
          filteredItems.map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-all`}
            >
              <div className="flex items-center gap-4">
                {/* Date Badge */}
                <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center ${
                  item.isHoliday 
                    ? 'bg-red-500/20 border border-red-500/30' 
                    : 'bg-purple-500/20 border border-purple-500/30'
                }`}>
                  <span className={`text-xs ${item.isHoliday ? 'text-red-400' : 'text-purple-400'}`}>
                    {new Date(item.date).toLocaleDateString('en-IN', { month: 'short' })}
                  </span>
                  <span className={`text-xl font-bold ${item.isHoliday ? 'text-red-500' : 'text-purple-500'}`}>
                    {new Date(item.date).getDate()}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {item.name}
                    </h4>
                    {!item.isHoliday && item.impact && (
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${impactColors[item.impact] || impactColors['Medium']}`}>
                        {item.impact}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3 text-sm">
                    <span className={`flex items-center gap-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      <Clock className="w-3 h-3" />
                      {getDaysUntil(item.date)}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${darkMode ? 'bg-white/10 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      {item.type}
                    </span>
                  </div>
                </div>

                {/* Type Indicator */}
                <div className={`w-2 h-12 rounded-full ${typeColors[item.type] || 'bg-gray-500'}`}></div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Legend */}
      <div className={`mt-6 pt-4 border-t ${darkMode ? 'border-white/10' : 'border-gray-200'}`}>
        <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-2`}>Legend:</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(typeColors).slice(0, 5).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${color}`}></div>
              <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{type}</span>
            </div>
          ))}
        </div>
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
      `}</style>
    </div>
  );
}
