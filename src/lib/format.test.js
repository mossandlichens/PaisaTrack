import { formatDate, formatINR, formatMonth, parseISODate, shiftMonth } from './format';

describe('formatINR', () => {
  it('uses Indian digit grouping', () => {
    expect(formatINR(100000)).toBe('₹1,00,000');
    expect(formatINR(38950)).toBe('₹38,950');
  });
  it('handles zero, decimals and bad input', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(99.5)).toBe('₹99.5');
    expect(formatINR('abc')).toBe('₹0');
  });
});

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
