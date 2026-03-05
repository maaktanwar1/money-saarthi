import React, { useState, useEffect, useMemo, useCallback } from 'react';
import SEO from '../components/SEO';
import { getSeoConfig } from '../lib/seoConfig';
import { PageLayout, PageHeader, Section } from '../components/PageLayout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Tabs } from '../components/ui';
import { formatINR } from '../lib/utils';
import { Trash2 } from 'lucide-react';

const STORAGE_KEY = 'ms_trading_journal';

const loadTrades = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
};

const saveTrades = (trades) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
};

const EMPTY_FORM = { date: '', symbol: '', type: 'BUY', entry: '', exit: '', qty: '', notes: '' };

// Trading Journal Page — localStorage-backed, zero mock data
export default function TradingJournal() {
  const [activeTab, setActiveTab] = useState('trades');
  const [trades, setTrades] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  useEffect(() => { setTrades(loadTrades()); }, []);

  // Derived stats from real trades
  const stats = useMemo(() => {
    if (trades.length === 0) return null;
    const wins = trades.filter(t => t.pnl > 0);
    const losses = trades.filter(t => t.pnl < 0);
    const totalPnL = trades.reduce((s, t) => s + t.pnl, 0);
    const avgWin = wins.length > 0 ? Math.round(wins.reduce((s, t) => s + t.pnl, 0) / wins.length) : 0;
    const avgLoss = losses.length > 0 ? Math.round(losses.reduce((s, t) => s + t.pnl, 0) / losses.length) : 0;
    const grossWins = wins.reduce((s, t) => s + t.pnl, 0);
    const grossLosses = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
    return {
      totalTrades: trades.length,
      winRate: trades.length > 0 ? ((wins.length / trades.length) * 100).toFixed(1) : 0,
      avgWin,
      avgLoss,
      profitFactor: grossLosses > 0 ? (grossWins / grossLosses).toFixed(2) : grossWins > 0 ? '\u221E' : '0',
      totalPnL,
    };
  }, [trades]);

  const handleSave = useCallback(() => {
    setFormError('');
    if (!form.date || !form.symbol || !form.entry || !form.qty) {
      setFormError('Please fill date, symbol, entry price and quantity.');
      return;
    }
    const entry = parseFloat(form.entry);
    const exit = form.exit ? parseFloat(form.exit) : null;
    const qty = parseInt(form.qty, 10);
    if (isNaN(entry) || isNaN(qty) || qty <= 0) {
      setFormError('Entry and quantity must be valid numbers.');
      return;
    }
    const pnl = exit !== null
      ? (form.type === 'BUY' ? (exit - entry) * qty : (entry - exit) * qty)
      : 0;
    const newTrade = {
      id: Date.now(),
      date: form.date,
      symbol: form.symbol.toUpperCase(),
      type: form.type,
      entry,
      exit,
      qty,
      pnl: Math.round(pnl),
      notes: form.notes,
    };
    const updated = [newTrade, ...trades];
    setTrades(updated);
    saveTrades(updated);
    setForm(EMPTY_FORM);
    setActiveTab('trades');
  }, [form, trades]);

  const handleDelete = useCallback((id) => {
    const updated = trades.filter(t => t.id !== id);
    setTrades(updated);
    saveTrades(updated);
  }, [trades]);

  // Day-of-week analysis from real trades
  const dayAnalysis = useMemo(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const grouped = {};
    trades.forEach(t => {
      const d = new Date(t.date);
      const dayName = days[d.getDay()];
      if (!grouped[dayName]) grouped[dayName] = { wins: 0, total: 0 };
      grouped[dayName].total++;
      if (t.pnl > 0) grouped[dayName].wins++;
    });
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
      .map(day => ({
        day,
        winRate: grouped[day] ? Math.round((grouped[day].wins / grouped[day].total) * 100) : null,
        trades: grouped[day]?.total || 0,
      }));
  }, [trades]);

  return (
    <PageLayout>
      <SEO {...getSeoConfig('/journal')} path="/journal" />
      <PageHeader
        title="Trading Journal"
        description="Track, analyze, and improve your trading performance"
      />

      {/* Stats Overview — derived from real trades */}
      <Section>
        {stats ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            <Card className="p-4 text-center">
              <h2 className="text-xl font-bold text-primary font-mono">{stats.totalTrades}</h2>
              <span className="text-xs text-muted">Total Trades</span>
            </Card>
            <Card className="p-4 text-center">
              <h2 className="text-xl font-bold text-emerald-500 font-mono">{stats.winRate}%</h2>
              <span className="text-xs text-muted">Win Rate</span>
            </Card>
            <Card className="p-4 text-center">
              <h2 className="text-xl font-bold text-emerald-500 font-mono">{formatINR(stats.avgWin)}</h2>
              <span className="text-xs text-muted">Avg Win</span>
            </Card>
            <Card className="p-4 text-center">
              <h2 className="text-xl font-bold text-red-500 font-mono">{formatINR(stats.avgLoss)}</h2>
              <span className="text-xs text-muted">Avg Loss</span>
            </Card>
            <Card className="p-4 text-center">
              <h2 className="text-xl font-bold text-primary font-mono">{stats.profitFactor}</h2>
              <span className="text-xs text-muted">Profit Factor</span>
            </Card>
            <Card className="p-4 text-center">
              <h2 className={`text-xl font-bold font-mono ${stats.totalPnL >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {formatINR(stats.totalPnL)}
              </h2>
              <span className="text-xs text-muted">Total P&L</span>
            </Card>
          </div>
        ) : (
          <Card className="p-8 text-center mb-6">
            <p className="text-sm text-secondary mb-3">No trades logged yet.</p>
            <Button onClick={() => setActiveTab('add')}>Log Your First Trade</Button>
          </Card>
        )}

        {/* Tabs */}
        <Tabs
          tabs={[
            { id: 'trades', label: `Recent Trades (${trades.length})` },
            { id: 'add', label: '+ Add Trade' },
            { id: 'analysis', label: 'Analysis' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Trades Table */}
        {activeTab === 'trades' && (
          <Card className="mt-4">
            <CardContent className="p-0">
              {trades.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-secondary">
                    No trades yet. Click "+ Add Trade" to log your first trade.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Symbol</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Type</th>
                        <th className="text-right px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Entry</th>
                        <th className="text-right px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Exit</th>
                        <th className="text-right px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Qty</th>
                        <th className="text-right px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">P&L</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-muted uppercase tracking-wider">Notes</th>
                        <th className="w-10 px-2 py-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {trades.map(trade => (
                        <tr key={trade.id} className="border-b border-border/50 hover:bg-white/[0.02] transition-colors">
                          <td className="px-4 py-3 text-secondary">{trade.date}</td>
                          <td className="px-4 py-3 font-medium text-primary">{trade.symbol}</td>
                          <td className="px-4 py-3">
                            <Badge variant={trade.type === 'BUY' ? 'success' : 'error'}>
                              {trade.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-secondary">{formatINR(trade.entry)}</td>
                          <td className="px-4 py-3 text-right font-mono text-secondary">{trade.exit !== null ? formatINR(trade.exit) : '\u2014'}</td>
                          <td className="px-4 py-3 text-right font-mono text-secondary">{trade.qty}</td>
                          <td className={`px-4 py-3 text-right font-mono font-medium ${trade.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {trade.exit !== null ? formatINR(trade.pnl) : 'Open'}
                          </td>
                          <td className="px-4 py-3 max-w-[200px] truncate text-muted">{trade.notes}</td>
                          <td className="px-2 py-3">
                            <button
                              onClick={() => handleDelete(trade.id)}
                              title="Delete trade"
                              className="p-2 rounded-lg hover:bg-white/5 transition-colors text-muted hover:text-red-500"
                            >
                              <Trash2 style={{ width: 16, height: 16 }} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Add Trade Form — fully functional */}
        {activeTab === 'add' && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Add New Trade</CardTitle>
            </CardHeader>
            <CardContent>
              {formError && (
                <div className="rounded-lg px-4 py-3 text-sm bg-red-500/10 text-red-400 border border-red-500/20 mb-4">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-secondary mb-2">Date *</p>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-2">Symbol *</p>
                  <input
                    type="text"
                    placeholder="e.g. NIFTY 22500 CE"
                    value={form.symbol}
                    onChange={(e) => setForm(f => ({ ...f, symbol: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-2">Type</p>
                  <select
                    value={form.type}
                    onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <p className="text-sm text-secondary mb-2">Entry Price *</p>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={form.entry}
                    onChange={(e) => setForm(f => ({ ...f, entry: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-2">Exit Price (leave blank if open)</p>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={form.exit}
                    onChange={(e) => setForm(f => ({ ...f, exit: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-2">Quantity *</p>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.qty}
                    onChange={(e) => setForm(f => ({ ...f, qty: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                  <p className="text-sm text-secondary mb-2">Notes</p>
                  <textarea
                    rows={3}
                    placeholder="Trade rationale, observations, lessons learned..."
                    value={form.notes}
                    onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none"
                  />
                </div>
              </div>
              <div className="mt-4">
                <Button onClick={handleSave}>Save Trade</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analysis — derived from real trades only */}
        {activeTab === 'analysis' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Win Rate by Day</CardTitle>
              </CardHeader>
              <CardContent>
                {trades.length < 3 ? (
                  <p className="text-sm text-secondary">
                    Log at least 3 trades to see day-wise analysis.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {dayAnalysis.map(({ day, winRate, trades: count }) => (
                      <div key={day} className="flex items-center justify-between">
                        <p className="text-sm text-primary">{day}</p>
                        {count > 0 ? (
                          <div className="flex items-center gap-2">
                            <div className="w-32 h-2 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className={`h-full ${winRate > 50 ? 'bg-emerald-500' : 'bg-red-500'}`}
                                style={{ width: `${winRate}%` }}
                              />
                            </div>
                            <span className="text-sm text-secondary w-16 text-right font-mono">
                              {winRate}% ({count})
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted">No trades</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Symbols</CardTitle>
              </CardHeader>
              <CardContent>
                {trades.length < 3 ? (
                  <p className="text-sm text-secondary">
                    Log more trades to see symbol-level analysis.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {(() => {
                      const grouped = {};
                      trades.forEach(t => {
                        if (!grouped[t.symbol]) grouped[t.symbol] = { pnl: 0, count: 0, wins: 0 };
                        grouped[t.symbol].pnl += t.pnl;
                        grouped[t.symbol].count++;
                        if (t.pnl > 0) grouped[t.symbol].wins++;
                      });
                      return Object.entries(grouped)
                        .sort((a, b) => b[1].pnl - a[1].pnl)
                        .slice(0, 5)
                        .map(([symbol, data]) => (
                          <div
                            key={symbol}
                            className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]"
                          >
                            <div>
                              <p className="text-sm font-medium text-primary">{symbol}</p>
                              <span className="text-xs text-muted">
                                {data.count} trades &mdash; {Math.round((data.wins / data.count) * 100)}% win
                              </span>
                            </div>
                            <span className={`font-semibold font-mono ${data.pnl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                              {formatINR(data.pnl)}
                            </span>
                          </div>
                        ));
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </Section>
    </PageLayout>
  );
}
