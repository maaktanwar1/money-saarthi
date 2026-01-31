import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const API = `${BACKEND_URL}/api`;

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Dark theme (Emergent.sh - True Black)
const darkTheme = {
  primary_color: '#8b5cf6',
  secondary_color: '#a855f7',
  accent_color: '#22c55e',
  background_color: '#09090b',
  text_color: '#fafafa',
  card_background: 'rgba(255, 255, 255, 0.05)',
  tab_color: 'rgba(255, 255, 255, 0.05)',
  tab_active_color: '#8b5cf6',
  font_color: '#fafafa',
  positive_color: '#22c55e',
  negative_color: '#ef4444',
  sidebar_bg: 'rgba(9, 9, 11, 0.98)',
  border_color: 'rgba(255, 255, 255, 0.08)',
  mode: 'dark'
};

// Light theme
const lightTheme = {
  primary_color: '#7c3aed',
  secondary_color: '#db2777',
  accent_color: '#059669',
  background_color: '#f8fafc',
  text_color: '#1e293b',
  card_background: 'rgba(255, 255, 255, 0.9)',
  tab_color: 'rgba(0, 0, 0, 0.05)',
  tab_active_color: '#7c3aed',
  font_color: '#334155',
  positive_color: '#16a34a',
  negative_color: '#dc2626',
  sidebar_bg: 'rgba(255, 255, 255, 0.98)',
  border_color: 'rgba(0, 0, 0, 0.1)',
  mode: 'light'
};

const defaultTheme = darkTheme;

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(defaultTheme);
  const [loading, setLoading] = useState(true);
  const [userMode, setUserMode] = useState(() => localStorage.getItem('themeMode') || 'auto'); // 'dark', 'light', 'auto'
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setSystemDark(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Determine effective mode
  const effectiveMode = userMode === 'auto' ? (systemDark ? 'dark' : 'light') : userMode;

  useEffect(() => {
    // Check localStorage first for cached theme
    const cachedTheme = localStorage.getItem('customTheme');
    if (cachedTheme) {
      try {
        const parsed = JSON.parse(cachedTheme);
        setTheme(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error('Error parsing cached theme:', e);
      }
    }

    // Then fetch from server
    fetchTheme();
  }, []);

  // Apply mode changes
  useEffect(() => {
    const baseTheme = effectiveMode === 'light' ? lightTheme : darkTheme;
    setTheme(prev => ({ ...prev, ...baseTheme, mode: effectiveMode }));
  }, [effectiveMode]);

  const fetchTheme = async () => {
    try {
      const response = await axios.get(`${API}/settings/theme`);
      const serverTheme = response.data;
      setTheme(prev => ({ ...prev, ...serverTheme }));
      localStorage.setItem('customTheme', JSON.stringify(serverTheme));
    } catch (err) {
      console.error('Error fetching theme:', err);
      // Use cached or default theme on error
    } finally {
      setLoading(false);
    }
  };

  const updateTheme = (newTheme) => {
    setTheme(prev => ({ ...prev, ...newTheme }));
    localStorage.setItem('customTheme', JSON.stringify({ ...theme, ...newTheme }));
  };

  const resetTheme = () => {
    setTheme(defaultTheme);
    localStorage.removeItem('customTheme');
  };

  // Apply CSS variables to :root
  useEffect(() => {
    const root = document.documentElement;
    
    // Add/remove dark class for Tailwind
    if (effectiveMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    root.style.setProperty('--theme-primary', theme.primary_color);
    root.style.setProperty('--theme-secondary', theme.secondary_color);
    root.style.setProperty('--theme-accent', theme.accent_color);
    root.style.setProperty('--theme-background', theme.background_color);
    root.style.setProperty('--theme-text', theme.text_color);
    root.style.setProperty('--theme-card-bg', theme.card_background);
    root.style.setProperty('--theme-tab', theme.tab_color);
    root.style.setProperty('--theme-tab-active', theme.tab_active_color);
    root.style.setProperty('--theme-font', theme.font_color);
    root.style.setProperty('--theme-positive', theme.positive_color);
    root.style.setProperty('--theme-negative', theme.negative_color);
    
    // Set body background
    document.body.style.backgroundColor = theme.background_color;
    document.body.style.color = theme.text_color;
  }, [theme, effectiveMode]);

  // Set theme mode (dark/light/auto)
  const setMode = useCallback((mode) => {
    setUserMode(mode);
    localStorage.setItem('themeMode', mode);
  }, []);

  const value = {
    theme,
    updateTheme,
    resetTheme,
    loading,
    isDark: effectiveMode === 'dark',
    mode: userMode,
    effectiveMode,
    setMode,
    darkTheme,
    lightTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
