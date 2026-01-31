import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FileText, ArrowLeft, Search, Filter, BookOpen,
  TrendingUp, Target, BarChart3, Shield, RefreshCw, Lock
} from 'lucide-react';
import MoneySaarthiLogo from '../components/MoneySaarthiLogo';
import ReactMarkdown from 'react-markdown';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

const categoryIcons = {
  'Price Action': TrendingUp,
  'Swing Trading': Target,
  'Intraday': BarChart3,
  'Options': FileText,
  'Risk Management': Shield,
};

const difficultyColors = {
  'Beginner': 'bg-green-500/20 text-green-400',
  'Intermediate': 'bg-yellow-500/20 text-yellow-400',
  'Advanced': 'bg-red-500/20 text-red-400',
};

export default function Strategies() {
  const navigate = useNavigate();
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    fetchStrategies();
  }, []);

  const fetchStrategies = async () => {
    try {
      const response = await axios.get(`${API}/strategies`, { withCredentials: true });
      setStrategies(response.data);
    } catch (err) {
      console.error('Error fetching strategies:', err);
      if (err.response?.status === 402) {
        setAccessDenied(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...new Set(strategies.map(s => s.category))];

  const filteredStrategies = strategies.filter(strategy => {
    const matchesSearch = strategy.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         strategy.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || strategy.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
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
            Trading Strategies are available only with the Full Package subscription (₹4,999/year). 
            Upgrade now to access all strategies and courses!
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
    <div className="min-h-screen text-white p-4 md:p-8" style={{ backgroundColor: 'var(--theme-background, #0f172a)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <MoneySaarthiLogo size="md" showText={true} />
          <div className="ml-4">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
              Trading Strategies
            </h1>
            <p className="text-gray-400 text-sm">Learn proven trading strategies</p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search strategies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            data-testid="strategy-search"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg transition-all ${
                selectedCategory === category 
                  ? 'text-white' 
                  : 'bg-white/10 hover:bg-white/20'
              }`}
              style={{
                backgroundColor: selectedCategory === category ? 'var(--theme-primary, #8b5cf6)' : undefined
              }}
              data-testid={`filter-${category}`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Strategy Grid */}
      {!selectedStrategy ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStrategies.map(strategy => {
            const IconComponent = categoryIcons[strategy.category] || FileText;
            return (
              <div
                key={strategy.id}
                onClick={() => setSelectedStrategy(strategy)}
                className="p-6 rounded-2xl border border-white/10 hover:border-purple-500 transition-all cursor-pointer group"
                style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
                data-testid={`strategy-card-${strategy.id}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'var(--theme-primary, #8b5cf6)', opacity: 0.2 }}
                  >
                    <IconComponent className="w-6 h-6" style={{ color: 'var(--theme-primary, #8b5cf6)' }} />
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs ${difficultyColors[strategy.difficulty]}`}>
                    {strategy.difficulty}
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-2 group-hover:text-purple-400 transition-colors">
                  {strategy.title}
                </h3>
                <p className="text-gray-400 text-sm mb-4">{strategy.description}</p>
                <div className="flex items-center justify-between">
                  <span 
                    className="text-xs px-3 py-1 rounded-full"
                    style={{ 
                      backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))',
                      color: 'var(--theme-font, #ffffff)'
                    }}
                  >
                    {strategy.category}
                  </span>
                  <span className="text-sm text-purple-400">Read More →</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Strategy Detail View */
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedStrategy(null)}
            className="flex items-center gap-2 mb-6 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Strategies
          </button>
          
          <div 
            className="p-8 rounded-2xl border border-white/10"
            style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <span className={`px-3 py-1 rounded-full text-xs ${difficultyColors[selectedStrategy.difficulty]}`}>
                  {selectedStrategy.difficulty}
                </span>
                <h1 className="text-3xl font-bold mt-4">{selectedStrategy.title}</h1>
                <p className="text-gray-400 mt-2">{selectedStrategy.description}</p>
              </div>
            </div>
            
            <div className="flex gap-2 mb-6">
              <span 
                className="text-sm px-3 py-1 rounded-full"
                style={{ 
                  backgroundColor: 'var(--theme-primary, #8b5cf6)',
                  color: 'white'
                }}
              >
                {selectedStrategy.category}
              </span>
              {selectedStrategy.tags?.map(tag => (
                <span 
                  key={tag}
                  className="text-sm px-3 py-1 rounded-full"
                  style={{ 
                    backgroundColor: 'var(--theme-tab, rgba(255, 255, 255, 0.1))',
                    color: 'var(--theme-font, #ffffff)'
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
            
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown
                components={{
                  h2: ({children}) => <h2 className="text-2xl font-bold mt-8 mb-4" style={{ color: 'var(--theme-primary, #8b5cf6)' }}>{children}</h2>,
                  h3: ({children}) => <h3 className="text-xl font-bold mt-6 mb-3">{children}</h3>,
                  p: ({children}) => <p className="text-gray-300 mb-4">{children}</p>,
                  ul: ({children}) => <ul className="list-disc list-inside mb-4 space-y-2 text-gray-300">{children}</ul>,
                  ol: ({children}) => <ol className="list-decimal list-inside mb-4 space-y-2 text-gray-300">{children}</ol>,
                  li: ({children}) => <li className="text-gray-300">{children}</li>,
                  strong: ({children}) => <strong className="text-white font-bold">{children}</strong>,
                  code: ({children}) => <code className="bg-white/10 px-2 py-1 rounded text-sm">{children}</code>,
                  pre: ({children}) => <pre className="bg-black/30 p-4 rounded-xl overflow-x-auto mb-4">{children}</pre>,
                }}
              >
                {selectedStrategy.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      )}

      {filteredStrategies.length === 0 && !selectedStrategy && (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No strategies found</p>
        </div>
      )}
    </div>
  );
}
