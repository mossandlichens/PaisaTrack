import { test as base, expect } from '@playwright/test';
import { ExpenseFormPage, ExpensesPage } from './pages';

/** Where the app is served (BASE_PATH, e.g. /paisatrack/); tests keep writing app paths like '/expenses'. */
export const BASE_PATH = process.env.BASE_PATH || '/';
export const appPath = (path) => (path.startsWith('/') ? BASE_PATH + path.slice(1) : path);

/** Make page.goto('/expenses') open the app path under BASE_PATH. */
export function useBasePath(page) {
  const goto = page.goto.bind(page);
  page.goto = (url, options) => goto(appPath(url), options);
  return page;
}

export const test = base.extend({
  // Every test starts from an empty store so tests never depend on each other.
  page: async ({ page }, use) => {
    useBasePath(page);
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
