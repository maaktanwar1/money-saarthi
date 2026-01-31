import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent } from '../ui/dialog';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import {
  Search, X, TrendingUp, TrendingDown, Star, StarOff, History, 
  ArrowRight, Loader2, Building2, BarChart2
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

const QuickSearch = ({ isOpen, onClose, triggerButton = true }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [pinnedItems, setPinnedItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const userId = localStorage.getItem('userId') || 'default';

  // Fetch recently viewed and pinned on open
  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      try {
        const [recentRes, pinnedRes] = await Promise.all([
          fetch(`${API_BASE}/api/user/${userId}/recently-viewed`),
          fetch(`${API_BASE}/api/user/${userId}/pinned`)
        ]);

        if (recentRes.ok) {
          const data = await recentRes.json();
          setRecentlyViewed(data.recently_viewed?.slice(0, 5) || []);
        }

        if (pinnedRes.ok) {
          const data = await pinnedRes.json();
          setPinnedItems(data.pinned || []);
        }
      } catch (e) {
        console.error('Failed to fetch user data:', e);
      }
    };

    fetchData();
    setSearch('');
    setSelectedIndex(0);
  }, [isOpen, userId]);

  // Search stocks
  useEffect(() => {
    if (search.length < 2) {
      setResults([]);
      return;
    }

    const searchStocks = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/search/global?q=${encodeURIComponent(search)}&types=stock`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results?.filter(r => r.type === 'stock').slice(0, 10) || []);
        }
      } catch (e) {
        console.error('Search failed:', e);
      }
      setIsLoading(false);
    };

    const debounce = setTimeout(searchStocks, 250);
    return () => clearTimeout(debounce);
  }, [search]);

  // Focus input
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      const allItems = search.length >= 2 
        ? results 
        : [...pinnedItems, ...recentlyViewed];

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, allItems.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && allItems[selectedIndex]) {
        e.preventDefault();
        handleSelect(allItems[selectedIndex]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, pinnedItems, recentlyViewed, selectedIndex, search]);

  // Handle stock selection
  const handleSelect = useCallback(async (item) => {
    const symbol = item.symbol;
    
    // Track recently viewed
    try {
      await fetch(`${API_BASE}/api/user/${userId}/recently-viewed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, type: 'stock', name: item.name || item.company })
      });
    } catch (e) {
      console.error('Failed to track recently viewed:', e);
    }

    navigate(`/chart/${symbol}`);
    onClose();
  }, [navigate, onClose, userId]);

  // Toggle pin
  const handleTogglePin = useCallback(async (item, e) => {
    e.stopPropagation();
    const isPinned = pinnedItems.some(p => p.symbol === item.symbol);
    
    try {
      if (isPinned) {
        await fetch(`${API_BASE}/api/user/${userId}/pinned?symbol=${item.symbol}`, {
          method: 'DELETE'
        });
        setPinnedItems(prev => prev.filter(p => p.symbol !== item.symbol));
      } else {
        const res = await fetch(`${API_BASE}/api/user/${userId}/pinned`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ symbol: item.symbol, type: 'stock', name: item.name || item.company })
        });
        if (res.ok) {
          const data = await res.json();
          setPinnedItems(prev => [...prev, data.item]);
        }
      }
    } catch (e) {
      console.error('Failed to toggle pin:', e);
    }
  }, [userId, pinnedItems]);

  // Check if item is pinned
  const isPinned = useCallback((symbol) => {
    return pinnedItems.some(p => p.symbol === symbol);
  }, [pinnedItems]);

  const StockItem = ({ item, index, isRecent = false }) => {
    const isSelected = selectedIndex === index;
    const pinned = isPinned(item.symbol);

    return (
      <div
        className={`flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg transition-colors ${
          isSelected ? 'bg-[#5E5CE620]' : 'hover:bg-[#2C2C2E]'
        }`}
        onClick={() => handleSelect(item)}
      >
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: '#2C2C2E' }}
        >
          {isRecent ? (
            <History className="h-5 w-5" style={{ color: '#8E8E93' }} />
          ) : (
            <TrendingUp className="h-5 w-5" style={{ color: '#5E5CE6' }} />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium" style={{ color: '#FFFFFF' }}>{item.symbol}</span>
            {item.sector && (
              <Badge variant="outline" className="text-xs">{item.sector}</Badge>
            )}
          </div>
          <div className="text-sm truncate" style={{ color: '#8E8E93' }}>
            {item.name || item.company || 'Stock'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {item.price && (
            <div className="text-right">
              <div className="text-sm font-medium" style={{ color: '#FFFFFF' }}>
                ₹{item.price?.toLocaleString()}
              </div>
              {item.change !== undefined && (
                <div className={`text-xs ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {item.change >= 0 ? '+' : ''}{item.change?.toFixed(2)}%
                </div>
              )}
            </div>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => handleTogglePin(item, e)}
          >
            {pinned ? (
              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
            ) : (
              <StarOff className="h-4 w-4" style={{ color: '#8E8E93' }} />
            )}
          </Button>
          
          <ArrowRight className="h-4 w-4" style={{ color: '#8E8E93' }} />
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Trigger Button */}
      {triggerButton && (
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => onClose ? null : null}
          style={{ 
            backgroundColor: '#2C2C2E',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#8E8E93'
          }}
        >
          <Search className="h-4 w-4" />
          <span>Search stocks...</span>
          <Badge variant="outline" className="ml-2 text-xs">⌘K</Badge>
        </Button>
      )}

      {/* Search Dialog */}
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent 
          className="overflow-hidden p-0 max-w-xl"
          style={{ 
            backgroundColor: '#1C1C1E',
            border: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          {/* Search Input */}
          <div 
            className="flex items-center gap-3 px-4 py-4 border-b"
            style={{ borderColor: 'rgba(255,255,255,0.1)' }}
          >
            <Search className="h-5 w-5" style={{ color: '#8E8E93' }} />
            <Input
              ref={inputRef}
              placeholder="Search stocks by name or symbol..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedIndex(0);
              }}
              className="flex-1 border-0 bg-transparent text-white focus-visible:ring-0 text-base"
            />
            {isLoading && <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#5E5CE6' }} />}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" style={{ color: '#8E8E93' }} />
            </Button>
          </div>

          {/* Results */}
          <ScrollArea className="max-h-[400px]" ref={resultsRef}>
            <div className="p-2">
              {/* Search Results */}
              {search.length >= 2 && (
                <>
                  {results.length > 0 ? (
                    <div className="space-y-1">
                      {results.map((result, i) => (
                        <StockItem key={result.symbol} item={result} index={i} />
                      ))}
                    </div>
                  ) : !isLoading && (
                    <div className="py-8 text-center" style={{ color: '#8E8E93' }}>
                      <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No stocks found for "{search}"</p>
                    </div>
                  )}
                </>
              )}

              {/* Initial State - Pinned & Recent */}
              {search.length < 2 && (
                <>
                  {/* Pinned Stocks */}
                  {pinnedItems.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 px-4 py-2">
                        <Star className="h-4 w-4 text-yellow-400" />
                        <span className="text-sm font-medium" style={{ color: '#8E8E93' }}>
                          Pinned Favorites
                        </span>
                      </div>
                      <div className="space-y-1">
                        {pinnedItems.map((item, i) => (
                          <StockItem key={item.symbol} item={item} index={i} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recently Viewed */}
                  {recentlyViewed.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 px-4 py-2">
                        <History className="h-4 w-4" style={{ color: '#8E8E93' }} />
                        <span className="text-sm font-medium" style={{ color: '#8E8E93' }}>
                          Recently Viewed
                        </span>
                      </div>
                      <div className="space-y-1">
                        {recentlyViewed.map((item, i) => (
                          <StockItem 
                            key={item.symbol} 
                            item={item} 
                            index={pinnedItems.length + i}
                            isRecent 
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Empty State */}
                  {pinnedItems.length === 0 && recentlyViewed.length === 0 && (
                    <div className="py-8 text-center" style={{ color: '#8E8E93' }}>
                      <BarChart2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="mb-1">Start typing to search stocks</p>
                      <p className="text-xs">Search by company name or symbol</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </ScrollArea>

          {/* Footer */}
          <div 
            className="flex items-center justify-between px-4 py-3 border-t"
            style={{ borderColor: 'rgba(255,255,255,0.1)' }}
          >
            <div className="flex items-center gap-4 text-xs" style={{ color: '#8E8E93' }}>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: '#2C2C2E' }}>↑↓</kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: '#2C2C2E' }}>↵</kbd>
                Open Chart
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: '#2C2C2E' }}>⌘+↵</kbd>
                Pin/Unpin
              </span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Hook for quick search
export const useQuickSearch = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Cmd+P or Ctrl+P for quick search (alternative to command palette)
      if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
        e.preventDefault();
        setIsOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return { isOpen, setIsOpen, openSearch: () => setIsOpen(true), closeSearch: () => setIsOpen(false) };
};

export default QuickSearch;
