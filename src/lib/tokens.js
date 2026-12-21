/**
 * Theme colour tokens: the single source for Tailwind (as CSS variables) and the contrast tests.
 * Every text pair meets 4.5:1 and every graphic/border pair 3:1 in both themes (see tokens.test.js).
 */
export const THEME = {
  light: {
    paper: '#F6F5F1',
    surface: '#FFFFFF',
    'surface-2': '#FAF9F6',
    ink: '#16181D',
    muted: '#5C5F66',
    line: '#E7E4DD',
    'line-soft': '#F0EEE8',
    'line-control': '#8A867E',
    brand: '#0F6B53',
    'brand-hover': '#0A4F3D',
    'on-brand': '#FFFFFF',
    'brand-text': '#0F6B53',
    'brand-soft': '#DDEFE8',
    'brand-soft-text': '#0A4F3D',
    'warn-text': '#9A3A07',
    'warn-soft': '#FDEBDD',
    'warn-line': '#F5C6A5',
    'warn-deep': '#7A2E05',
    danger: '#B42318',
    'danger-hover': '#912018',
    'on-danger': '#FFFFFF',
    sidebar: '#16181D',
    'sidebar-2': '#2A2D35',
    'sidebar-text': '#C9C6BF',
    focus: '#0F6B53',
    bar: '#5E9A85',
  },
  dark: {
    paper: '#121418',
    surface: '#1C1F26',
    'surface-2': '#22262E',
    ink: '#ECEBE7',
    muted: '#A9AEB8',
    line: '#2E323B',
    'line-soft': '#2A2E37',
    'line-control': '#8C919C',
    brand: '#3FB68E',
    'brand-hover': '#5CCBA4',
    'on-brand': '#0B1A14',
    'brand-text': '#5CCBA4',
    'brand-soft': '#173229',
    'brand-soft-text': '#8FDDC0',
    'warn-text': '#FFB98F',
    'warn-soft': '#3A2416',
    'warn-line': '#7A4424',
    'warn-deep': '#FFC9A3',
    danger: '#FF8A7A',
    'danger-hover': '#FFA699',
    'on-danger': '#1A0B09',
    sidebar: '#0B0C0F',
    'sidebar-2': '#1E2128',
    'sidebar-text': '#B9B6AF',
    focus: '#5CCBA4',
    bar: '#4E8F7A',
  },
};

/** "#0F6B53" -> "15 107 83" for use as rgb(var(--c-x) / <alpha>) */
export function rgbTriplet(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
}

export function cssVariables(theme) {
  return Object.fromEntries(
    Object.entries(THEME[theme]).map(([k, v]) => [`--c-${k}`, rgbTriplet(v)]),
  );
}
