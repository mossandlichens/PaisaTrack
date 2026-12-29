import { DEFAULT_CURRENCY } from './currency';

/** An expense's own currency. Expenses saved before currencies existed are rupees. */
export const expenseCurrency = (e) => e.currency || DEFAULT_CURRENCY;

/**
 * An expense's value in the main currency: its own amount when it is already in that currency,
 * else amount x the saved rate (when that rate was for this main currency). Otherwise the value
 * is not known yet: { pending: true }.
 */
export function convertAmount(expense, main) {
  const amount = Number(expense.amount) || 0;
  if (expenseCurrency(expense) === main) return { value: amount, pending: false };
  const rate = Number(expense.rate);
  if (rate > 0 && expense.rateBase === main) {
    return { value: Math.round(amount * rate * 100) / 100, pending: false };
  }
  return { value: 0, pending: true };
}

/**
 * Expenses with `amount` replaced by the value in the main currency, so totals, charts and
 * budgets can use them unchanged. The saved figures stay in `original`.
 */
export function withConversion(expenses, main) {
  return expenses.map((e) => {
    const { value, pending } = convertAmount(e, main);
    return {
      ...e,
      amount: value,
      pending,
      original: {
        amount: Number(e.amount) || 0,
        currency: expenseCurrency(e),
        rate: Number(e.rate) > 0 ? Number(e.rate) : null,
        rateBase: e.rateBase ?? null,
      },
    };
  });
}
