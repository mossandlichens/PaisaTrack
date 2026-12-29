import { expect, loadSample, test } from './fixtures';

// Automated versions of the PAIS-25 manual checks. A screen reader pass still needs a person.
const PAGES = ['/', '/expenses', '/expenses/new', '/categories', '/reports'];

test.describe('keyboard only', () => {
  test.skip(
    ({ isMobile, browserName }) => isMobile || browserName === 'webkit',
    'Desktop keyboard flow',
  );

  test('adds an expense without a mouse', async ({ page }) => {
    await page.goto('/expenses/new');
    await expect(page.getByRole('heading', { name: 'Add expense' })).toBeVisible();
    await page.getByLabel('Amount', { exact: true }).focus();
    await page.keyboard.type('750');
    await page.keyboard.press('Tab'); // Currency
    await expect(page.getByRole('main').getByLabel('Currency')).toBeFocused();
    await page.keyboard.press('Tab'); // first category button
    await expect(page.getByRole('button', { name: 'Rent', exact: true })).toBeFocused();
    await page.keyboard.press('Tab'); // Food
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'Food', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByLabel('Note').focus();
    await page.keyboard.type('Keyboard lunch');
    await page.keyboard.press('Tab'); // Cancel
    await page.keyboard.press('Tab'); // Save expense
    await expect(page.getByRole('button', { name: 'Save expense' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('row', { name: /Keyboard lunch/ })).toContainText('₹750');
  });

  test('every interactive element on the dashboard is reachable with Tab and shows focus', async ({
    page,
  }) => {
    await loadSample(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const seen = new Set();
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const s = getComputedStyle(el);
        const label =
          el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30) || el.tagName;
        const visibleFocus = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
        return { label, visibleFocus, tag: el.tagName };
      });
      if (!info) continue;
      // Radio inputs are visually hidden; their label shows the focus ring instead.
      if (info.tag !== 'INPUT')
        expect(info.visibleFocus, `focus ring on "${info.label}"`).toBe(true);
      seen.add(info.label);
    }
    for (const name of [
      'Skip to main content',
      'Dashboard',
      'Expenses',
      'Add expense',
      'View all',
    ]) {
      expect(
        [...seen].some((l) => l.includes(name)),
        `reached "${name}"`,
      ).toBe(true);
    }
  });
});

test.describe('reflow at 400% zoom (320 CSS px wide)', () => {
  for (const path of PAGES) {
    test(`no horizontal page scrolling on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await loadSample(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('WCAG 1.4.12 text spacing', () => {
  for (const path of PAGES) {
    test(`no clipped text with increased spacing on ${path}`, async ({ page }) => {
      await loadSample(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.addStyleTag({
        content:
          '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }',
      });
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll('button, a, label, th, td, h1, h2, p, span')]
          .filter((el) => {
            const s = getComputedStyle(el);
            const clips =
              ['hidden', 'clip'].includes(s.overflowX) || ['hidden', 'clip'].includes(s.overflowY);
            return (
              clips &&
              el.offsetParent &&
              (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
            );
          })
          .map((el) => el.textContent.trim().slice(0, 40)),
      );
      expect(clipped).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
