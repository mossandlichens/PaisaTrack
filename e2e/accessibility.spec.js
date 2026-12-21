import AxeBuilder from '@axe-core/playwright';
import { expect, loadSample, test } from './fixtures';

const PAGES = ['/', '/expenses', '/expenses/new', '/categories', '/reports'];

for (const path of PAGES) {
  test(`has no WCAG 2.2 A/AA violations on ${path}`, async ({ page }) => {
    await loadSample(page);
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);
  });
}

test('skip link moves focus to the main content', async ({ page, browserName, isMobile }) => {
  test.skip(browserName === 'webkit', 'Safari does not Tab to links by default');
  test.skip(isMobile, 'Keyboard skip link is a desktop interaction');
  await page.goto('/');
  // Wait for the app to render before pressing Tab, or focus has nowhere to go.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
