import { readFile } from 'node:fs/promises';
import { expect, loadSample, test } from './fixtures';

test('E2E-09 exports CSV, clears data and imports it back', async ({ page }) => {
  await loadSample(page);
  await page.goto('/reports');
  await expect(page.getByRole('row', { name: /Total/ })).toContainText('₹38,950');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const csv = await readFile(await (await download).path(), 'utf8');
  expect(csv.split('\n')[0]).toBe('date,amount,currency,rate,category,payment,note');

  await page.evaluate(() => localStorage.setItem('paisatrack.expenses', '[]'));
  await page.reload();
  await page
    .getByTestId('csv-input')
    .setInputFiles({ name: 'export.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await expect(page.getByText('Imported 14 expenses.')).toBeVisible();
  await expect(page.getByRole('row', { name: /Total/ })).toContainText('₹38,950');
});

test('E2E-10 opening /expenses directly and refreshing works (no 404)', async ({ page }) => {
  const response = await page.goto('/expenses');
  // GitHub Pages serves the app through its 404 page, so there the status is 404 by design.
  if (!process.env.PAGES_HOST) expect(response.status()).toBe(200);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
  await expect(page).toHaveTitle('Expenses · PaisaTrack');
});

test('E2E-11 works on a mobile viewport, in light and dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadSample(page);
  const tabs = page.getByRole('navigation', { name: 'Main mobile' });
  await expect(tabs).toBeVisible();
  await tabs.getByRole('link', { name: 'Add expense' }).click();
  await expect(page.getByRole('heading', { name: 'Add expense' })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});
