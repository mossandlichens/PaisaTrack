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
    expect(back).toEqual(expenses.map(({ id, ...rest }) => rest));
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
