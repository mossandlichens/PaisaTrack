import AxeBuilder from '@axe-core/playwright';
import { expect, loadSample, test, useBasePath } from './fixtures';

const isDark = (page) => page.evaluate(() => document.documentElement.classList.contains('dark'));
const PAGES = ['/', '/expenses', '/expenses/new', '/categories', '/reports'];

test('follows the device setting by default', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = useBasePath(await context.newPage());
  await page.goto('/');
  expect(await isDark(page)).toBe(true);
  await context.close();
});

test('switches theme from the sidebar and remembers it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Sidebar is desktop only');
  const theme = page.getByRole('group', { name: 'Theme' });
  await theme.getByText('Dark').click();
  await expect(theme.getByRole('radio', { name: 'Dark' })).toBeChecked();
  expect(await isDark(page)).toBe(true);
  await page.reload();
  expect(await isDark(page)).toBe(true);
  await theme.getByText('Light').click();
  expect(await isDark(page)).toBe(false);
});

test('switches theme from the mobile settings sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Settings' }).click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet).toBeVisible();
  await sheet.getByText('Dark').click();
  expect(await isDark(page)).toBe(true);
  await sheet.getByRole('button', { name: 'Close settings' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused();
});

test('applies a stored dark theme before the app script runs (no flash)', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('paisatrack.theme', JSON.stringify('dark')));
  // Block the app bundle: only the inline boot script can set the theme now.
  await page.route(/\.(jsx?|mjs)(\?.*)?$/, (route) => route.abort());
  await page.goto('/expenses');
  expect(await isDark(page)).toBe(true);
});

for (const path of PAGES) {
  test(`has no WCAG 2.2 A/AA violations in dark mode on ${path}`, async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('paisatrack.theme', JSON.stringify('dark')));
    await loadSample(page);
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await isDark(page)).toBe(true);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);
  });
}
