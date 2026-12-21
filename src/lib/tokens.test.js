import { CATEGORY_COLORS } from './constants';
import { contrast } from './contrast';
import { THEME } from './tokens';

const TEXT = [
  ['ink', 'paper'],
  ['ink', 'surface'],
  ['muted', 'paper'],
  ['muted', 'surface'],
  ['muted', 'surface-2'],
  ['brand-text', 'paper'],
  ['brand-text', 'surface'],
  ['on-brand', 'brand'],
  ['warn-text', 'surface'],
  ['warn-deep', 'warn-soft'],
  ['danger', 'surface'],
  ['on-danger', 'danger'],
  ['sidebar-text', 'sidebar'],
  ['brand-soft-text', 'brand-soft'],
  ['paper', 'ink'],
];
const GRAPHICS = [
  ['line-control', 'surface'],
  ['line-control', 'paper'],
  ['focus', 'paper'],
  ['focus', 'surface'],
  ['bar', 'surface'],
  ['brand', 'surface'],
];

describe.each(['light', 'dark'])('%s theme contrast', (name) => {
  const t = THEME[name];
  it.each(TEXT)('text %s on %s is at least 4.5:1', (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(GRAPHICS)('graphic %s on %s is at least 3:1', (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(3);
  });
  it('category colours meet 3:1 (graphics) and 4.5:1 (chip text)', () => {
    for (const c of CATEGORY_COLORS) {
      const fill = name === 'dark' ? c.darkValue : c.value;
      const soft = name === 'dark' ? c.darkSoft : c.soft;
      const text = name === 'dark' ? c.darkText : c.text;
      expect(contrast(fill, t.surface), `${c.name} on surface`).toBeGreaterThanOrEqual(3);
      expect(contrast(fill, t['line-soft']), `${c.name} on track`).toBeGreaterThanOrEqual(3);
      expect(contrast(text, soft), `${c.name} chip`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
