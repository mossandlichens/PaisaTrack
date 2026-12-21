import { expect, test, thisMonth } from './fixtures';

test('E2E-01 adds an expense and updates the dashboard total @smoke', async ({
  page,
  form,
  list,
}) => {
  await form.add({ amount: 250, category: 'Food', date: thisMonth(1), note: 'Lunch' });
  await expect(page).toHaveURL(/\/expenses$/);
  await expect(list.row('Lunch')).toContainText('₹250');

  await page.goto('/');
  await expect(page.getByTestId('stat-spent-this-month')).toHaveText('₹250');
});

test('E2E-02 shows validation errors and saves nothing', async ({ page, form }) => {
  await form.open();
  await form.fill({ amount: 0 });
  await form.save();
  await expect(page.getByText('Enter an amount more than ₹0')).toBeVisible();
  await expect(page.getByText('Choose a category')).toBeVisible();
  await expect(page.getByLabel('Amount')).toBeFocused();
  await expect(page).toHaveURL(/\/expenses\/new$/);
  expect(await page.evaluate(() => localStorage.getItem('paisatrack.expenses'))).toBe('[]');
});

test('E2E-03 edits and deletes an expense', async ({ page, form, list }) => {
  await form.add({ amount: 500, category: 'Transport', date: thisMonth(2), note: 'Metro' });

  await page.getByRole('link', { name: 'Edit Metro' }).click();
  await expect(page.getByRole('heading', { name: 'Edit expense' })).toBeVisible();
  await form.fill({ amount: 650, note: 'Metro card' });
  await form.save();
  await expect(list.row('Metro card')).toContainText('₹650');

  await page.getByRole('button', { name: 'Delete Metro card' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this expense?' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No expenses yet')).toBeVisible();
});

test('E2E-04 keeps data after a reload', async ({ page, form, list }) => {
  await form.add({
    amount: 1850,
    category: 'Bills',
    date: thisMonth(3),
    payment: 'Net banking',
    note: 'Electricity bill',
  });
  await page.reload();
  await expect(list.row('Electricity bill')).toContainText('Net banking');
});
