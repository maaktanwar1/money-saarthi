import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// iOS 26 inspired themes
const themes = {
  dark: {
    primary_color: '#0A84FF',
    secondary_color: '#5E5CE6',
    accent_color: '#30D158',
    background_color: '#000000',
    surface_color: '#1C1C1E',
    surface_secondary: '#2C2C2E',
    text_color: '#FFFFFF',
    text_secondary: '#8E8E93',
    card_background: '#1C1C1E',
    border_color: 'rgba(255, 255, 255, 0.1)',
    tab_color: '#2C2C2E',
    tab_active_color: '#0A84FF',
    positive_color: '#30D158',
    negative_color: '#FF453A',
    mode: 'dark'
  },
  light: {
    primary_color: '#007AFF',
    secondary_color: '#5856D6',
    accent_color: '#34C759',
    background_color: '#F2F2F7',
    surface_color: '#FFFFFF',
    surface_secondary: '#E5E5EA',
    text_color: '#000000',
    text_secondary: '#8E8E93',
    card_background: '#FFFFFF',
    border_color: 'rgba(0, 0, 0, 0.1)',
    tab_color: '#E5E5EA',
    tab_active_color: '#007AFF',
    positive_color: '#34C759',
    negative_color: '#FF3B30',
    mode: 'light'
  }
};

const defaultTheme = themes.dark;

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(defaultTheme);
  const [loading, setLoading] = useState(true);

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
    
    root.style.setProperty('--theme-primary', theme.primary_color);
    root.style.setProperty('--theme-secondary', theme.secondary_color);
    root.style.setProperty('--theme-accent', theme.accent_color);
    root.style.setProperty('--theme-background', theme.background_color);
    root.style.setProperty('--theme-surface', theme.surface_color);
    root.style.setProperty('--theme-surface-secondary', theme.surface_secondary);
    root.style.setProperty('--theme-text', theme.text_color);
    root.style.setProperty('--theme-text-secondary', theme.text_secondary);
    root.style.setProperty('--theme-card-bg', theme.card_background);
    root.style.setProperty('--theme-border', theme.border_color);
    root.style.setProperty('--theme-tab', theme.tab_color);
    root.style.setProperty('--theme-tab-active', theme.tab_active_color);
    root.style.setProperty('--theme-positive', theme.positive_color);
    root.style.setProperty('--theme-negative', theme.negative_color);
    
    // Set body background and class
    document.body.style.backgroundColor = theme.background_color;
    document.body.classList.toggle('light-mode', theme.mode === 'light');
    document.body.classList.toggle('dark-mode', theme.mode === 'dark');
  }, [theme]);

  const toggleMode = () => {
    const newMode = theme.mode === 'dark' ? 'light' : 'dark';
    const newTheme = { ...themes[newMode] };
    setTheme(newTheme);
    localStorage.setItem('customTheme', JSON.stringify(newTheme));
  };

  const value = {
    theme,
    themes,
    updateTheme,
    resetTheme,
    toggleMode,
    loading,
    isDark: theme.mode === 'dark'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
