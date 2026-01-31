import React, { useState, useEffect, useCallback } from 'react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ScrollArea } from '../components/ui/scroll-area';
import {
  Calendar, ChevronLeft, ChevronRight, BarChart3, DollarSign, Users,
  Building, TrendingUp, Landmark, Globe, Clock, AlertCircle,
  CheckCircle, Circle
} from 'lucide-react';
import PageLayout from '../components/PageLayout';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

const MarketCalendarPage = () => {
  const [activeTab, setActiveTab] = useState('all-events');
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [allEvents, setAllEvents] = useState([]);
  const [resultsCalendar, setResultsCalendar] = useState(null);
  const [dividendCalendar, setDividendCalendar] = useState(null);
  const [boardMeetings, setBoardMeetings] = useState(null);
  const [ipoCalendar, setIpoCalendar] = useState(null);
  const [fnoExpiry, setFnoExpiry] = useState(null);
  const [holidays, setHolidays] = useState(null);
  const [policyDates, setPolicyDates] = useState(null);
  const [loading, setLoading] = useState(true);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                  'July', 'August', 'September', 'October', 'November', 'December'];

  const eventTypeConfig = {
    results: { icon: BarChart3, color: '#0A84FF', label: 'Results' },
    dividend: { icon: DollarSign, color: '#30D158', label: 'Dividend' },
    meeting: { icon: Users, color: '#BF5AF2', label: 'Meeting' },
    holiday: { icon: Calendar, color: '#FF453A', label: 'Holiday' },
    expiry: { icon: TrendingUp, color: '#FFD60A', label: 'F&O Expiry' },
    policy: { icon: Landmark, color: '#FF375F', label: 'Policy' },
    ipo: { icon: Building, color: '#5AC8FA', label: 'IPO' }
  };

  const fetchAllEvents = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/all-events?month=${currentMonth}&year=${currentYear}`);
      if (response.ok) {
        const data = await response.json();
        setAllEvents(data.events || []);
      }
    } catch (error) {
      console.error('Error fetching all events:', error);
    }
  }, [currentMonth, currentYear]);

  const fetchResultsCalendar = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/results?month=${currentMonth}&year=${currentYear}`);
      if (response.ok) {
        const data = await response.json();
        setResultsCalendar(data);
      }
    } catch (error) {
      console.error('Error fetching results calendar:', error);
    }
  }, [currentMonth, currentYear]);

  const fetchDividendCalendar = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/dividends?month=${currentMonth}&year=${currentYear}`);
      if (response.ok) {
        const data = await response.json();
        setDividendCalendar(data);
      }
    } catch (error) {
      console.error('Error fetching dividend calendar:', error);
    }
  }, [currentMonth, currentYear]);

  const fetchBoardMeetings = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/board-meetings?month=${currentMonth}&year=${currentYear}`);
      if (response.ok) {
        const data = await response.json();
        setBoardMeetings(data);
      }
    } catch (error) {
      console.error('Error fetching board meetings:', error);
    }
  }, [currentMonth, currentYear]);

  const fetchIpoCalendar = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/ipo`);
      if (response.ok) {
        const data = await response.json();
        setIpoCalendar(data);
      }
    } catch (error) {
      console.error('Error fetching IPO calendar:', error);
    }
  }, []);

  const fetchFnoExpiry = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/fno-expiry`);
      if (response.ok) {
        const data = await response.json();
        setFnoExpiry(data);
      }
    } catch (error) {
      console.error('Error fetching F&O expiry:', error);
    }
  }, []);

  const fetchHolidays = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/holidays?year=${currentYear}`);
      if (response.ok) {
        const data = await response.json();
        setHolidays(data);
      }
    } catch (error) {
      console.error('Error fetching holidays:', error);
    }
  }, [currentYear]);

  const fetchPolicyDates = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/calendar/policy-dates`);
      if (response.ok) {
        const data = await response.json();
        setPolicyDates(data);
      }
    } catch (error) {
      console.error('Error fetching policy dates:', error);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchAllEvents(),
        fetchResultsCalendar(),
        fetchDividendCalendar(),
        fetchBoardMeetings(),
        fetchIpoCalendar(),
        fetchFnoExpiry(),
        fetchHolidays(),
        fetchPolicyDates()
      ]);
      setLoading(false);
    };
    loadData();
  }, [fetchAllEvents, fetchResultsCalendar, fetchDividendCalendar, fetchBoardMeetings, 
      fetchIpoCalendar, fetchFnoExpiry, fetchHolidays, fetchPolicyDates]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      'Upcoming': { color: 'bg-blue-500/20 text-blue-400', icon: Clock },
      'Today': { color: 'bg-green-500/20 text-green-400', icon: AlertCircle },
      'Completed': { color: 'bg-gray-500/20 text-gray-400', icon: CheckCircle },
      'Past': { color: 'bg-gray-500/20 text-gray-400', icon: CheckCircle },
      'Open': { color: 'bg-green-500/20 text-green-400', icon: Circle },
      'Listed': { color: 'bg-blue-500/20 text-blue-400', icon: CheckCircle }
    };
    const config = configs[status] || configs['Upcoming'];
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    );
  };

  const generateCalendarDays = () => {
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push({ date: null, events: [] });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = allEvents.filter(e => e.date === dateStr);
      days.push({ date: day, dateStr, events: dayEvents });
    }
    return days;
  };

  const calendarDays = generateCalendarDays();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <PageLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ 
                background: 'linear-gradient(145deg, rgba(255,69,58,0.3), rgba(255,69,58,0.1))',
                boxShadow: '0 8px 24px rgba(255,69,58,0.25)',
                border: '1px solid rgba(255,69,58,0.3)'
              }}
            >
              <Calendar className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--theme-text)' }}>Market Calendar</h1>
              <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Corporate events, holidays, expiries & policy dates</p>
            </div>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={handlePrevMonth}
              style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>{months[currentMonth - 1]} {currentYear}</h2>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={handleNextMonth}
              style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Select value={String(currentMonth)} onValueChange={(v) => setCurrentMonth(Number(v))}>
              <SelectTrigger className="w-32" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                {months.map((m, i) => (<SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>))}
              </SelectContent>
            </Select>
            
            <Select value={String(currentYear)} onValueChange={(v) => setCurrentYear(Number(v))}>
              <SelectTrigger className="w-24" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                {[2025, 2026, 2027].map(y => (<SelectItem key={y} value={String(y)}>{y}</SelectItem>))}
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => { setCurrentMonth(new Date().getMonth() + 1); setCurrentYear(new Date().getFullYear()); }}
              style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
            >
              Today
            </Button>
          </div>
        </div>

        {/* Event Type Legend */}
        <div className="flex flex-wrap gap-2">
          {Object.entries(eventTypeConfig).map(([type, config]) => {
            const Icon = config.icon;
            return (
              <Badge key={type} variant="outline" className="flex items-center gap-1" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }} />
                <Icon className="h-3 w-3" style={{ color: config.color }} />
                <span style={{ color: 'var(--theme-text)' }}>{config.label}</span>
              </Badge>
            );
          })}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex-wrap" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
            <TabsTrigger value="all-events" className="flex items-center gap-2"><Calendar className="h-4 w-4" /> Calendar</TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Results</TabsTrigger>
            <TabsTrigger value="dividends" className="flex items-center gap-2"><DollarSign className="h-4 w-4" /> Dividends</TabsTrigger>
            <TabsTrigger value="meetings" className="flex items-center gap-2"><Users className="h-4 w-4" /> Meetings</TabsTrigger>
            <TabsTrigger value="ipo" className="flex items-center gap-2"><Building className="h-4 w-4" /> IPO</TabsTrigger>
            <TabsTrigger value="expiry" className="flex items-center gap-2"><TrendingUp className="h-4 w-4" /> F&O Expiry</TabsTrigger>
            <TabsTrigger value="holidays" className="flex items-center gap-2"><Calendar className="h-4 w-4" /> Holidays</TabsTrigger>
            <TabsTrigger value="policy" className="flex items-center gap-2"><Landmark className="h-4 w-4" /> RBI/Fed</TabsTrigger>
          </TabsList>

          {/* Calendar View Tab */}
          <TabsContent value="all-events">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-3">
                <div className="rounded-xl border p-4" style={{ backgroundColor: '#1C1C1E', borderColor: 'rgba(255,255,255,0.1)' }}>
                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center text-sm font-medium py-2" style={{ color: '#8E8E93' }}>{day}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, idx) => (
                      <div
                        key={idx}
                        className="min-h-24 p-1 rounded-lg border transition-all cursor-pointer"
                        style={{ 
                          backgroundColor: day.date === null ? '#2C2C2E' : 
                                          day.dateStr === todayStr ? 'rgba(10,132,255,0.15)' :
                                          selectedDate === day.dateStr ? '#2C2C2E' : '#1C1C1E',
                          borderColor: day.dateStr === todayStr ? '#0A84FF' : 
                                       selectedDate === day.dateStr ? '#0A84FF' : 'rgba(255,255,255,0.1)'
                        }}
                        onClick={() => day.date && setSelectedDate(day.dateStr)}
                      >
                        {day.date && (
                          <>
                            <div className="text-sm font-medium mb-1" style={{ color: day.dateStr === todayStr ? '#0A84FF' : '#FFFFFF' }}>
                              {day.date}
                            </div>
                            <div className="space-y-0.5">
                              {day.events.slice(0, 3).map((event, eventIdx) => {
                                const config = eventTypeConfig[event.eventType] || eventTypeConfig.results;
                                return (
                                  <div
                                    key={eventIdx}
                                    className="text-xs px-1 py-0.5 rounded truncate text-white"
                                    style={{ backgroundColor: config.color }}
                                    title={event.symbol || event.name || event.title}
                                  >
                                    {event.symbol || event.name || event.title?.slice(0, 10)}
                                  </div>
                                );
                              })}
                              {day.events.length > 3 && (
                                <div className="text-xs" style={{ color: '#8E8E93' }}>+{day.events.length - 3} more</div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="rounded-xl border p-4" style={{ backgroundColor: '#1C1C1E', borderColor: 'rgba(255,255,255,0.1)' }}>
                  <h3 className="text-lg font-semibold mb-4" style={{ color: '#FFFFFF' }}>
                    {selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Select a Date'}
                  </h3>
                  <ScrollArea className="h-96">
                    {selectedDate ? (
                      <div className="space-y-2">
                        {allEvents.filter(e => e.date === selectedDate).length > 0 ? (
                          allEvents.filter(e => e.date === selectedDate).map((event, idx) => {
                            const config = eventTypeConfig[event.eventType] || eventTypeConfig.results;
                            const Icon = config.icon;
                            return (
                              <div key={idx} className="p-3 rounded-lg border" style={{ backgroundColor: '#2C2C2E', borderColor: 'rgba(255,255,255,0.1)' }}>
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="p-1 rounded" style={{ backgroundColor: `${config.color}30` }}>
                                    <Icon className="h-3 w-3" style={{ color: config.color }} />
                                  </div>
                                  <span className="font-medium text-sm" style={{ color: '#FFFFFF' }}>{event.symbol || event.name}</span>
                                </div>
                                <div className="text-xs" style={{ color: '#8E8E93' }}>{event.company || event.title || config.label}</div>
                                {event.status && <div className="mt-1">{getStatusBadge(event.status)}</div>}
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-8" style={{ color: '#8E8E93' }}>No events</div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8" style={{ color: '#8E8E93' }}>Click on a date</div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>Corporate Results Calendar</h3>
                <Badge variant="outline">{resultsCalendar?.totalEvents || 0} results</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Date</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Symbol</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Company</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Quarter</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Timing</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultsCalendar?.results?.map((result, idx) => (
                      <tr key={idx} className="border-t" style={{ borderColor: 'var(--theme-border)' }}>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text)' }}>{new Date(result.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-3 px-4 font-medium" style={{ color: 'var(--theme-text)' }}>{result.symbol}</td>
                        <td className="py-3 px-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{result.company}</td>
                        <td className="py-3 px-4"><Badge variant="outline">{result.quarter}</Badge></td>
                        <td className="py-3 px-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{result.timing}</td>
                        <td className="py-3 px-4">{getStatusBadge(result.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Dividends Tab */}
          <TabsContent value="dividends">
            <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>Dividend & Ex-Date Calendar</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{dividendCalendar?.totalDividends || 0} dividends</Badge>
                  <Badge className="bg-green-500/20 text-green-400">Total: ₹{dividendCalendar?.totalDividendAmount || 0}</Badge>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Symbol</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Type</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Amount</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Ex-Date</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Record</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Payment</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dividendCalendar?.dividends?.map((div, idx) => (
                      <tr key={idx} className="border-t" style={{ borderColor: 'var(--theme-border)' }}>
                        <td className="py-3 px-4 font-medium" style={{ color: 'var(--theme-text)' }}>{div.symbol}</td>
                        <td className="py-3 px-4"><Badge variant="outline">{div.dividendType}</Badge></td>
                        <td className="py-3 px-4 text-green-400 font-medium">₹{div.amount}</td>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text)' }}>{new Date(div.exDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text-secondary)' }}>{new Date(div.recordDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text-secondary)' }}>{new Date(div.paymentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-3 px-4">{getStatusBadge(div.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Board Meetings Tab */}
          <TabsContent value="meetings">
            <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>Board Meetings & AGM/EGM</h3>
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-500/20 text-purple-400">{boardMeetings?.byType?.boardMeetings?.length || 0} Board</Badge>
                  <Badge className="bg-blue-500/20 text-blue-400">{boardMeetings?.byType?.agm?.length || 0} AGM</Badge>
                  <Badge className="bg-cyan-500/20 text-cyan-400">{boardMeetings?.byType?.egm?.length || 0} EGM</Badge>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Date</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Symbol</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Company</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Type</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Purpose</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boardMeetings?.meetings?.map((meeting, idx) => (
                      <tr key={idx} className="border-t" style={{ borderColor: 'var(--theme-border)' }}>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text)' }}>{new Date(meeting.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-3 px-4 font-medium" style={{ color: 'var(--theme-text)' }}>{meeting.symbol}</td>
                        <td className="py-3 px-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{meeting.company}</td>
                        <td className="py-3 px-4">
                          <Badge className={meeting.meetingType === 'AGM' ? 'bg-blue-500/20 text-blue-400' : meeting.meetingType === 'EGM' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-purple-500/20 text-purple-400'}>
                            {meeting.meetingType}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{meeting.purpose}</td>
                        <td className="py-3 px-4">{getStatusBadge(meeting.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* IPO Tab */}
          <TabsContent value="ipo">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: 'Upcoming IPOs', value: ipoCalendar?.summary?.upcoming || 0, color: '#0A84FF' },
                  { label: 'Open IPOs', value: ipoCalendar?.summary?.open || 0, color: '#30D158' },
                  { label: 'Recently Listed', value: ipoCalendar?.summary?.listed || 0, color: '#BF5AF2' },
                  { label: 'Total Issue Size', value: `₹${((ipoCalendar?.summary?.totalIssueSize || 0) / 100).toFixed(0)}B`, color: '#FFD60A' }
                ].map((stat, idx) => (
                  <div key={idx} className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                    <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{stat.label}</div>
                    <div className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold mb-4" style={{ color: 'var(--theme-text)' }}>IPO Calendar</h3>
                <div className="space-y-4">
                  {ipoCalendar?.ipos?.map((ipo, idx) => (
                    <div key={idx} className="p-4 rounded-lg border" style={{ backgroundColor: 'var(--theme-surface-secondary)', borderColor: 'var(--theme-border)' }}>
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-bold text-lg" style={{ color: 'var(--theme-text)' }}>{ipo.name}</h4>
                          <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{ipo.symbol} • {ipo.category}</div>
                        </div>
                        {getStatusBadge(ipo.status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-3">
                        {[
                          { label: 'Issue Size', value: `₹${ipo.issueSize} Cr` },
                          { label: 'Price Band', value: `₹${ipo.priceRange}` },
                          { label: 'Lot Size', value: `${ipo.lotSize} shares` },
                          { label: 'Open', value: new Date(ipo.openDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) },
                          { label: 'Close', value: new Date(ipo.closeDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) },
                          { label: 'Listing', value: new Date(ipo.listingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }
                        ].map((item, i) => (
                          <div key={i}>
                            <div className="text-xs" style={{ color: 'var(--theme-text-secondary)' }}>{item.label}</div>
                            <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{item.value}</div>
                          </div>
                        ))}
                      </div>
                      {ipo.gmp && (
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>GMP:</span>
                          <Badge className="bg-green-500/20 text-green-400">₹{ipo.gmp}</Badge>
                        </div>
                      )}
                      {ipo.subscriptionStatus && (
                        <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                          <span>Subscription:</span>
                          <span>QIB: {ipo.subscriptionStatus.qib}x</span>
                          <span>NII: {ipo.subscriptionStatus.nii}x</span>
                          <span>Retail: {ipo.subscriptionStatus.retail}x</span>
                          <Badge variant="outline">Total: {ipo.subscriptionStatus.total}x</Badge>
                        </div>
                      )}
                      {ipo.listingPrice && (
                        <div className="flex items-center gap-4 text-sm mt-2">
                          <span style={{ color: 'var(--theme-text-secondary)' }}>Listing:</span>
                          <span className="font-medium" style={{ color: 'var(--theme-text)' }}>₹{ipo.listingPrice}</span>
                          <Badge className={ipo.listingGain >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                            {ipo.listingGain >= 0 ? '+' : ''}{ipo.listingGain}%
                          </Badge>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* F&O Expiry Tab */}
          <TabsContent value="expiry">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {fnoExpiry?.nextExpiry && (
                <div className="rounded-xl border p-4" style={{ background: 'linear-gradient(135deg, rgba(255,214,10,0.15), rgba(255,214,10,0.05))', borderColor: 'rgba(255,214,10,0.3)' }}>
                  <h3 className="font-semibold flex items-center gap-2 mb-4" style={{ color: 'var(--theme-text)' }}>
                    <TrendingUp className="h-5 w-5 text-yellow-400" /> Next Expiry
                  </h3>
                  <div className="text-2xl font-bold mb-2" style={{ color: 'var(--theme-text)' }}>
                    {new Date(fnoExpiry.nextExpiry.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={fnoExpiry.nextExpiry.type === 'Monthly' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}>
                      {fnoExpiry.nextExpiry.type}
                    </Badge>
                    <span style={{ color: 'var(--theme-text-secondary)' }}>{fnoExpiry.nextExpiry.daysUntil} days away</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {fnoExpiry.nextExpiry.contracts?.map((c, i) => (<Badge key={i} variant="outline">{c}</Badge>))}
                  </div>
                </div>
              )}
              <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold mb-4" style={{ color: 'var(--theme-text)' }}>Weekly Expiries</h3>
                <div className="space-y-2">
                  {fnoExpiry?.weeklyExpiries?.slice(0, 6).map((exp, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium" style={{ color: 'var(--theme-text)' }}>{new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        <span className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{exp.day}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(exp.status)}
                        <span className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>{exp.daysUntil}d</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Holidays Tab */}
          <TabsContent value="holidays">
            <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold" style={{ color: 'var(--theme-text)' }}>NSE/BSE Trading Holidays {holidays?.year}</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{holidays?.totalHolidays || 0} holidays</Badge>
                  <Badge className="bg-blue-500/20 text-blue-400">{holidays?.upcomingHolidays || 0} upcoming</Badge>
                </div>
              </div>
              {holidays?.nextHoliday && (
                <div className="m-4 p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, rgba(255,69,58,0.15), rgba(255,69,58,0.05))', borderColor: 'rgba(255,69,58,0.3)' }}>
                  <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Next Holiday</div>
                  <div className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>{holidays.nextHoliday.name}</div>
                  <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                    {new Date(holidays.nextHoliday.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                    <span className="ml-2">({holidays.nextHoliday.daysUntil} days away)</span>
                  </div>
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Date</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Day</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Holiday</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holidays?.holidays?.map((h, idx) => (
                      <tr key={idx} className={`border-t ${h.status === 'Past' ? 'opacity-50' : ''}`} style={{ borderColor: 'var(--theme-border)' }}>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text)' }}>{new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-3 px-4" style={{ color: 'var(--theme-text-secondary)' }}>{h.day}</td>
                        <td className="py-3 px-4 font-medium" style={{ color: 'var(--theme-text)' }}>{h.name}</td>
                        <td className="py-3 px-4">{getStatusBadge(h.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Policy Dates Tab */}
          <TabsContent value="policy">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold flex items-center gap-2 mb-4" style={{ color: 'var(--theme-text)' }}>
                  <Landmark className="h-5 w-5" /> RBI Monetary Policy
                </h3>
                {policyDates?.nextRbiMeeting && (
                  <div className="mb-4 p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, rgba(255,55,95,0.15), rgba(255,55,95,0.05))', borderColor: 'rgba(255,55,95,0.3)' }}>
                    <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Next MPC Meeting</div>
                    <div className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>{policyDates.nextRbiMeeting.title}</div>
                    <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                      {new Date(policyDates.nextRbiMeeting.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })} - {new Date(policyDates.nextRbiMeeting.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
                    </div>
                    <div className="mt-2"><Badge>Repo Rate: {policyDates.currentRepoRate}%</Badge></div>
                  </div>
                )}
                <div className="space-y-2">
                  {policyDates?.rbiMeetings?.map((meeting, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <div>
                        <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{meeting.title}</div>
                        <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                          {new Date(meeting.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - {new Date(meeting.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                      {getStatusBadge(meeting.status)}
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border p-4" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
                <h3 className="font-semibold flex items-center gap-2 mb-4" style={{ color: 'var(--theme-text)' }}>
                  <Globe className="h-5 w-5" /> US Federal Reserve FOMC
                </h3>
                {policyDates?.nextFedMeeting && (
                  <div className="mb-4 p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, rgba(10,132,255,0.15), rgba(10,132,255,0.05))', borderColor: 'rgba(10,132,255,0.3)' }}>
                    <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Next FOMC Meeting</div>
                    <div className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>{policyDates.nextFedMeeting.title}</div>
                    <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                      {new Date(policyDates.nextFedMeeting.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })} - {new Date(policyDates.nextFedMeeting.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
                    </div>
                    <div className="mt-2"><Badge>Fed Rate: {policyDates.currentFedRate}</Badge></div>
                  </div>
                )}
                <div className="space-y-2">
                  {policyDates?.fedMeetings?.map((meeting, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--theme-surface-secondary)' }}>
                      <div>
                        <div className="font-medium" style={{ color: 'var(--theme-text)' }}>{meeting.title}</div>
                        <div className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                          {new Date(meeting.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - {new Date(meeting.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </div>
                      </div>
                      {getStatusBadge(meeting.status)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
};

export default MarketCalendarPage;
