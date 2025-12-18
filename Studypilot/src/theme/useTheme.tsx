import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import { Theme, darkColors, lightColors } from './colors';

type ThemeContextValue = {
  theme: Theme;
  colors: Theme['colors'];
  mode: ColorSchemeName;
  isDark: boolean;
  setMode: (mode: ColorSchemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ColorSchemeName>(Appearance.getColorScheme() ?? 'light');

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setMode(colorScheme ?? 'light');
    });
    return () => sub.remove();
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const isDark = mode === 'dark';
    const theme: Theme = {
      dark: isDark,
      colors: isDark ? darkColors : lightColors
    };
    return {
      theme,
      colors: theme.colors,
      mode,
      isDark,
      setMode
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}



