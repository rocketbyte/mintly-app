import { createContext, useContext, type ReactNode } from 'react';
import { darkMain, darkTheme, lightMain, lightTheme, type Theme } from '@/constants/theme';
import { useAppStore } from '@/store';

const ThemeContext = createContext<Theme>(lightTheme);

/** The colours of the page. A sheet uses it too, as it can be opened from the main block. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const isDark = useAppStore((s) => s.isDark);
  return <ThemeContext.Provider value={isDark ? darkTheme : lightTheme}>{children}</ThemeContext.Provider>;
}

/** The same names with the colours that can be read on the main block. */
export function MainTheme({ children }: { children: ReactNode }) {
  const isDark = useAppStore((s) => s.isDark);
  return <ThemeContext.Provider value={isDark ? darkMain : lightMain}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => useContext(ThemeContext);
