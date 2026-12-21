import { DEFAULT_CATEGORIES } from './constants';
import { validateCategory, validateExpense } from './validation';

describe('validateExpense', () => {
  const ok = { amount: '640', categoryId: 'food', date: '2026-12-21' };
  it('accepts a valid expense', () => expect(validateExpense(ok)).toEqual({}));
  it('requires amount > 0, a category and a real date', () => {
    expect(
      Object.keys(validateExpense({ amount: '0', categoryId: '', date: '2026-02-31' })),
    ).toEqual(['amount', 'categoryId', 'date']);
    expect(validateExpense({ ...ok, amount: '-5' }).amount).toBeDefined();
    expect(validateExpense({ ...ok, amount: '1,200' })).toEqual({});
  });
});

describe('validateCategory', () => {
  it('requires a unique name and a non-negative budget', () => {
    expect(validateCategory({ name: 'food', monthlyBudget: '' }, DEFAULT_CATEGORIES).name).toMatch(
      /exists/,
    );
    expect(
      validateCategory({ name: 'Food', monthlyBudget: '' }, DEFAULT_CATEGORIES, 'food'),
    ).toEqual({});
    expect(
      validateCategory({ name: 'Health', monthlyBudget: '-1' }, DEFAULT_CATEGORIES).monthlyBudget,
    ).toBeDefined();
  });
});
