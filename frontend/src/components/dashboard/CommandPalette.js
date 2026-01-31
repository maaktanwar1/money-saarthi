import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator } from '../ui/command';
import { Dialog, DialogContent } from '../ui/dialog';
import { Badge } from '../ui/badge';
import {
  Search, Home, LineChart, BarChart2, Newspaper, Calendar, Bell, Settings,
  Star, TrendingUp, TrendingDown, Layers, Activity, BookOpen, Calculator,
  Target, Grid3X3, FileText, Users, PieChart, Zap, History, ArrowRight,
  Command as CommandIcon, Globe, Bitcoin, DollarSign, RefreshCw
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';

// Icon mapping
const ICON_MAP = {
  Home, LineChart, BarChart2, Newspaper, Calendar, Bell, Settings,
  Star, TrendingUp, TrendingDown, Layers, Activity, BookOpen, Calculator,
  Target, Grid3X3, FileText, Users, PieChart, Zap, History, ArrowRight,
  Search, Globe, Bitcoin, DollarSign, RefreshCw
};

const CommandPalette = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [actions, setActions] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [pinnedItems, setPinnedItems] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef(null);
  const userId = localStorage.getItem('userId') || 'default';

  // Fetch command palette data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch actions
        const actionsRes = await fetch(`${API_BASE}/api/dashboard/command-palette`);
        if (actionsRes.ok) {
          const data = await actionsRes.json();
          setActions(data.actions || []);
        }

        // Fetch recently viewed
        const recentRes = await fetch(`${API_BASE}/api/user/${userId}/recently-viewed`);
        if (recentRes.ok) {
          const data = await recentRes.json();
          setRecentlyViewed(data.recently_viewed?.slice(0, 5) || []);
        }

        // Fetch pinned items
        const pinnedRes = await fetch(`${API_BASE}/api/user/${userId}/pinned`);
        if (pinnedRes.ok) {
          const data = await pinnedRes.json();
          setPinnedItems(data.pinned?.slice(0, 5) || []);
        }
      } catch (e) {
        console.error('Failed to fetch command palette data:', e);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen, userId]);

  // Global search
  useEffect(() => {
    const performSearch = async () => {
      if (search.length < 2) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const res = await fetch(`${API_BASE}/api/search/global?q=${encodeURIComponent(search)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch (e) {
        console.error('Search failed:', e);
      }
      setIsSearching(false);
    };

    const debounce = setTimeout(performSearch, 300);
    return () => clearTimeout(debounce);
  }, [search]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Execute action
  const executeAction = useCallback((action) => {
    if (action.type === 'navigation') {
      navigate(action.path);
    } else if (action.type === 'command') {
      // Execute command
      console.log('Execute command:', action.command);
    } else if (action.type === 'stock') {
      navigate(`/chart/${action.symbol}`);
    }
    onClose();
    setSearch('');
  }, [navigate, onClose]);

  // Handle stock selection
  const handleStockSelect = useCallback(async (symbol) => {
    // Track recently viewed
    try {
      await fetch(`${API_BASE}/api/user/${userId}/recently-viewed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, type: 'stock' })
      });
    } catch (e) {
      console.error('Failed to track recently viewed:', e);
    }
    
    navigate(`/chart/${symbol}`);
    onClose();
    setSearch('');
  }, [navigate, onClose, userId]);

  // Group actions by category
  const groupedActions = useMemo(() => {
    const groups = {};
    actions.forEach(action => {
      const category = action.category || 'Other';
      if (!groups[category]) groups[category] = [];
      groups[category].push(action);
    });
    return groups;
  }, [actions]);

  // Filter actions based on search
  const filteredActions = useMemo(() => {
    if (search.length < 1) return groupedActions;
    
    const filtered = {};
    Object.entries(groupedActions).forEach(([category, items]) => {
      const matching = items.filter(item =>
        item.name?.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.keywords?.some(k => k.toLowerCase().includes(search.toLowerCase()))
      );
      if (matching.length > 0) {
        filtered[category] = matching;
      }
    });
    return filtered;
  }, [groupedActions, search]);

  const getIcon = (iconName) => {
    return ICON_MAP[iconName] || Search;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="overflow-hidden p-0 shadow-lg max-w-2xl"
        style={{ 
          backgroundColor: '#1C1C1E',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <Command className="rounded-lg border-0" style={{ backgroundColor: 'transparent' }}>
          <div className="flex items-center border-b px-3" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
            <Search className="mr-2 h-4 w-4 shrink-0" style={{ color: '#8E8E93' }} />
            <input
              ref={inputRef}
              placeholder="Search commands, stocks, pages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex h-14 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ color: '#FFFFFF' }}
            />
            <Badge variant="outline" className="ml-2 text-xs px-2" style={{ color: '#8E8E93' }}>
              ESC
            </Badge>
          </div>
          
          <CommandList className="max-h-[400px] overflow-y-auto p-2">
            {isSearching && (
              <div className="py-6 text-center text-sm" style={{ color: '#8E8E93' }}>
                Searching...
              </div>
            )}

            {/* Search Results */}
            {searchResults.length > 0 && (
              <CommandGroup heading="Search Results" style={{ color: '#8E8E93' }}>
                {searchResults.map((result, i) => {
                  const Icon = result.type === 'stock' ? TrendingUp : 
                               result.type === 'page' ? FileText : Search;
                  return (
                    <CommandItem
                      key={`search-${i}`}
                      onSelect={() => {
                        if (result.type === 'stock') {
                          handleStockSelect(result.symbol);
                        } else if (result.path) {
                          navigate(result.path);
                          onClose();
                        }
                      }}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg hover:bg-[#2C2C2E]"
                    >
                      <Icon className="h-4 w-4" style={{ color: '#5E5CE6' }} />
                      <div className="flex-1">
                        <div className="text-sm" style={{ color: '#FFFFFF' }}>{result.name}</div>
                        {result.description && (
                          <div className="text-xs" style={{ color: '#8E8E93' }}>{result.description}</div>
                        )}
                      </div>
                      <Badge variant="outline" className="text-xs">{result.type}</Badge>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}

            {/* Pinned Items */}
            {pinnedItems.length > 0 && search.length < 1 && (
              <CommandGroup heading="Pinned" style={{ color: '#8E8E93' }}>
                {pinnedItems.map((item, i) => (
                  <CommandItem
                    key={`pinned-${i}`}
                    onSelect={() => handleStockSelect(item.symbol)}
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg hover:bg-[#2C2C2E]"
                  >
                    <Star className="h-4 w-4 text-yellow-400" />
                    <div className="flex-1">
                      <div className="text-sm" style={{ color: '#FFFFFF' }}>{item.symbol}</div>
                      <div className="text-xs" style={{ color: '#8E8E93' }}>{item.name}</div>
                    </div>
                    <ArrowRight className="h-4 w-4" style={{ color: '#8E8E93' }} />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && search.length < 1 && (
              <CommandGroup heading="Recently Viewed" style={{ color: '#8E8E93' }}>
                {recentlyViewed.map((item, i) => (
                  <CommandItem
                    key={`recent-${i}`}
                    onSelect={() => handleStockSelect(item.symbol)}
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg hover:bg-[#2C2C2E]"
                  >
                    <History className="h-4 w-4" style={{ color: '#5E5CE6' }} />
                    <div className="flex-1">
                      <div className="text-sm" style={{ color: '#FFFFFF' }}>{item.symbol}</div>
                      <div className="text-xs" style={{ color: '#8E8E93' }}>
                        Viewed {item.viewed_at ? new Date(item.viewed_at).toLocaleDateString() : 'recently'}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" style={{ color: '#8E8E93' }} />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            <CommandSeparator style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />

            {/* Quick Actions */}
            {Object.entries(filteredActions).map(([category, items]) => (
              <CommandGroup key={category} heading={category} style={{ color: '#8E8E93' }}>
                {items.map((action, i) => {
                  const Icon = getIcon(action.icon);
                  return (
                    <CommandItem
                      key={`action-${category}-${i}`}
                      onSelect={() => executeAction(action)}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg hover:bg-[#2C2C2E]"
                    >
                      <Icon className="h-4 w-4" style={{ color: '#5E5CE6' }} />
                      <div className="flex-1">
                        <div className="text-sm" style={{ color: '#FFFFFF' }}>{action.name}</div>
                        {action.description && (
                          <div className="text-xs" style={{ color: '#8E8E93' }}>{action.description}</div>
                        )}
                      </div>
                      {action.shortcut && (
                        <Badge variant="outline" className="text-xs px-2" style={{ color: '#8E8E93' }}>
                          {action.shortcut}
                        </Badge>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}

            {Object.keys(filteredActions).length === 0 && searchResults.length === 0 && !isSearching && search.length > 0 && (
              <CommandEmpty className="py-6 text-center text-sm" style={{ color: '#8E8E93' }}>
                No results found for "{search}"
              </CommandEmpty>
            )}
          </CommandList>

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
                Select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: '#2C2C2E' }}>Esc</kbd>
                Close
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs" style={{ color: '#5E5CE6' }}>
              <CommandIcon className="h-3 w-3" />
              <span>Command Palette</span>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

// Keyboard shortcuts hook
export const useCommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Cmd+K or Ctrl+K to open command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      
      // Escape to close
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return { isOpen, setIsOpen, openPalette: () => setIsOpen(true), closePalette: () => setIsOpen(false) };
};

// Global keyboard shortcuts
export const useGlobalShortcuts = (navigate) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const shortcuts = {
        'g+h': '/',
        'g+d': '/dashboard',
        'g+w': '/watchlist',
        'g+c': '/chart/NIFTY',
        'g+n': '/news-dashboard',
        'g+o': '/oi-analytics',
        'g+a': '/alerts',
        'g+s': '/settings',
      };

      // Handle two-key shortcuts (g+key)
      if (e.key === 'g') {
        document.addEventListener('keydown', function handler(e2) {
          const combo = `g+${e2.key}`;
          if (shortcuts[combo]) {
            e2.preventDefault();
            navigate(shortcuts[combo]);
          }
          document.removeEventListener('keydown', handler);
        }, { once: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);
};

export default CommandPalette;
