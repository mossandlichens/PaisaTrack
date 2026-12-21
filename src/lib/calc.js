import { ALERT_THRESHOLD } from './constants';
import { monthKeyOf, shiftMonth } from './format';

export const sum = (list) => list.reduce((t, e) => t + Number(e.amount || 0), 0);

export function expensesInMonth(expenses, monthKey) {
  return expenses.filter((e) => monthKeyOf(e.date) === monthKey);
}

/** Spending per category for one month, sorted high to low, with share of the total. */
export function spendingByCategory(expenses, categories, monthKey) {
  const month = expensesInMonth(expenses, monthKey);
  const total = sum(month);
  return categories
    .map((c) => {
      const spent = sum(month.filter((e) => e.categoryId === c.id));
      return { ...c, spent, share: total ? spent / total : 0 };
    })
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent);
}

/** Totals for the `count` months ending at `monthKey`, oldest first. */
export function monthlyTotals(expenses, monthKey, count = 6) {
  return Array.from({ length: count }, (_, i) => {
    const key = shiftMonth(monthKey, i - (count - 1));
    return { key, total: sum(expensesInMonth(expenses, key)) };
  });
}

/** Budget vs spent for each category in a month. */
export function budgetStatus(expenses, categories, monthKey) {
  const month = expensesInMonth(expenses, monthKey);
  return categories.map((c) => {
    const spent = sum(month.filter((e) => e.categoryId === c.id));
    const budget = Number(c.monthlyBudget) || 0;
    const used = budget ? spent / budget : 0;
    return {
      ...c,
      spent,
      budget,
      remaining: budget - spent,
      used,
      level: used >= 1 ? 'full' : used >= ALERT_THRESHOLD ? 'warn' : 'ok',
    };
  });
}

/** Categories at or over the alert threshold that still have budget left, most used first. */
export function budgetAlerts(status) {
  return status.filter((s) => s.budget > 0 && s.level === 'warn').sort((a, b) => b.used - a.used);
}

export function monthSummary(expenses, categories, monthKey, now = new Date()) {
  const month = expensesInMonth(expenses, monthKey);
  const total = sum(month);
  const previous = sum(expensesInMonth(expenses, shiftMonth(monthKey, -1)));
  const budget = categories.reduce((t, c) => t + (Number(c.monthlyBudget) || 0), 0);
  const [y, m] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const isCurrent = now.getFullYear() === y && now.getMonth() + 1 === m;
  const daysElapsed = isCurrent ? now.getDate() : daysInMonth;
  const top = spendingByCategory(expenses, categories, monthKey)[0] ?? null;
  return {
    total,
    count: month.length,
    previous,
    change: total - previous,
    budget,
    remaining: budget - total,
    used: budget ? total / budget : 0,
    daysElapsed,
    daysLeft: daysInMonth - daysElapsed,
    dailyAverage: daysElapsed ? total / daysElapsed : 0,
    top,
  };
}

export const SORTS = {
  newest: {
    label: 'Newest first',
    fn: (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
  },
  oldest: {
    label: 'Oldest first',
    fn: (a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt,
  },
  amountDesc: { label: 'Amount: high to low', fn: (a, b) => b.amount - a.amount },
  amountAsc: { label: 'Amount: low to high', fn: (a, b) => a.amount - b.amount },
};

export function filterExpenses(
  expenses,
  { search = '', categoryId = '', from = '', to = '' } = {},
) {
  const q = search.trim().toLowerCase();
  return expenses.filter(
    (e) =>
      (!q || (e.note || '').toLowerCase().includes(q)) &&
      (!categoryId || e.categoryId === categoryId) &&
      (!from || e.date >= from) &&
      (!to || e.date <= to),
  );
}

export function sortExpenses(expenses, sort = 'newest') {
  return [...expenses].sort((SORTS[sort] ?? SORTS.newest).fn);
}
