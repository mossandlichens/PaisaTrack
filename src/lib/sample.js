import { currentMonthKey, shiftMonth } from './format';
import { newId } from './id';

/** Sample data matching the design, placed in the current month and the five before it. */
export function sampleExpenses(now = new Date()) {
  const month = currentMonthKey(now);
  const day = Math.min(now.getDate(), 28);
  const d = (key, dd) => `${key}-${String(Math.min(dd, 28)).padStart(2, '0')}`;
  const current = [
    [1, 15000, 'rent', 'Net banking', 'Monthly rent'],
    [Math.max(1, day - 9), 651, 'transport', 'Credit card', 'Uber to airport'],
    [Math.max(1, day - 6), 299, 'bills', 'UPI', 'Mobile recharge'],
    [Math.max(1, day - 3), 420, 'food', 'Cash', 'Vegetables and milk'],
    [Math.max(1, day - 3), 2499, 'shopping', 'Credit card', 'Winter jacket'],
    [Math.max(1, day - 2), 1850, 'bills', 'Net banking', 'Electricity bill'],
    [Math.max(1, day - 1), 500, 'transport', 'UPI', 'Metro card recharge'],
    [day, 640, 'food', 'UPI', 'Swiggy dinner'],
    [2, 3600, 'food', 'UPI', 'Groceries'],
    [5, 2861, 'shopping', 'UPI', 'Books'],
    [6, 2999, 'transport', 'UPI', 'Fuel'],
    [8, 1051, 'bills', 'UPI', 'Internet bill'],
    [9, 4580, 'food', 'Credit card', 'Family dinner'],
    [10, 2000, 'other', 'Cash', 'Gift'],
  ];
  const history = [34200, 36800, 31500, 40100, 37600];
  const rows = current.map(([dd, amount, categoryId, paymentMethod, note]) => ({
    date: d(month, Math.min(dd, day)),
    amount,
    categoryId,
    paymentMethod,
    note,
  }));
  history.forEach((total, i) => {
    const key = shiftMonth(month, i - 5);
    rows.push(
      {
        date: d(key, 1),
        amount: 15000,
        categoryId: 'rent',
        paymentMethod: 'Net banking',
        note: 'Monthly rent',
      },
      {
        date: d(key, 12),
        amount: Math.round((total - 15000) * 0.5),
        categoryId: 'food',
        paymentMethod: 'UPI',
        note: 'Food and groceries',
      },
      {
        date: d(key, 18),
        amount: Math.round((total - 15000) * 0.3),
        categoryId: 'shopping',
        paymentMethod: 'Credit card',
        note: 'Shopping',
      },
      {
        date: d(key, 22),
        amount:
          total - 15000 - Math.round((total - 15000) * 0.5) - Math.round((total - 15000) * 0.3),
        categoryId: 'transport',
        paymentMethod: 'UPI',
        note: 'Travel',
      },
    );
  });
  // The sample is in rupees, whatever the main currency was.
  return rows.map((e, i) => ({ ...e, currency: 'INR', id: newId(), createdAt: i }));
}
