import { expect, loadSample, test, thisMonth } from './fixtures';

test('E2E-07 shows a budget alert at 80% of a category budget', async ({ page, form }) => {
  await form.add({ amount: 8000, category: 'Food', date: thisMonth(1), note: 'Groceries' });
  await page.goto('/');
  await expect(
    page.getByRole('status').filter({ hasText: 'Food is at 80% of its budget' }),
  ).toContainText('₹2,000 left');
});

test('E2E-08 dashboard shows summary cards and both charts', async ({ page }) => {
  await loadSample(page);
  await expect(page.getByTestId('stat-spent-this-month')).toHaveText('₹38,950');
  await expect(page.getByTestId('stat-budget-left')).toHaveText('₹6,050');
  await expect(page.getByTestId('stat-top-category')).toHaveText('Rent');
  await expect(page.getByRole('img', { name: /Spending by category: Rent ₹15,000/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /Monthly spending:/ })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Food is at 92% of its budget');
});
