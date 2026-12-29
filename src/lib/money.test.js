import { convertAmount, expenseCurrency, withConversion } from './money';

describe('convertAmount', () => {
  it('leaves amounts in the main currency alone', () => {
    expect(convertAmount({ amount: 1000, currency: 'INR' }, 'INR')).toEqual({
      value: 1000,
      pending: false,
    });
  });
  it('reads expenses saved before currencies as rupees', () => {
    expect(expenseCurrency({ amount: 5 })).toBe('INR');
    expect(convertAmount({ amount: 420 }, 'INR')).toEqual({ value: 420, pending: false });
  });
  it('converts with the saved rate', () => {
    const e = { amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' };
    expect(convertAmount(e, 'INR')).toEqual({ value: 2100, pending: false });
  });
  it('rounds to paise', () => {
    const e = { amount: 10, currency: 'USD', rate: 83.3333, rateBase: 'INR' };
    expect(convertAmount(e, 'INR').value).toBe(833.33);
  });
  it('is pending when the rate is for another main currency or missing', () => {
    expect(
      convertAmount({ amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' }, 'EUR'),
    ).toEqual({
      value: 0,
      pending: true,
    });
    expect(convertAmount({ amount: 25, currency: 'USD' }, 'INR').pending).toBe(true);
    expect(convertAmount({ amount: 1200 }, 'USD').pending).toBe(true);
  });
});

describe('withConversion', () => {
  it('keeps the saved figures in original and sums in the main currency', () => {
    const list = withConversion(
      [
        { id: 'a', amount: 1000 },
        { id: 'b', amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' },
      ],
      'INR',
    );
    expect(list.map((e) => e.amount)).toEqual([1000, 2100]);
    expect(list[1].original).toEqual({
      amount: 25,
      currency: 'USD',
      rate: 84,
      rateBase: 'INR',
    });
    expect(list[0].original).toEqual({
      amount: 1000,
      currency: 'INR',
      rate: null,
      rateBase: null,
    });
    expect(list.reduce((t, e) => t + e.amount, 0)).toBe(3100);
  });
});
