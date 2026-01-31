import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, UserPlus, BarChart2, X } from 'lucide-react';

// Indian names for realistic notifications
const indianNames = [
  'Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Pooja', 'Arjun', 'Neha',
  'Rohit', 'Kavita', 'Suresh', 'Anjali', 'Rajesh', 'Meera', 'Sanjay', 'Divya',
  'Arun', 'Ritu', 'Deepak', 'Swati', 'Manish', 'Komal', 'Karan', 'Nisha',
  'Vishal', 'Preeti', 'Nikhil', 'Simran', 'Gaurav', 'Shreya'
];

const indianCities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Chennai', 'Hyderabad', 'Kolkata',
  'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Indore', 'Nagpur', 'Chandigarh',
  'Coimbatore', 'Vadodara', 'Kochi', 'Noida', 'Gurgaon', 'Thane'
];

// Notification types
const notificationTypes = [
  {
    type: 'signup',
    icon: UserPlus,
    color: 'emerald',
    getMessage: () => {
      const name = indianNames[Math.floor(Math.random() * indianNames.length)];
      const city = indianCities[Math.floor(Math.random() * indianCities.length)];
      return `${name} from ${city} just signed up!`;
    }
  },
  {
    type: 'online',
    icon: Users,
    color: 'violet',
    getMessage: () => {
      const count = Math.floor(Math.random() * 200) + 50;
      return `🔥 ${count} traders are online right now`;
    }
  },
  {
    type: 'scanned',
    icon: BarChart2,
    color: 'cyan',
    getMessage: () => {
      const count = Math.floor(Math.random() * 500) + 800;
      return `📈 ${count.toLocaleString()} stocks scanned today`;
    }
  },
  {
    type: 'trending',
    icon: TrendingUp,
    color: 'amber',
    getMessage: () => {
      const stocks = ['RELIANCE', 'TCS', 'HDFC', 'INFY', 'ICICI', 'SBIN', 'BHARTIARTL', 'ITC'];
      const stock = stocks[Math.floor(Math.random() * stocks.length)];
      return `${stock} is trending on scanners!`;
    }
  }
];

const SocialProofNotifications = () => {
  const [notification, setNotification] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Don't show on login page
    if (window.location.pathname === '/login') return;

    // Initial delay before first notification
    const initialDelay = setTimeout(() => {
      showRandomNotification();
    }, 15000); // First notification after 15 seconds

    // Show notifications periodically
    const interval = setInterval(() => {
      showRandomNotification();
    }, 45000); // Every 45 seconds

    return () => {
      clearTimeout(initialDelay);
      clearInterval(interval);
    };
  }, []);

  const showRandomNotification = () => {
    const type = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
    setNotification({
      ...type,
      message: type.getMessage(),
      id: Date.now()
    });
    setIsVisible(true);

    // Auto-hide after 5 seconds
    setTimeout(() => {
      setIsVisible(false);
    }, 5000);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!notification || !isVisible) return null;

  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/40 text-emerald-400',
    violet: 'from-violet-500/20 to-violet-600/10 border-violet-500/40 text-violet-400',
    cyan: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/40 text-cyan-400',
    amber: 'from-amber-500/20 to-amber-600/10 border-amber-500/40 text-amber-400',
  };

  const IconComponent = notification.icon;

  return (
    <div 
      className={`fixed bottom-24 left-4 z-40 animate-in slide-in-from-left duration-500 max-w-xs`}
      key={notification.id}
    >
      <div className={`bg-gradient-to-r ${colorClasses[notification.color]} backdrop-blur-lg border rounded-xl p-3 shadow-xl`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-${notification.color}-500/20`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <p className="text-sm text-white flex-1">{notification.message}</p>
          <button 
            onClick={handleClose}
            className="text-zinc-400 hover:text-white transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SocialProofNotifications;
