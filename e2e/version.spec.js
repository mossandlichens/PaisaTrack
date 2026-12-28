import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';
import pkg from '../package.json' with { type: 'json' };

const label = new RegExp(
  `^Version v${pkg.version.replace(/\./g, '\\.')} · [0-9a-f]{7}$|^Version v${pkg.version.replace(/\./g, '\\.')} · dev$`,
);

test('shows the app version in the sidebar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Sidebar is desktop only');
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByTestId('app-version'),
  ).toHaveText(label);
});

test('shows the app version in mobile Settings', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Settings' }).click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet.getByTestId('app-version')).toHaveText(label);
  const results = await new AxeBuilder({ page })
    .include('dialog')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
