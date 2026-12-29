import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

// The wizard has six steps, so a whole import takes longer than one page check.
test.setTimeout(60_000);

const day = (back) => {
  const d = new Date();
  d.setDate(d.getDate() - back);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const statement = () =>
  [
    'Date,Description,Withdrawal,Deposit,Balance',
    `${day(5)},SWIGGY ORDER 8841,640.00,,9360.00`,
    `${day(4)},ELECTRICITY BOARD BILL,1850.00,,7510.00`,
    `${day(3)},SALARY CREDIT,,50000.00,57510.00`,
    `${day(2)},UBER TRIP,310.50,,57199.50`,
    `${day(1)},UBER TRIP,310.50,,56889.00`,
  ].join('\n');

const upload = (page, text, name = 'statement.csv') =>
  page.locator('#statement-file').setInputFiles({
    name,
    mimeType: 'text/csv',
    buffer: Buffer.from(text),
  });

async function toPreview(page, text = statement()) {
  await page.goto('/import');
  await upload(page, text);
  await page.getByRole('button', { name: 'Next: choose method' }).click();
  await page.getByRole('button', { name: 'Next: map columns' }).click();
  await page.getByLabel('Account name').fill('HDFC Savings');
  await page.getByRole('button', { name: 'Add account' }).click();
  await page.getByRole('button', { name: 'Next: validate and preview' }).click();
  await expect(page.getByRole('heading', { name: /Validate and preview/ })).toBeVisible();
}

test('E2E-I1 imports a bank statement end to end @smoke', async ({ page }) => {
  await toPreview(page);
  await expect(page.getByRole('row', { name: /SWIGGY ORDER/ })).toContainText('Ready');
  await expect(page.getByRole('row', { name: /SALARY CREDIT/ })).toContainText('Skipped');
  await page.getByRole('button', { name: 'Next: confirm' }).click();
  await expect(page.getByTestId('confirm-headline')).toContainText(
    'Import 4 transactions into HDFC Savings',
  );
  await page.getByRole('button', { name: 'Import 4 transactions' }).click();
  await expect(page.getByTestId('import-result')).toHaveText('Imported 4 of 5 transactions');
  await page.getByRole('link', { name: 'View expenses' }).click();
  await expect(page.getByRole('row', { name: /ELECTRICITY BOARD BILL/ })).toContainText('Imported');
});

test('E2E-I2 nothing leaves the browser while importing', async ({ page }) => {
  const outside = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.origin !== new URL(page.url()).origin && !r.url().startsWith('data:'))
      outside.push(r.url());
    if (r.method() !== 'GET') outside.push(`${r.method()} ${r.url()}`);
  });
  await toPreview(page);
  await page.getByRole('button', { name: 'Next: confirm' }).click();
  await page.getByRole('button', { name: 'Import 4 transactions' }).click();
  await expect(page.getByTestId('import-result')).toBeVisible();
  expect(outside).toEqual([]);
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(stored).not.toContain('SALARY CREDIT');
});

test('E2E-I3 blocks the import while a row has an error, then lets it be excluded', async ({
  page,
}) => {
  await toPreview(page, `${statement()}\nnot-a-date,BROKEN ROW,12.00,,1.00`);
  await expect(page.getByRole('alert').filter({ hasText: 'with errors' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next: confirm' })).toBeDisabled();
  await page.getByRole('button', { name: /^Exclude row \d+: BROKEN ROW/ }).click();
  await expect(page.getByRole('button', { name: 'Next: confirm' })).toBeEnabled();
});

test('E2E-I4 flags a duplicate against existing expenses and leaves it out', async ({ page }) => {
  await toPreview(page);
  await page.getByRole('button', { name: 'Next: confirm' }).click();
  await page.getByRole('button', { name: 'Import 4 transactions' }).click();
  await expect(page.getByTestId('import-result')).toBeVisible();
  // The same file again: the account already exists and every row is a duplicate.
  await page.goto('/import');
  await upload(page, statement());
  await page.getByRole('button', { name: 'Next: choose method' }).click();
  await page.getByRole('button', { name: 'Next: map columns' }).click();
  await page.getByLabel('Import into').selectOption({ label: 'HDFC Savings (INR)' });
  await page.getByRole('button', { name: 'Next: validate and preview' }).click();
  await expect(page.getByRole('row', { name: /ELECTRICITY BOARD BILL/ })).toContainText(
    'Duplicate',
  );
});

test('E2E-I5 undoes an import from the history', async ({ page }) => {
  await toPreview(page);
  await page.getByRole('button', { name: 'Next: confirm' }).click();
  await page.getByRole('button', { name: 'Import 4 transactions' }).click();
  await page.getByRole('main').getByRole('link', { name: 'Import history' }).last().click();
  await page.getByRole('button', { name: 'Undo import statement.csv' }).click();
  const dialog = page.getByRole('dialog', { name: 'Undo this import?' });
  await dialog.getByRole('button', { name: 'Undo import' }).click();
  await expect(page.getByText('Undone', { exact: true })).toBeVisible();
  await page.goto('/expenses');
  await expect(page.getByText('No expenses yet')).toBeVisible();
});

test('E2E-I6 rejects a file that is not a statement', async ({ page }) => {
  await page.goto('/import');
  await upload(page, 'just some words, nothing tabular', 'notes.csv');
  await expect(page.getByRole('alert')).toBeVisible();
});

test('E2E-I7 import screens have no accessibility violations at 390 px in light and dark', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    await toPreview(page);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(r.violations, `${scheme} preview`).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    for (const path of ['/accounts', '/imports']) {
      await page.goto(path);
      const p = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(p.violations, `${scheme} ${path}`).toEqual([]);
    }
    await page.evaluate(() => localStorage.clear());
  }
});
