import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BookOpen, Clock, TrendingUp, Target, BarChart3, ArrowLeft, Lock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(`${API}/courses`, { withCredentials: true });
        setCourses(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching courses:', error);
        if (error.response?.status === 402) {
          setAccessDenied(true);
        }
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Technical Analysis':
        return <TrendingUp className="w-8 h-8" />;
      case 'Trading Strategy':
        return <Target className="w-8 h-8" />;
      case 'Advanced Concepts':
        return <BarChart3 className="w-8 h-8" />;
      default:
        return <BookOpen className="w-8 h-8" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Technical Analysis':
        return 'from-yellow-500 to-orange-500';
      case 'Trading Strategy':
        return 'from-emerald-500 to-teal-500';
      case 'Advanced Concepts':
        return 'from-purple-500 to-pink-500';
      default:
        return 'from-blue-500 to-cyan-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading Courses...</p>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl">
            <Lock className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">Full Package Required</h1>
          <p className="text-gray-300 mb-8">
            Courses are available only with the Full Package subscription (₹4,999/year). 
            Upgrade now to access all courses and trading strategies!
          </p>
          <div className="space-y-4">
            <button 
              onClick={() => navigate('/pricing')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-4 px-8 rounded-xl hover:scale-105 transition-all shadow-lg"
            >
              🚀 Upgrade to Full Package
            </button>
            <Link to="/dashboard">
              <button className="w-full bg-white/10 text-white font-bold py-3 px-8 rounded-xl hover:bg-white/20 transition-all">
                ← Back to Dashboard
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'} ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      <div className="container mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <Link to="/dashboard">
            <button className="flex items-center gap-2 mb-6 px-4 py-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all">
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </Link>
          
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-black mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              Money Saarthi Trading Academy
            </h1>
            <p className="text-xl text-gray-300">Master trading with our comprehensive courses</p>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {courses.map((course) => (
            <Link key={course.id} to={`/courses/${course.id}`}>
              <div className="group bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 overflow-hidden hover:scale-105 transition-all duration-300 cursor-pointer h-full">
                {/* Video Thumbnail */}
                <div className="relative h-48 bg-gradient-to-br overflow-hidden">
                  {course.video_url && (
                    <iframe
                      src={course.video_url}
                      title={course.title}
                      className="w-full h-full pointer-events-none"
                      frameBorder="0"
                    ></iframe>
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all"></div>
                  <div className={`absolute top-4 left-4 w-12 h-12 bg-gradient-to-br ${getCategoryColor(course.category)} rounded-xl flex items-center justify-center shadow-lg`}>
                    {getCategoryIcon(course.category)}
                  </div>
                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/60 rounded-full text-sm font-semibold">
                    {course.level}
                  </div>
                </div>

                {/* Course Info */}
                <div className="p-6">
                  <h3 className="text-2xl font-bold mb-2 group-hover:text-purple-400 transition-colors">{course.title}</h3>
                  <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-4 line-clamp-2`}>{course.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-purple-400" />
                      <span>{course.modules.length} Modules</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 bg-purple-500/20 rounded-full text-xs font-semibold">
                      {course.category}
                    </span>
                  </div>

                  <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:scale-105 transition-all">
                    Start Learning
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* PRO Badge */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 px-8 py-6 rounded-2xl">
            <h3 className="text-2xl font-bold mb-2">Unlock All Courses with PRO</h3>
            <p className="text-gray-300 mb-4">Get access to 20+ premium courses for just ₹750/month</p>
            <button className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold py-3 px-8 rounded-xl hover:scale-105 transition-all">
              Upgrade to PRO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Courses;
