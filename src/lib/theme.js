export const THEME_KEY = 'paisatrack.theme';
export const THEMES = ['system', 'light', 'dark'];
export const DARK_QUERY = '(prefers-color-scheme: dark)';

/** The theme actually shown: the user's choice, or the device setting for "system". */
export function resolveTheme(choice, systemDark) {
  if (choice === 'dark') return 'dark';
  if (choice === 'light') return 'light';
  return systemDark ? 'dark' : 'light';
}

export function applyTheme(resolved, root = document.documentElement) {
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
}
