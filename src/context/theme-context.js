import { createContext, useContext } from 'react';
import { colorMeta } from '../lib/constants';

export const ThemeContext = createContext({
  theme: 'system',
  resolved: 'light',
  setTheme: () => {},
});

/** { theme: 'system'|'light'|'dark', resolved: 'light'|'dark', setTheme } */
export function useTheme() {
  return useContext(ThemeContext);
}

/** Returns a function giving a category colour's theme-aware { fill, soft, text }. */
export function useCategoryColor() {
  const { resolved } = useTheme();
  return (value) => colorMeta(value, resolved === 'dark');
}
