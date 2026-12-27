import React, { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_KEY = 'lf_dashboard_theme_v1';

export const DASHBOARD_THEMES = [
  {
    id: 'sunset',
    name: 'Sunset Coral',
    desc: 'Vibrant coral orange & deep ocean teal',
    mode: 'light',
    swatches: ['#F26522', '#115E67', '#16A34A', '#F59E0B'],
  },
  {
    id: 'ocean',
    name: 'Ocean Electric',
    desc: 'Bright cobalt blue, cyan & violet',
    mode: 'light',
    swatches: ['#2563EB', '#06B6D4', '#7C3AED', '#10B981'],
  },
  {
    id: 'berry',
    name: 'Royal Berry',
    desc: 'Rich purple, rose pink & warm amber',
    mode: 'light',
    swatches: ['#8B5CF6', '#EC4899', '#F59E0B', '#14B8A6'],
  },
  {
    id: 'emerald',
    name: 'Emerald Mint',
    desc: 'Fresh emerald green, teal & coral',
    mode: 'light',
    swatches: ['#059669', '#0D9488', '#F97316', '#0284C7'],
  },
  {
    id: 'midnight',
    name: 'Midnight Neon',
    desc: 'Dark slate with vibrant neon accents',
    mode: 'dark',
    swatches: ['#FB923C', '#22D3EE', '#A78BFA', '#34D399'],
  },
];

export const SIDEBAR_STYLES = [
  { id: 'light', label: 'Clean White' },
  { id: 'dark', label: 'Deep Ink' },
  { id: 'tinted', label: 'Color Tinted' },
];

const DEFAULT_CONFIG = {
  preset: 'sunset',
  sidebarStyle: 'light',
  density: 'comfortable',
};

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_CONFIG, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [customizerOpen, setCustomizerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  const setPreset = (preset) => setConfig((c) => ({ ...c, preset }));
  const setSidebarStyle = (sidebarStyle) => setConfig((c) => ({ ...c, sidebarStyle }));
  const setDensity = (density) => setConfig((c) => ({ ...c, density }));
  const toggleDarkMode = () =>
    setConfig((c) => ({
      ...c,
      preset: c.preset === 'midnight' ? 'sunset' : 'midnight',
    }));
  const resetTheme = () => setConfig(DEFAULT_CONFIG);

  const activeTheme = DASHBOARD_THEMES.find((t) => t.id === config.preset) || DASHBOARD_THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        ...config,
        activeTheme,
        isDark: config.preset === 'midnight',
        setPreset,
        setSidebarStyle,
        setDensity,
        toggleDarkMode,
        resetTheme,
        customizerOpen,
        setCustomizerOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export default ThemeContext;
