import { test as base, expect } from '@playwright/test';
import { ExpenseFormPage, ExpensesPage } from './pages';

export const test = base.extend({
  // Every test starts from an empty store so tests never depend on each other.
  page: async ({ page }, use) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await use(page);
  },
  form: async ({ page }, use) => use(new ExpenseFormPage(page)),
  list: async ({ page }, use) => use(new ExpensesPage(page)),
});

export { expect };

export async function loadSample(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load sample data' }).click();
}

/** Current month as YYYY-MM-DD for a given day, so tests always land in the dashboard's month. */
export function thisMonth(day) {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
