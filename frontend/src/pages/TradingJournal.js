import { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Plus, Edit2, Trash2, TrendingUp, TrendingDown, Calendar, Target, AlertCircle, CheckCircle, Filter, BarChart3 } from 'lucide-react';
import PageLayout from '../components/PageLayout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

export default function TradingJournal() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTrade, setEditingTrade] = useState(null);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    symbol: '',
    tradeType: 'long',
    segment: 'equity',
    entryPrice: '',
    exitPrice: '',
    quantity: '',
    entryDate: new Date().toISOString().split('T')[0],
    exitDate: '',
    stopLoss: '',
    target: '',
    strategy: '',
    notes: '',
    emotion: 'neutral',
    status: 'open'
  });

  useEffect(() => {
    fetchTrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (trades.length > 0) {
      calculateStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trades]);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/trading-journal`, { withCredentials: true });
      setTrades(response.data || []);
    } catch (error) {
      console.error('Error fetching trades:', error);
      // Use local storage as fallback
      const localTrades = JSON.parse(localStorage.getItem('tradingJournal') || '[]');
      setTrades(localTrades);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const closedTrades = trades.filter(t => t.status === 'closed' && t.exitPrice);
    if (closedTrades.length === 0) {
      setStats(null);
      return;
    }

    const results = closedTrades.map(t => {
      const pnl = t.tradeType === 'long'
        ? (t.exitPrice - t.entryPrice) * t.quantity
        : (t.entryPrice - t.exitPrice) * t.quantity;
      return { ...t, pnl };
    });

    const winners = results.filter(r => r.pnl > 0);
    const losers = results.filter(r => r.pnl < 0);
    
    const totalPnL = results.reduce((sum, r) => sum + r.pnl, 0);
    const avgWin = winners.length > 0 ? winners.reduce((sum, r) => sum + r.pnl, 0) / winners.length : 0;
    const avgLoss = losers.length > 0 ? Math.abs(losers.reduce((sum, r) => sum + r.pnl, 0) / losers.length) : 0;
    const winRate = ((winners.length / closedTrades.length) * 100).toFixed(1);
    const profitFactor = avgLoss > 0 ? (avgWin / avgLoss).toFixed(2) : 0;
    const biggestWin = Math.max(...results.map(r => r.pnl), 0);
    const biggestLoss = Math.min(...results.map(r => r.pnl), 0);

    setStats({
      totalTrades: closedTrades.length,
      winners: winners.length,
      losers: losers.length,
      winRate,
      totalPnL,
      avgWin,
      avgLoss,
      profitFactor,
      biggestWin,
      biggestLoss
    });
  };

  const saveTrade = async () => {
    const trade = {
      ...formData,
      id: editingTrade?.id || Date.now(),
      entryPrice: parseFloat(formData.entryPrice),
      exitPrice: formData.exitPrice ? parseFloat(formData.exitPrice) : null,
      quantity: parseInt(formData.quantity),
      stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : null,
      target: formData.target ? parseFloat(formData.target) : null,
      createdAt: editingTrade?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      if (editingTrade) {
        await axios.put(`${API}/trading-journal/${editingTrade.id}`, trade, { withCredentials: true });
      } else {
        await axios.post(`${API}/trading-journal`, trade, { withCredentials: true });
      }
      fetchTrades();
    } catch (error) {
      // Save to local storage as fallback
      let localTrades = JSON.parse(localStorage.getItem('tradingJournal') || '[]');
      if (editingTrade) {
        localTrades = localTrades.map(t => t.id === editingTrade.id ? trade : t);
      } else {
        localTrades.push(trade);
      }
      localStorage.setItem('tradingJournal', JSON.stringify(localTrades));
      setTrades(localTrades);
    }

    resetForm();
  };

  const deleteTrade = async (id) => {
    if (!window.confirm('Are you sure you want to delete this trade?')) return;
    
    try {
      await axios.delete(`${API}/trading-journal/${id}`, { withCredentials: true });
      fetchTrades();
    } catch (error) {
      let localTrades = JSON.parse(localStorage.getItem('tradingJournal') || '[]');
      localTrades = localTrades.filter(t => t.id !== id);
      localStorage.setItem('tradingJournal', JSON.stringify(localTrades));
      setTrades(localTrades);
    }
  };

  const resetForm = () => {
    setFormData({
      symbol: '',
      tradeType: 'long',
      segment: 'equity',
      entryPrice: '',
      exitPrice: '',
      quantity: '',
      entryDate: new Date().toISOString().split('T')[0],
      exitDate: '',
      stopLoss: '',
      target: '',
      strategy: '',
      notes: '',
      emotion: 'neutral',
      status: 'open'
    });
    setShowForm(false);
    setEditingTrade(null);
  };

  const editTrade = (trade) => {
    setFormData({
      ...trade,
      entryDate: trade.entryDate?.split('T')[0] || '',
      exitDate: trade.exitDate?.split('T')[0] || ''
    });
    setEditingTrade(trade);
    setShowForm(true);
  };

  const filteredTrades = trades.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'open') return t.status === 'open';
    if (filter === 'closed') return t.status === 'closed';
    if (filter === 'winners') {
      const pnl = t.tradeType === 'long'
        ? (t.exitPrice - t.entryPrice) * t.quantity
        : (t.entryPrice - t.exitPrice) * t.quantity;
      return t.status === 'closed' && pnl > 0;
    }
    if (filter === 'losers') {
      const pnl = t.tradeType === 'long'
        ? (t.exitPrice - t.entryPrice) * t.quantity
        : (t.entryPrice - t.exitPrice) * t.quantity;
      return t.status === 'closed' && pnl < 0;
    }
    return true;
  });

  const getEmotionEmoji = (emotion) => {
    const emotions = {
      confident: '😎',
      fearful: '😰',
      greedy: '🤑',
      neutral: '😐',
      fomo: '😤',
      revenge: '😡'
    };
    return emotions[emotion] || '😐';
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
              <BookOpen className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Trading Journal</h1>
              <p className="text-gray-400 text-sm">Record, analyze and improve your trades</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Trade
          </button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">Total Trades</p>
              <p className="text-2xl font-bold">{stats.totalTrades}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">Win Rate</p>
              <p className={`text-2xl font-bold ${parseFloat(stats.winRate) >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.winRate}%
              </p>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">Total P&L</p>
              <p className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.totalPnL >= 0 ? '+' : ''}₹{stats.totalPnL.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">Profit Factor</p>
              <p className={`text-2xl font-bold ${parseFloat(stats.profitFactor) >= 1 ? 'text-green-400' : 'text-red-400'}`}>
                {stats.profitFactor}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">Avg Win</p>
              <p className="text-2xl font-bold text-green-400">₹{stats.avgWin.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/10 bg-white/5">
              <p className="text-sm text-gray-400">Avg Loss</p>
              <p className="text-2xl font-bold text-red-400">₹{stats.avgLoss.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['all', 'open', 'closed', 'winners', 'losers'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                filter === f
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/30'
              }`}
            >
              {f === 'all' && '📊 All Trades'}
              {f === 'open' && '🔓 Open'}
              {f === 'closed' && '🔒 Closed'}
              {f === 'winners' && '✅ Winners'}
              {f === 'losers' && '❌ Losers'}
            </button>
          ))}
        </div>

        {/* Trade Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 p-6" style={{ backgroundColor: 'var(--theme-card-bg, #1a1a2e)' }}>
              <h2 className="text-xl font-bold mb-6">{editingTrade ? 'Edit Trade' : 'Add New Trade'}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Symbol */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Symbol</label>
                  <input
                    type="text"
                    value={formData.symbol}
                    onChange={(e) => setFormData({...formData, symbol: e.target.value.toUpperCase()})}
                    placeholder="RELIANCE, NIFTY, etc."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Segment */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Segment</label>
                  <select
                    value={formData.segment}
                    onChange={(e) => setFormData({...formData, segment: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  >
                    <option value="equity">Equity</option>
                    <option value="futures">Futures</option>
                    <option value="options">Options</option>
                    <option value="crypto">Crypto</option>
                  </select>
                </div>

                {/* Trade Type */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Direction</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFormData({...formData, tradeType: 'long'})}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                        formData.tradeType === 'long' ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      Long
                    </button>
                    <button
                      onClick={() => setFormData({...formData, tradeType: 'short'})}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                        formData.tradeType === 'short' ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      Short
                    </button>
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Status</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFormData({...formData, status: 'open'})}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                        formData.status === 'open' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      Open
                    </button>
                    <button
                      onClick={() => setFormData({...formData, status: 'closed'})}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                        formData.status === 'closed' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      Closed
                    </button>
                  </div>
                </div>

                {/* Entry Price */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Entry Price (₹)</label>
                  <input
                    type="number"
                    value={formData.entryPrice}
                    onChange={(e) => setFormData({...formData, entryPrice: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Exit Price */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Exit Price (₹)</label>
                  <input
                    type="number"
                    value={formData.exitPrice}
                    onChange={(e) => setFormData({...formData, exitPrice: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Quantity</label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Entry Date */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Entry Date</label>
                  <input
                    type="date"
                    value={formData.entryDate}
                    onChange={(e) => setFormData({...formData, entryDate: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Stop Loss */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Stop Loss (₹)</label>
                  <input
                    type="number"
                    value={formData.stopLoss}
                    onChange={(e) => setFormData({...formData, stopLoss: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Target */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Target (₹)</label>
                  <input
                    type="number"
                    value={formData.target}
                    onChange={(e) => setFormData({...formData, target: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Strategy */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Strategy</label>
                  <input
                    type="text"
                    value={formData.strategy}
                    onChange={(e) => setFormData({...formData, strategy: e.target.value})}
                    placeholder="Breakout, Reversal, etc."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>

                {/* Emotion */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-400">Emotion During Trade</label>
                  <select
                    value={formData.emotion}
                    onChange={(e) => setFormData({...formData, emotion: e.target.value})}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  >
                    <option value="confident">😎 Confident</option>
                    <option value="neutral">😐 Neutral</option>
                    <option value="fearful">😰 Fearful</option>
                    <option value="greedy">🤑 Greedy</option>
                    <option value="fomo">😤 FOMO</option>
                    <option value="revenge">😡 Revenge</option>
                  </select>
                </div>

                {/* Notes */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-gray-400">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="What did you learn from this trade?"
                    rows={3}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white resize-none"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={saveTrade}
                  className="flex-1 py-3 rounded-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                >
                  {editingTrade ? 'Update Trade' : 'Save Trade'}
                </button>
                <button
                  onClick={resetForm}
                  className="px-6 py-3 rounded-xl font-bold bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Trades List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading trades...</div>
          ) : filteredTrades.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-400">No trades recorded yet</h3>
              <p className="text-sm text-gray-500 mt-2">Start adding your trades to track your performance</p>
            </div>
          ) : (
            filteredTrades.map(trade => {
              const pnl = trade.status === 'closed' && trade.exitPrice
                ? (trade.tradeType === 'long'
                    ? (trade.exitPrice - trade.entryPrice) * trade.quantity
                    : (trade.entryPrice - trade.exitPrice) * trade.quantity)
                : null;
              const pnlPercent = pnl !== null
                ? ((pnl / (trade.entryPrice * trade.quantity)) * 100).toFixed(2)
                : null;

              return (
                <div
                  key={trade.id}
                  className="p-5 rounded-2xl border border-white/10 hover:border-white/20 transition-all"
                  style={{ backgroundColor: 'var(--theme-card-bg, rgba(255, 255, 255, 0.08))' }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        trade.tradeType === 'long' ? 'bg-green-500/20' : 'bg-red-500/20'
                      }`}>
                        {trade.tradeType === 'long' 
                          ? <TrendingUp className="w-5 h-5 text-green-400" />
                          : <TrendingDown className="w-5 h-5 text-red-400" />
                        }
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{trade.symbol}</h3>
                        <p className="text-sm text-gray-400">
                          {trade.segment} • {trade.tradeType.toUpperCase()} • {trade.quantity} qty
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        trade.status === 'open' 
                          ? 'bg-blue-500/20 text-blue-400' 
                          : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {trade.status}
                      </span>
                      <span className="text-2xl">{getEmotionEmoji(trade.emotion)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500">Entry</p>
                      <p className="font-medium">₹{trade.entryPrice}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Exit</p>
                      <p className="font-medium">{trade.exitPrice ? `₹${trade.exitPrice}` : '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">SL / Target</p>
                      <p className="font-medium">
                        <span className="text-red-400">{trade.stopLoss || '-'}</span>
                        {' / '}
                        <span className="text-green-400">{trade.target || '-'}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">P&L</p>
                      {pnl !== null ? (
                        <p className={`font-bold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {pnl >= 0 ? '+' : ''}₹{pnl.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          <span className="text-xs ml-1">({pnlPercent}%)</span>
                        </p>
                      ) : (
                        <p className="text-gray-500">-</p>
                      )}
                    </div>
                  </div>

                  {trade.strategy && (
                    <p className="text-sm text-gray-400 mb-2">
                      <span className="text-purple-400">Strategy:</span> {trade.strategy}
                    </p>
                  )}

                  {trade.notes && (
                    <p className="text-sm text-gray-500 italic mb-3">"{trade.notes}"</p>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <p className="text-xs text-gray-500">
                      📅 {new Date(trade.entryDate).toLocaleDateString('en-IN')}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => editTrade(trade)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <Edit2 className="w-4 h-4 text-gray-400" />
                      </button>
                      <button
                        onClick={() => deleteTrade(trade.id)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </PageLayout>
  );
}
