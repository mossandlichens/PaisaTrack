import { useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { applyTheme, DARK_QUERY, resolveTheme, THEME_KEY, THEMES } from '../lib/theme';
import { ThemeContext } from './theme-context';

function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia?.(DARK_QUERY).matches === true;
}

export function ThemeProvider({ children }) {
  const [stored, setStored] = useLocalStorage(THEME_KEY, 'system');
  const theme = THEMES.includes(stored) ? stored : 'system';
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  // Follow the device setting while the app is open.
  useEffect(() => {
    const mq = window.matchMedia?.(DARK_QUERY);
    if (!mq) return undefined;
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved = resolveTheme(theme, systemDark);
  useEffect(() => applyTheme(resolved), [resolved]);

  const value = useMemo(
    () => ({ theme, resolved, setTheme: setStored }),
    [theme, resolved, setStored],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
