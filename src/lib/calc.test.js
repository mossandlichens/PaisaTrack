import {
  budgetAlerts,
  budgetStatus,
  filterExpenses,
  monthlyTotals,
  monthSummary,
  sortExpenses,
  spendingByCategory,
} from './calc';
import { DEFAULT_CATEGORIES } from './constants';

const e = (date, amount, categoryId, note = '', createdAt = 0) => ({
  id: note + date,
  date,
  amount,
  categoryId,
  note,
  createdAt,
});
const data = [
  e('2026-12-01', 15000, 'rent', 'Rent'),
  e('2026-12-10', 9240, 'food', 'Groceries'),
  e('2026-12-15', 3200, 'bills', 'Electricity'),
  e('2026-11-05', 37600, 'rent', 'Old month'),
];

describe('calculations', () => {
  it('summarises a month', () => {
    const s = monthSummary(data, DEFAULT_CATEGORIES, '2026-12', new Date(2026, 11, 21));
    expect(s.total).toBe(27440);
    expect(s.budget).toBe(45000);
    expect(s.remaining).toBe(17560);
    expect(s.change).toBe(27440 - 37600);
    expect(s.daysElapsed).toBe(21);
    expect(s.top.name).toBe('Rent');
  });

  it('splits spending by category with shares', () => {
    const rows = spendingByCategory(data, DEFAULT_CATEGORIES, '2026-12');
    expect(rows.map((r) => r.id)).toEqual(['rent', 'food', 'bills']);
    expect(rows.reduce((t, r) => t + r.share, 0)).toBeCloseTo(1);
  });

  it('flags budgets at 80% and full budgets', () => {
    const status = budgetStatus(data, DEFAULT_CATEGORIES, '2026-12');
    expect(status.find((s) => s.id === 'food').level).toBe('warn');
    expect(status.find((s) => s.id === 'rent').level).toBe('full');
    expect(status.find((s) => s.id === 'bills').level).toBe('warn');
    expect(budgetAlerts(status).map((a) => a.id)).toEqual(['food', 'bills']);
  });

  it('builds a 6-month trend ending at the selected month', () => {
    const trend = monthlyTotals(data, '2026-12', 6);
    expect(trend).toHaveLength(6);
    expect(trend[0].key).toBe('2026-07');
    expect(trend[4]).toEqual({ key: '2026-11', total: 37600 });
  });

  it('filters by text, category and date range', () => {
    expect(filterExpenses(data, { search: 'groc' })).toHaveLength(1);
    expect(filterExpenses(data, { categoryId: 'rent' })).toHaveLength(2);
    expect(filterExpenses(data, { from: '2026-12-02', to: '2026-12-31' })).toHaveLength(2);
  });

  it('sorts by date and amount', () => {
    expect(sortExpenses(data, 'newest')[0].note).toBe('Electricity');
    expect(sortExpenses(data, 'amountAsc')[0].amount).toBe(3200);
  });
});
