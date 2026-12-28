import {
  CURRENCIES,
  currencySymbol,
  detectCurrency,
  formatMoney,
  isSupportedCurrency,
} from './currency';

describe('detectCurrency', () => {
  it('uses the region of the browser language', () => {
    expect(detectCurrency({ languages: ['en-US'] })).toBe('USD');
    expect(detectCurrency({ languages: ['en-IN'] })).toBe('INR');
    expect(detectCurrency({ languages: ['de-DE', 'en'] })).toBe('EUR');
    expect(detectCurrency({ languages: ['en-GB'] })).toBe('GBP');
  });
  it('skips languages without a region and falls back to the time zone', () => {
    expect(detectCurrency({ languages: ['en'], timeZone: 'Asia/Kolkata' })).toBe('INR');
    expect(detectCurrency({ languages: ['en', 'fr'], timeZone: 'America/New_York' })).toBe('USD');
  });
  it('takes the first language that has a known region', () => {
    expect(detectCurrency({ languages: ['en', 'ja-JP', 'en-US'] })).toBe('JPY');
  });
  it('falls back to rupees when nothing matches', () => {
    expect(detectCurrency({ languages: ['en'], timeZone: 'Antarctica/Troll' })).toBe('INR');
    expect(detectCurrency({ languages: [], timeZone: '' })).toBe('INR');
    expect(detectCurrency({ languages: ['xx-ZZ'], timeZone: 'UTC' })).toBe('INR');
  });
});

describe('formatMoney', () => {
  it('formats rupees with Indian grouping and no needless decimals', () => {
    expect(formatMoney(100000, 'INR')).toBe('₹1,00,000');
    expect(formatMoney(99.5, 'INR')).toBe('₹99.5');
    expect(formatMoney(0)).toBe('₹0');
  });
  it('uses the symbol and usual decimals of other currencies', () => {
    expect(formatMoney(25, 'USD')).toBe('$25.00');
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50');
    expect(formatMoney(1234.5, 'EUR')).toBe('€1,234.50');
    expect(formatMoney(1234.5, 'GBP')).toBe('£1,234.50');
    expect(formatMoney(1234, 'JPY')).toMatch(/1,234$/);
  });
  it('treats bad input as zero', () => {
    expect(formatMoney('abc', 'USD')).toBe('$0.00');
  });
});

describe('currency list', () => {
  it('has a symbol for every offered currency', () => {
    expect(CURRENCIES.length).toBeGreaterThan(20);
    for (const c of CURRENCIES) expect(currencySymbol(c.code).length).toBeGreaterThan(0);
    expect(currencySymbol('INR')).toBe('₹');
    expect(currencySymbol('USD')).toBe('$');
  });
  it('knows which codes are supported', () => {
    expect(isSupportedCurrency('USD')).toBe(true);
    expect(isSupportedCurrency('XXX')).toBe(false);
  });
});
