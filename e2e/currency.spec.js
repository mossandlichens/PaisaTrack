import AxeBuilder from '@axe-core/playwright';
import { expect, loadSample, test, thisMonth } from './fixtures';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const sidebar = (page) => page.getByRole('navigation', { name: 'Main' });

async function chooseCurrency(page, code) {
  if (page.viewportSize().width < 768) {
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('dialog', { name: 'Settings' }).getByLabel('Currency').selectOption(code);
    await page.getByRole('button', { name: 'Close settings' }).click();
  } else {
    await sidebar(page).getByLabel('Currency').selectOption(code);
  }
}

test.describe('browser in the United States', () => {
  test.use({ locale: 'en-US', timezoneId: 'America/New_York' });

  test('shows dollars from the browser region and says so once', async ({ page, form }) => {
    await form.add({ amount: 12.5, category: 'Food', date: thisMonth(1), note: 'Coffee' });
    await expect(page).toHaveURL(/\/expenses$/);
    await expect(page.getByRole('row', { name: /Coffee/ })).toContainText('$12.50');
    await expect(page.getByText(/Amounts are shown in US dollar \(USD\)/)).toBeVisible();
    await page.getByRole('button', { name: 'Got it' }).click();
    await page.reload();
    await expect(page.getByText(/Amounts are shown in US dollar/)).toBeHidden();
  });

  test('starts with no budgets and no rupee amounts', async ({ page }) => {
    await page.goto('/categories');
    await expect(page.getByRole('heading', { level: 1, name: 'Categories' })).toBeVisible();
    await expect(page.getByText('No budget').first()).toBeVisible();
    await expect(page.locator('main')).not.toContainText('₹');
  });

  test('loading the sample data switches to rupees', async ({ page }) => {
    await loadSample(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
    await expect(page.locator('main')).toContainText('₹');
    await page.goto('/categories');
    await expect(page.getByText(/Monthly budgets total ₹45,000/)).toBeVisible();
  });
});

test.describe('English browser in Germany', () => {
  test.use({ locale: 'en-US', timezoneId: 'Europe/Berlin' });

  test('shows euros in the German number format', async ({ page, form }) => {
    await form.add({ amount: 1234.5, category: 'Food', date: thisMonth(1), note: 'Wocheneinkauf' });
    await expect(page.getByRole('row', { name: /Wocheneinkauf/ })).toContainText(/1\.234,50\s€/);
    await expect(page.getByText(/Amounts are shown in Euro \(EUR\)/)).toBeVisible();
    await expect(page.locator('main')).not.toContainText('$');
  });

  test('starts with no budgets', async ({ page }) => {
    await page.goto('/categories');
    await expect(page.getByText('No budget').first()).toBeVisible();
    await expect(page.locator('main')).not.toContainText('₹');
  });
});

test.describe('browser language without a region', () => {
  test.use({ locale: 'en', timezoneId: 'Asia/Kolkata' });

  test('uses the time zone and shows rupees', async ({ page, form }) => {
    await form.add({ amount: 120, category: 'Food', date: thisMonth(1), note: 'Chai' });
    await expect(page.getByRole('row', { name: /Chai/ })).toContainText('₹120');
    await expect(page.getByText(/Amounts are shown in/)).toBeHidden();
  });
});

test('the chosen currency wins and is kept after a reload', async ({ page, form }) => {
  await form.add({ amount: 1250, category: 'Food', date: thisMonth(1), note: 'Lunch' });
  await expect(page.getByRole('row', { name: /Lunch/ })).toContainText('₹1,250');
  await chooseCurrency(page, 'EUR');
  await page.reload();
  await chooseCurrency(page, 'EUR'); // no-op if kept
  await page.goto('/expenses');
  await expect(page.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
  const row = page.getByRole('row', { name: /Lunch/ });
  // The saved rupee amount stays as it was; its value in euros waits for a rate.
  await expect(row).toContainText('₹1,250');
  await expect(row).toContainText('Converting…');
  await expect(page.getByRole('status').filter({ hasText: 'not converted' })).toBeVisible();
});

test('an expense in another currency shows both amounts and counts in the total', async ({
  page,
  form,
}) => {
  await form.open();
  await form.fill({ amount: 25, category: 'Food', date: thisMonth(1), note: 'Dinner abroad' });
  await page.getByRole('main').getByLabel('Currency').selectOption('USD');
  await expect(page.getByText('Enter the rate to see the amount in INR.')).toBeVisible();
  await page.getByLabel(/Exchange rate/).fill('84');
  await expect(page.getByText('That is ₹2,100 in INR.')).toBeVisible();
  await form.save();
  await expect(page).toHaveURL(/\/expenses$/);
  const row = page.getByRole('row', { name: /Dinner abroad/ });
  await expect(row).toContainText('$25.00');
  await expect(row).toContainText('₹2,100');

  await form.add({ amount: 1000, category: 'Food', date: thisMonth(2), note: 'Local lunch' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  await expect(page.locator('main')).toContainText('₹3,100');
});

test('the settings control is reachable and accessible on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Settings' }).click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet.getByLabel('Currency')).toBeVisible();
  const results = await new AxeBuilder({ page }).include('dialog').withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
});

test('the add-expense form with another currency has no accessibility violations', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/expenses/new');
  await page.getByRole('main').getByLabel('Currency').selectOption('USD');
  await expect(page.getByLabel(/Exchange rate/)).toBeVisible();
  await page.getByRole('button', { name: 'Save expense' }).click();
  await expect(page.getByText('Enter an exchange rate more than 0')).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

const SCREENS = ['/', '/expenses', '/categories', '/reports'];
for (const theme of ['light', 'dark']) {
  test(`screens with converted and unconverted amounts have no violations in ${theme} mode at 390 px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const date = thisMonth(1);
    await page.evaluate(
      ([theme, date]) => {
        localStorage.setItem('paisatrack.theme', theme);
        localStorage.setItem(
          'paisatrack.expenses',
          JSON.stringify([
            {
              id: 'a',
              date,
              amount: 25,
              currency: 'USD',
              rate: 84,
              rateBase: 'INR',
              categoryId: 'food',
              paymentMethod: 'UPI',
              note: 'Converted',
              createdAt: 1,
            },
            {
              id: 'b',
              date,
              amount: 30,
              currency: 'EUR',
              categoryId: 'food',
              paymentMethod: 'UPI',
              note: 'Waiting',
              createdAt: 2,
            },
            {
              id: 'c',
              date,
              amount: 500,
              categoryId: 'rent',
              paymentMethod: 'UPI',
              note: 'Rupees',
              createdAt: 3,
            },
          ]),
        );
      },
      [theme, date],
    );
    for (const path of SCREENS) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('status').filter({ hasText: 'not converted' })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(results.violations, path).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `${path} scrolls sideways`).toBe(false);
    }
  });
}
