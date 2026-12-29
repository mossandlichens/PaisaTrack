import { formatDate, formatMonth, parseISODate, shiftMonth } from './format';

describe('dates', () => {
  it('formats short dates and months', () => {
    expect(formatDate('2026-12-21')).toBe('21 Dec');
    expect(formatMonth('2026-12')).toBe('December 2026');
  });
  it('rejects invalid dates', () => {
    expect(parseISODate('2026-02-30')).toBeNull();
    expect(parseISODate('21/12/2026')).toBeNull();
  });
  it('shifts months across years', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });
});
