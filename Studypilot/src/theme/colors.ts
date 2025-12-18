export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  card: string;
  text: string;
  muted: string;
  primary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  placeholder: string;
  inputBackground: string;
  chipBackground: string;
};

export type Theme = {
  dark: boolean;
  colors: ThemeColors;
};

export const lightColors: ThemeColors = {
  background: '#F5F7FB',
  card: '#FFFFFF',
  text: '#050816',
  muted: '#64748B',
  primary: '#2563EB',
  border: '#E2E8F0',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  placeholder: '#94A3B8',
  inputBackground: '#FFFFFF',
  chipBackground: '#E5EDFF'
};

export const darkColors: ThemeColors = {
  background: '#020617',
  card: '#020617',
  text: '#E5E7EB',
  muted: '#9CA3AF',
  primary: '#60A5FA',
  border: '#1F2937',
  error: '#FCA5A5',
  success: '#6EE7B7',
  warning: '#FCD34D',
  placeholder: '#6B7280',
  inputBackground: '#020617',
  chipBackground: '#111827'
};



