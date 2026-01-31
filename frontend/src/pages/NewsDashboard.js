import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ScrollArea } from '../components/ui/scroll-area';
import {
  Newspaper, TrendingUp, TrendingDown, Bell, Search,
  Filter, Clock, MessageCircle, BarChart3,
  FileText, Star, ArrowUp, ArrowDown, Minus, RefreshCw
} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

const NewsDashboard = () => {
  const [activeTab, setActiveTab] = useState('live-feed');
  const [news, setNews] = useState([]);
  const [breakingNews, setBreakingNews] = useState([]);
  const [analystRatings, setAnalystRatings] = useState([]);
  const [socialSentiment, setSocialSentiment] = useState(null);
  const [stockNews, setStockNews] = useState(null);
  const [transcripts, setTranscripts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchSymbol, setSearchSymbol] = useState('');
  const [selectedStock, setSelectedStock] = useState('RELIANCE');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const categories = ['all', 'Market', 'Results', 'Breaking', 'Analyst', 'Sector', 'IPO', 'Corporate', 'Economy', 'Global'];
  const stocks = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'TATAMOTORS', 'WIPRO', 'SBIN', 'BHARTIARTL', 'SUNPHARMA'];

  const fetchNews = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/news/live-feed?limit=50`);
      if (response.ok) {
        const data = await response.json();
        setNews(data.news || []);
      }
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  }, []);

  const fetchBreakingNews = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/news/breaking`);
      if (response.ok) {
        const data = await response.json();
        setBreakingNews(data.alerts || []);
      }
    } catch (error) {
      console.error('Error fetching breaking news:', error);
    }
  }, []);

  const fetchAnalystRatings = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/news/analyst-ratings?limit=20`);
      if (response.ok) {
        const data = await response.json();
        setAnalystRatings(data.ratings || []);
      }
    } catch (error) {
      console.error('Error fetching analyst ratings:', error);
    }
  }, []);

  const fetchSocialSentiment = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/news/social-sentiment`);
      if (response.ok) {
        const data = await response.json();
        setSocialSentiment(data);
      }
    } catch (error) {
      console.error('Error fetching social sentiment:', error);
    }
  }, []);

  const fetchStockNews = useCallback(async (symbol) => {
    try {
      const response = await fetch(`${API_BASE}/api/news/stock/${symbol}`);
      if (response.ok) {
        const data = await response.json();
        setStockNews(data);
      }
    } catch (error) {
      console.error('Error fetching stock news:', error);
    }
  }, []);

  const fetchTranscripts = useCallback(async (symbol) => {
    try {
      const response = await fetch(`${API_BASE}/api/news/earnings-transcripts/${symbol}`);
      if (response.ok) {
        const data = await response.json();
        setTranscripts(data);
      }
    } catch (error) {
      console.error('Error fetching transcripts:', error);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchNews(),
        fetchBreakingNews(),
        fetchAnalystRatings(),
        fetchSocialSentiment()
      ]);
      setLoading(false);
    };
    loadData();

    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchNews();
        fetchBreakingNews();
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [fetchNews, fetchBreakingNews, fetchAnalystRatings, fetchSocialSentiment, autoRefresh]);

  useEffect(() => {
    if (activeTab === 'stock-news' && selectedStock) {
      fetchStockNews(selectedStock);
      fetchTranscripts(selectedStock);
    }
  }, [activeTab, selectedStock, fetchStockNews, fetchTranscripts]);

  const getSentimentBadge = (sentiment) => {
    const colors = {
      bullish: 'bg-green-500/20 text-green-400 border-green-500/30',
      bearish: 'bg-red-500/20 text-red-400 border-red-500/30',
      neutral: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    };
    const icons = {
      bullish: <TrendingUp className="h-3 w-3" />,
      bearish: <TrendingDown className="h-3 w-3" />,
      neutral: <Minus className="h-3 w-3" />
    };
    return (
      <Badge variant="outline" className={`${colors[sentiment]} flex items-center gap-1`}>
        {icons[sentiment]}
        {sentiment?.charAt(0).toUpperCase() + sentiment?.slice(1)}
      </Badge>
    );
  };

  const getImpactBadge = (score) => {
    if (score >= 75) return <Badge className="bg-red-500/80 text-white">High Impact</Badge>;
    if (score >= 50) return <Badge className="bg-yellow-500/80 text-black">Medium</Badge>;
    return <Badge className="bg-gray-500/80 text-white">Low</Badge>;
  };

  const filteredNews = selectedCategory === 'all' 
    ? news 
    : news.filter(n => n.category?.toLowerCase() === selectedCategory.toLowerCase());

  const searchedNews = searchSymbol
    ? filteredNews.filter(n => n.symbol?.toLowerCase().includes(searchSymbol.toLowerCase()) || n.title?.toLowerCase().includes(searchSymbol.toLowerCase()))
    : filteredNews;

  return (
    <PageLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ 
                background: 'linear-gradient(145deg, rgba(10,132,255,0.3), rgba(10,132,255,0.1))',
                boxShadow: '0 8px 24px rgba(10,132,255,0.25)',
                border: '1px solid rgba(10,132,255,0.3)'
              }}
            >
              <Newspaper className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--theme-text)' }}>News & Sentiment</h1>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Live market news, analyst ratings, and social sentiment</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={autoRefresh ? 'default' : 'outline'}
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              style={{ 
                backgroundColor: autoRefresh ? '#30D158' : 'var(--theme-surface)',
                borderColor: 'var(--theme-border)',
                color: autoRefresh ? 'white' : 'var(--theme-text)'
              }}
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
              {autoRefresh ? 'Live' : 'Auto'}
            </Button>
          </div>
        </div>

        {/* Breaking News Alert */}
        {breakingNews.length > 0 && (
          <div 
            className="rounded-xl p-4 border"
            style={{ 
              background: 'linear-gradient(135deg, rgba(255,69,58,0.15), rgba(255,69,58,0.05))',
              borderColor: 'rgba(255,69,58,0.3)'
            }}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-red-400">
                <Bell className="h-5 w-5 animate-pulse" />
                <span className="font-bold uppercase tracking-wider text-sm">Breaking</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="whitespace-nowrap overflow-x-auto">
                  {breakingNews.map((alert, idx) => (
                    <span key={idx} className="mr-8" style={{ color: 'var(--theme-text)' }}>
                      {alert.title}
                      {idx < breakingNews.length - 1 && ' • '}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} />
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger 
                className="w-36"
                style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'var(--theme-text-secondary)' }} />
            <Input
              placeholder="Search news..."
              value={searchSymbol}
              onChange={(e) => setSearchSymbol(e.target.value)}
              className="pl-10"
              style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList 
            className="flex-wrap"
            style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
          >
            <TabsTrigger value="live-feed" className="flex items-center gap-2">
              <Newspaper className="h-4 w-4" /> Live Feed
            </TabsTrigger>
            <TabsTrigger value="stock-news" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> Stock News
            </TabsTrigger>
            <TabsTrigger value="analyst-ratings" className="flex items-center gap-2">
              <Star className="h-4 w-4" /> Analyst Ratings
            </TabsTrigger>
            <TabsTrigger value="social-sentiment" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" /> Social Sentiment
            </TabsTrigger>
            <TabsTrigger value="earnings-calls" className="flex items-center gap-2">
              <FileText className="h-4 w-4" /> Earnings Calls
            </TabsTrigger>
          </TabsList>

          {/* Live Feed Tab */}
          <TabsContent value="live-feed">
            <div className="grid gap-4">
              {searchedNews.length === 0 ? (
                <div 
                  className="text-center py-12 rounded-xl"
                  style={{ backgroundColor: 'var(--theme-surface)' }}
                >
                  <Newspaper className="h-12 w-12 mx-auto mb-4" style={{ color: 'var(--theme-text-secondary)' }} />
                  <p style={{ color: 'var(--theme-text-secondary)' }}>No news found</p>
                </div>
              ) : (
                searchedNews.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border transition-all hover:scale-[1.01]"
                    style={{ 
                      backgroundColor: 'var(--theme-surface)',
                      borderColor: item.isBreaking ? 'rgba(255,69,58,0.3)' : 'var(--theme-border)'
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Badge 
                            variant="outline" 
                            style={{ backgroundColor: 'var(--theme-surface-secondary)', borderColor: 'var(--theme-border)' }}
                          >
                            {item.category}
                          </Badge>
                          {item.symbol && (
                            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">{item.symbol}</Badge>
                          )}
                          {getSentimentBadge(item.sentiment)}
                          {getImpactBadge(item.impactScore)}
                        </div>
                        <h3 className="font-semibold mb-2 leading-tight" style={{ color: 'var(--theme-text)' }}>
                          {item.title}
                        </h3>
                        <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.timeAgo}
                          </span>
                          <span>{item.source}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Stock News Tab */}
          <TabsContent value="stock-news">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span style={{ color: 'var(--theme-text-secondary)' }}>Select Stock:</span>
                <Select value={selectedStock} onValueChange={setSelectedStock}>
                  <SelectTrigger className="w-48" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    {stocks.map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>

              {stockNews && (
                <div className="grid lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    <h3 className="font-semibold mb-4" style={{ color: 'var(--theme-text)' }}>Sentiment Analysis</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-green-400"><TrendingUp className="h-4 w-4" /> Bullish</span>
                        <span className="font-bold text-green-400">{stockNews.sentimentBreakdown?.bullish || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2" style={{ color: 'var(--theme-text-secondary)' }}><Minus className="h-4 w-4" /> Neutral</span>
                        <span className="font-bold" style={{ color: 'var(--theme-text-secondary)' }}>{stockNews.sentimentBreakdown?.neutral || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-red-400"><TrendingDown className="h-4 w-4" /> Bearish</span>
                        <span className="font-bold text-red-400">{stockNews.sentimentBreakdown?.bearish || 0}</span>
                      </div>
                      <div className="pt-3 border-t" style={{ borderColor: 'var(--theme-border)' }}>
                        <div className="flex items-center justify-between">
                          <span style={{ color: 'var(--theme-text-secondary)' }}>Overall</span>
                          {getSentimentBadge(stockNews.overallSentiment || 'neutral')}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-2">
                    <ScrollArea className="h-96">
                      <div className="space-y-3 pr-4">
                        {stockNews.news?.map((item, idx) => (
                          <div key={idx} className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--theme-surface-secondary)', borderColor: 'var(--theme-border)' }}>
                            <div className="flex items-center gap-2 mb-1">
                              {getSentimentBadge(item.sentiment)}
                              <span className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{item.timeAgo}</span>
                            </div>
                            <p className="text-sm" style={{ color: 'var(--theme-text)' }}>{item.title}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Analyst Ratings Tab */}
          <TabsContent value="analyst-ratings">
            <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Symbol</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Broker</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Rating</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Target</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Upside</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analystRatings.map((rating, idx) => (
                      <tr key={idx} className="border-t" style={{ borderColor: 'var(--theme-border)' }}>
                        <td className="py-3 px-4 font-medium" style={{ color: 'var(--theme-text)' }}>{rating.symbol}</td>
                        <td className="py-3 px-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{rating.broker}</td>
                        <td className="py-3 px-4">
                          <Badge className={
                            rating.rating?.includes('Buy') || rating.rating?.includes('Overweight') ? 'bg-green-500/20 text-green-400' :
                            rating.rating?.includes('Sell') || rating.rating?.includes('Reduce') ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'
                          }>{rating.rating}</Badge>
                        </td>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text)' }}>₹{rating.targetPrice}</td>
                        <td className="py-3 px-4">
                          <span className={rating.upside >= 0 ? 'text-green-400' : 'text-red-400'}>
                            {rating.upside >= 0 ? '+' : ''}{rating.upside}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={rating.changeType === 'Upgrade' || rating.changeType === 'Target Raised' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                            {rating.changeType === 'Upgrade' && <ArrowUp className="h-3 w-3 mr-1" />}
                            {rating.changeType === 'Downgrade' && <ArrowDown className="h-3 w-3 mr-1" />}
                            {rating.changeType}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Social Sentiment Tab */}
          <TabsContent value="social-sentiment">
            {socialSentiment && (
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                  <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
                    <TrendingUp className="h-4 w-4 text-blue-400" /> Trending Topics
                  </h3>
                  <div className="space-y-2">
                    {socialSentiment.trendingTopics?.map((topic, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                        <span style={{ color: 'var(--theme-text)' }}>{topic.tag}</span>
                        <span className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{topic.mentions} mentions</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--theme-text)' }}>
                      <MessageCircle className="h-4 w-4 text-purple-400" /> Stock Social Sentiment
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {socialSentiment.stockSentiments?.map((stock, idx) => (
                        <div key={idx} className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--theme-surface-secondary)', borderColor: 'var(--theme-border)' }}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold" style={{ color: 'var(--theme-text)' }}>{stock.symbol}</span>
                            {getSentimentBadge(stock.sentiment)}
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <span style={{ color: 'var(--theme-text-secondary)' }}>{stock.mentions} posts</span>
                            <span className={stock.sentimentChange >= 0 ? 'text-green-400' : 'text-red-400'}>
                              {stock.sentimentChange >= 0 ? '↑' : '↓'} {Math.abs(stock.sentimentChange)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Earnings Calls Tab */}
          <TabsContent value="earnings-calls">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span style={{ color: 'var(--theme-text-secondary)' }}>Select Stock:</span>
                <Select value={selectedStock} onValueChange={setSelectedStock}>
                  <SelectTrigger className="w-48" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    {stocks.map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>

              {transcripts && (
                <div className="grid gap-4">
                  {transcripts.transcripts?.map((transcript, idx) => (
                    <div key={idx} className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>{transcript.title}</h3>
                          <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{transcript.date} • {transcript.duration}</p>
                        </div>
                        {getSentimentBadge(transcript.sentiment)}
                      </div>
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>Key Highlights</h4>
                          <ul className="space-y-1">
                            {transcript.keyHighlights?.map((h, i) => (
                              <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--theme-text)' }}>
                                <span className="text-green-400">•</span> {h}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--theme-text-secondary)' }}>Q&A Summary</h4>
                          <div className="space-y-2">
                            {transcript.qaSummary?.map((qa, i) => (
                              <div key={i} className="p-2 rounded-lg" style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                                <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>Q: {qa.question}</p>
                                <p className="text-sm mt-1" style={{ color: 'var(--theme-text-secondary)' }}>A: {qa.answer}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
};

export default NewsDashboard;
