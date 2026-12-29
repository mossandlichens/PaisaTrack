// The sample statement offered on the first step. It uses the user's own category names and
// the header that automatic detection recognises with full confidence.
import { toISODate } from '../../lib/format';

export function sampleCsv({
  categories,
  main,
  other = main === 'USD' ? 'EUR' : 'USD',
  today = new Date(),
}) {
  const name = (id, fallback) =>
    categories.find((c) => c.id === id)?.name ?? categories[0]?.name ?? fallback;
  const day = (back) => {
    const d = new Date(today);
    d.setDate(d.getDate() - back);
    return toISODate(d);
  };
  const rows = [
    [day(2), '-640.00', main, name('food', 'Food'), 'UPI', 'Swiggy dinner'],
    [day(4), '-1850.00', main, name('bills', 'Bills'), 'Net banking', 'Electricity bill'],
    [day(6), '-32.00', other, name('shopping', 'Shopping'), 'Credit card', 'Online order'],
  ];
  return ['date,amount,currency,category,payment,note', ...rows.map((r) => r.join(','))].join('\n');
}
