import { DEFAULT_CATEGORIES } from './constants';
import { fromCSV, parseRows, toCSV } from './csv';

const expenses = [
  {
    id: '1',
    date: '2026-12-21',
    amount: 640,
    categoryId: 'food',
    paymentMethod: 'UPI',
    note: 'Dinner, with "friends"',
  },
  {
    id: '2',
    date: '2026-12-01',
    amount: 15000,
    categoryId: 'rent',
    paymentMethod: 'Net banking',
    note: '',
  },
];

describe('CSV', () => {
  it('round-trips expenses, including commas and quotes', () => {
    const { expenses: back, skipped } = fromCSV(
      toCSV(expenses, DEFAULT_CATEGORIES),
      DEFAULT_CATEGORIES,
    );
    expect(skipped).toEqual([]);
    expect(back).toEqual(expenses.map(({ id, ...rest }) => ({ ...rest, currency: 'INR' })));
  });

  it('exports the currency and rate of a foreign expense', () => {
    const usd = { ...expenses[0], amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' };
    const lines = toCSV([usd, expenses[1]], DEFAULT_CATEGORIES, 'INR').split('\n');
    expect(lines[0]).toBe('date,amount,currency,rate,category,payment,note');
    expect(lines[1]).toBe('2026-12-21,25,USD,84,Food,UPI,"Dinner, with ""friends"""');
    expect(lines[2]).toBe('2026-12-01,15000,INR,,Rent,Net banking,');
  });

  it('exports the saved figures of converted expenses', () => {
    const converted = {
      ...expenses[0],
      amount: 2100,
      original: { amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' },
    };
    expect(toCSV([converted], DEFAULT_CATEGORIES, 'INR').split('\n')[1]).toMatch(/,25,USD,84,/);
  });

  it('leaves out a rate that is not for the current main currency', () => {
    const usd = { ...expenses[0], amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' };
    expect(toCSV([usd], DEFAULT_CATEGORIES, 'USD').split('\n')[1]).toMatch(/,25,USD,,/);
    expect(toCSV([usd], DEFAULT_CATEGORIES, 'EUR').split('\n')[1]).toMatch(/,25,USD,,/);
  });

  it('imports older files in the main currency, as before', () => {
    const csv = 'date,amount,category,payment,note\n2026-12-02,30,Food,Cash,coffee';
    const { expenses: rows } = fromCSV(csv, DEFAULT_CATEGORIES, 'USD');
    expect(rows[0]).toMatchObject({ amount: 30, currency: 'USD' });
    expect(rows[0].rate).toBeUndefined();
  });

  it('imports a foreign row with its rate and rejects unknown currencies', () => {
    const csv =
      'date,amount,currency,rate,category,payment,note\n2026-12-20,25,usd,84,Food,UPI,a\n2026-12-20,5,XXX,1,Food,UPI,b\n2026-12-20,7,INR,,Food,UPI,c';
    const { expenses: rows, skipped } = fromCSV(csv, DEFAULT_CATEGORIES, 'INR');
    expect(rows[0]).toMatchObject({ amount: 25, currency: 'USD', rate: 84, rateBase: 'INR' });
    expect(rows[1]).toMatchObject({ amount: 7, currency: 'INR' });
    expect(rows[1].rate).toBeUndefined();
    expect(skipped).toEqual([{ row: 3, reason: 'Unknown currency' }]);
  });

  it('skips invalid rows with a reason', () => {
    const csv =
      'date,amount,category,payment,note\n2026-13-01,10,Food,UPI,x\n2026-12-01,0,Food,UPI,y\n2026-12-01,5,Pets,UPI,z\n2026-12-02,"1,200",Food,Cash,ok';
    const { expenses: rows, skipped } = fromCSV(csv, DEFAULT_CATEGORIES);
    expect(rows).toHaveLength(1);
    expect(rows[0].amount).toBe(1200);
    expect(skipped.map((s) => s.reason)).toEqual([
      'Invalid date',
      'Amount must be more than 0',
      'Unknown category',
    ]);
  });

  it('rejects files without the required columns', () => {
    expect(fromCSV('foo,bar\n1,2', DEFAULT_CATEGORIES).skipped[0].row).toBe(1);
  });

  it('parses quoted newlines', () => {
    expect(parseRows('a,b\n"x\ny",z')).toEqual([
      ['a', 'b'],
      ['x\ny', 'z'],
    ]);
  });
});
