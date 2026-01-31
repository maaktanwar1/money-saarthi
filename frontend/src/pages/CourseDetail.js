import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, BookOpen, Clock, ChevronDown, ChevronUp, Play } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

function CourseDetail() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [expandedModules, setExpandedModules] = useState([]);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await axios.get(`${API}/courses/${courseId}`);
        setCourse(response.data);
        // Expand first module by default
        setExpandedModules([response.data.modules[0].module_id]);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching course:', error);
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const toggleModule = (moduleId) => {
    setExpandedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading Course...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-4">Course not found</h2>
          <Link to="/courses">
            <button className="bg-purple-500 text-white px-6 py-3 rounded-xl hover:bg-purple-600 transition-all">
              Back to Courses
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'} ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      <div className="container mx-auto px-4 py-8">
        
        {/* Back Button */}
        <Link to="/courses">
          <button className="flex items-center gap-2 mb-6 px-4 py-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all">
            <ArrowLeft className="w-5 h-5" />
            Back to Courses
          </button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 mb-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h1 className="text-4xl font-black mb-2">{course.title}</h1>
                  <p className={`text-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{course.description}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4 mt-6">
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl">
                  <Clock className="w-5 h-5 text-purple-400" />
                  <span>{course.duration}</span>
                </div>
                <div className="px-4 py-2 bg-white/10 rounded-xl">
                  {course.level}
                </div>
                <div className="px-4 py-2 bg-purple-500/20 rounded-xl font-semibold">
                  {course.category}
                </div>
                <div className="px-4 py-2 bg-emerald-500/20 rounded-xl font-semibold">
                  {course.modules.length} Modules
                </div>
              </div>
            </div>

            {/* Video Player */}
            {course.video_url && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6 mb-6">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Play className="w-6 h-6 text-purple-400" />
                  Course Introduction
                </h2>
                <div className="aspect-video rounded-xl overflow-hidden">
                  <iframe
                    src={course.video_url}
                    title={course.title}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            )}

            {/* Course Modules */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h2 className="text-2xl font-bold mb-6">Course Content</h2>
              <div className="space-y-4">
                {course.modules.map((module, index) => (
                  <div key={module.module_id} className="bg-white/5 rounded-xl overflow-hidden">
                    <button
                      onClick={() => toggleModule(module.module_id)}
                      className="w-full p-4 flex items-center justify-between hover:bg-white/10 transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div className="text-left">
                          <h3 className="text-lg font-bold">{module.title}</h3>
                          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{module.duration}</p>
                        </div>
                      </div>
                      {expandedModules.includes(module.module_id) ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                    
                    {expandedModules.includes(module.module_id) && (
                      <div className="p-6 border-t border-white/10">
                        <h4 className="font-bold mb-3">Topics Covered:</h4>
                        <ul className="space-y-2 mb-4">
                          {module.topics.map((topic, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-purple-400 mt-1">•</span>
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                        
                        <h4 className="font-bold mb-3">Module Content:</h4>
                        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} leading-relaxed`}>
                          {module.content}
                        </p>
                        
                        <button className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-2 px-6 rounded-xl hover:scale-105 transition-all">
                          Start Module
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Progress */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6 mb-6 sticky top-8">
              <h3 className="text-xl font-bold mb-4">Your Progress</h3>
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>0 of {course.modules.length} completed</span>
                  <span>0%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full" style={{width: '0%'}}></div>
                </div>
              </div>
              
              <button className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold py-3 px-6 rounded-xl hover:scale-105 transition-all mb-3">
                Continue Learning
              </button>
              
              <button className="w-full bg-white/10 text-white font-bold py-3 px-6 rounded-xl hover:bg-white/20 transition-all">
                Download Resources
              </button>
            </div>

            {/* What You'll Learn */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <h3 className="text-xl font-bold mb-4">What You'll Learn</h3>
              <ul className="space-y-3">
                {course.modules.slice(0, 5).map((module) => (
                  module.topics.slice(0, 1).map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400 mt-1">✓</span>
                      <span className="text-sm">{topic}</span>
                    </li>
                  ))
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseDetail;
