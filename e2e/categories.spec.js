import { expect, test, thisMonth } from './fixtures';

test('E2E-05 creates a category with a budget and uses it', async ({ page, form, list }) => {
  await page.goto('/categories');
  await page.getByLabel('Name').fill('Health');
  await page.getByLabel('Monthly budget').fill('3000');
  await page.getByRole('button', { name: 'Pink' }).click();
  await expect(page.getByText('Total budgets will become ₹48,000 a month.')).toBeVisible();
  await page.getByRole('button', { name: 'Add category' }).click();
  await expect(page.getByRole('heading', { name: 'Health' })).toBeVisible();

  await form.add({ amount: 900, category: 'Health', date: thisMonth(4), note: 'Pharmacy' });
  await list.open();
  await page.getByLabel('Category').selectOption({ label: 'Health' });
  await expect(list.row('Pharmacy')).toBeVisible();

  await page.goto('/categories');
  await expect(page.getByRole('article').filter({ hasText: 'Health' })).toContainText(
    '30% used · ₹2,100 left',
  );
});

test('E2E-06 searches, filters and sorts the expense list', async ({ page, form, list }) => {
  await form.add({ amount: 120, category: 'Food', date: thisMonth(5), note: 'Tea' });
  await form.add({ amount: 2499, category: 'Shopping', date: thisMonth(6), note: 'Jacket' });
  await form.add({ amount: 640, category: 'Food', date: thisMonth(7), note: 'Dinner' });

  await list.open();
  await page.getByLabel('Search').fill('din');
  await expect(list.rows()).toHaveCount(2); // header + 1
  await page.getByLabel('Search').fill('');

  await page.getByLabel('Category').selectOption({ label: 'Food' });
  await page.getByLabel('Sort by').selectOption({ label: 'Amount: high to low' });
  const notes = await page.getByRole('table').getByRole('rowheader').allTextContents();
  expect(notes).toEqual(['Dinner', 'Tea']);

  await page.getByLabel('From').fill(thisMonth(6));
  await expect(list.rows()).toHaveCount(2);
  await expect(list.row('Dinner')).toBeVisible();
});
