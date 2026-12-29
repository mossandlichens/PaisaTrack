// The rows of the preview: building them, checking them after an edit, counting them, and
// turning the selected ones into expenses. Pure functions; the date is never read from the clock.
import { categorise } from './categorise';
import { findDuplicates } from './duplicates';
import { checkBalances } from './normalise';
import { formatMoney } from '../../lib/currency';

let counter = 0;
export const rowId = () => `r${++counter}`;

/** Errors of a row, given the main currency (a foreign row needs a rate). */
export function validateRow(row, { main }) {
  const errors = [];
  if (!row.date)
    errors.push(
      `Date '${row.dateText ?? ''}' is not a valid date. Enter a date.`.replace(
        "Date '' is not a valid date. Enter a date.",
        'Date is missing. Enter a date.',
      ),
    );
  if (row.amount === null || row.amount === undefined || Number.isNaN(row.amount))
    errors.push('Amount is missing or not a number');
  else if (!(row.amount > 0)) errors.push('Amount must be more than 0');
  const cur = row.currency || main;
  if (row.direction !== 'in' && cur !== main && !(Number(row.rate) > 0))
    errors.push('Enter the exchange rate');
  return errors;
}

/**
 * Rows for the preview. Reading errors from the file are kept; everything else is checked again.
 * Money in is skipped, duplicates are not selected, and rows with errors stay selected so that
 * they have to be fixed or excluded before importing.
 */
export function buildPreviewRows(
  transactions,
  { categories, rules, expenses, accountId, main, accountCurrency },
) {
  const withDuplicates = findDuplicates(
    transactions.map((t) => ({ ...t, currency: t.currency || accountCurrency || main })),
    expenses,
    { accountId, main },
  );
  const { mismatched } = checkBalances(withDuplicates);
  return withDuplicates.map((t) => {
    const cat = categorise(
      { description: t.description, fileCategory: t.categoryName },
      { rules, categories, expenses },
    );
    const row = {
      id: rowId(),
      rowNo: t.rowNo,
      date: t.date,
      dateText: t.dateText,
      description: t.description,
      amount: t.amount,
      currency: t.currency,
      rate: '',
      direction: t.direction,
      reference: t.reference,
      balance: t.balance,
      categoryId: cat.categoryId,
      categorySource: cat.source,
      duplicate: t.duplicate,
      warnings: mismatched.has(t.rowNo) ? ['Balance does not match'] : [],
      errors: t.errors,
      selected: true,
      edited: false,
    };
    if (row.direction === 'in') row.selected = false;
    else if (row.duplicate && row.duplicate.select === false) row.selected = false;
    row.errors = row.errors.length ? row.errors : validateRow(row, { main });
    return row;
  });
}

/** Applies an edit to one row and checks it again. */
export function editRow(row, changes, { main }) {
  const next = { ...row, ...changes, edited: true };
  if ('date' in changes) next.dateText = changes.date;
  if ('categoryId' in changes) next.categorySource = 'user';
  next.errors = validateRow(next, { main });
  return next;
}

export const rowState = (row) => {
  if (row.direction === 'in') return 'money-in';
  if (row.errors.length) return 'error';
  if (row.duplicate && !row.selected) return 'duplicate';
  return row.selected ? 'ready' : 'excluded';
};

/** The numbers of the summary. A row counts once: imported, failed, skipped or duplicate. */
export function countRows(rows) {
  const c = { total: rows.length, imported: 0, failed: 0, skipped: 0, duplicates: 0 };
  for (const r of rows) {
    if (r.selected && !r.errors.length && r.direction !== 'in') c.imported++;
    else if (r.errors.length) c.failed++;
    else if (r.direction === 'in') c.skipped++;
    else if (r.duplicate && r.duplicate.select === false) c.duplicates++;
    else c.skipped++;
  }
  return c;
}

/** Selected rows that still have an error. The import cannot start while there are any. */
export const blockingRows = (rows) =>
  rows.filter((r) => r.selected && r.direction !== 'in' && r.errors.length);

export const needsReview = (row) => row.categorySource === 'other' && row.direction !== 'in';

/** The expenses to save: one for each selected row that is ready. */
export function buildExpenses(rows, { accountId, importId, main, paymentMethod = 'Net banking' }) {
  return rows
    .filter((r) => r.selected && !r.errors.length && r.direction !== 'in')
    .map((r) => {
      const cur = r.currency || main;
      return {
        date: r.date,
        amount: r.amount,
        currency: cur,
        ...(cur !== main ? { rate: Number(r.rate), rateBase: main } : {}),
        categoryId: r.categoryId,
        paymentMethod,
        note: r.description.slice(0, 120),
        ...(accountId ? { accountId } : {}),
        ...(r.reference ? { reference: r.reference } : {}),
        ...(r.balance !== null && r.balance !== undefined ? { balance: r.balance } : {}),
        importId,
      };
    });
}

/** Currencies of the rows that will be imported, for the confirm step: "112 in EUR, 6 in USD". */
export function currencyBreakdown(rows, main) {
  const counts = new Map();
  for (const r of rows) {
    if (!(r.selected && !r.errors.length && r.direction !== 'in')) continue;
    const cur = r.currency || main;
    counts.set(cur, (counts.get(cur) ?? 0) + 1);
  }
  return [...counts].map(([code, n]) => ({ code, count: n }));
}

export const money = formatMoney;

/** Roughly how many bytes the expenses will add to local storage. */
export const estimateBytes = (expenses) => JSON.stringify(expenses).length;
export const STORAGE_BUDGET = 4 * 1024 * 1024;

/** The reason for each kind of row that was not imported, with counts, for the summary. */
export function skipReasons(rows) {
  const reasons = new Map();
  const add = (t) => reasons.set(t, (reasons.get(t) ?? 0) + 1);
  for (const r of rows) {
    if (r.selected && !r.errors.length && r.direction !== 'in') continue;
    if (r.errors.length) add(`${r.errors[0]} (excluded by you)`);
    else if (r.direction === 'in') add('Money in (skipped)');
    else if (r.duplicate && r.duplicate.select === false)
      add(
        r.duplicate.kind === 'existing' ? 'Already imported' : r.duplicate.text.replace(/\d+/, 'N'),
      );
    else add('Excluded by you');
  }
  return [...reasons].map(([text, count]) => ({ text, count }));
}
