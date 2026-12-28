import { createContext, useContext, type ReactNode } from 'react';
import { darkTheme, lightTheme, type Theme } from '@/constants/theme';
import { useAppStore } from '@/store';

const ThemeContext = createContext<Theme>(lightTheme);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const isDark = useAppStore((s) => s.isDark);
  return <ThemeContext.Provider value={isDark ? darkTheme : lightTheme}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => useContext(ThemeContext);
