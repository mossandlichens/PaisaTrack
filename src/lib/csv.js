import { PAYMENT_METHODS } from './constants';
import { DEFAULT_CURRENCY, isSupportedCurrency } from './currency';
import { parseISODate } from './format';

const HEADERS = ['date', 'amount', 'currency', 'rate', 'category', 'payment', 'note'];
// Only these columns have to be there; files from older versions have no currency or rate.
const REQUIRED = ['date', 'amount', 'category'];

function escape(value) {
  let s = String(value ?? '');
  // A description from a bank statement must not run as a formula when the export is opened in a spreadsheet.
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Amounts are in each expense's own currency, with the rate only for expenses in another
 * currency than `main`. Accepts saved expenses or converted ones (saved figures in `original`).
 */
export function toCSV(expenses, categories, main = DEFAULT_CURRENCY) {
  const name = (id) => categories.find((c) => c.id === id)?.name ?? '';
  const rows = expenses.map((e) => {
    const o = e.original ?? {
      amount: e.amount,
      currency: e.currency ?? DEFAULT_CURRENCY,
      rate: e.rate,
      rateBase: e.rateBase,
    };
    const rate = o.currency !== main && o.rate && o.rateBase === main ? o.rate : '';
    return [e.date, o.amount, o.currency, rate, name(e.categoryId), e.paymentMethod, e.note]
      .map(escape)
      .join(',');
  });
  return [HEADERS.join(','), ...rows].join('\n');
}

/** Minimal RFC 4180 parser: handles quotes, escaped quotes, commas and newlines in fields. */
export function parseRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/**
 * Parse an exported CSV back into expenses in `main`'s terms: rows without a currency are in
 * the main currency, rows in another currency keep their rate when the file has one.
 * Returns { expenses, skipped } where skipped lists row numbers with a reason.
 */
export function fromCSV(text, categories, main = DEFAULT_CURRENCY) {
  const [header, ...rows] = parseRows(text);
  const idx = Object.fromEntries((header ?? []).map((h, i) => [h.trim().toLowerCase(), i]));
  if (!REQUIRED.every((h) => h in idx)) {
    return {
      expenses: [],
      skipped: [{ row: 1, reason: 'Missing date, amount or category column' }],
    };
  }
  const byName = new Map(categories.map((c) => [c.name.toLowerCase(), c.id]));
  const expenses = [];
  const skipped = [];
  rows.forEach((r, i) => {
    const rowNo = i + 2;
    const date = (r[idx.date] ?? '').trim();
    const amount = Number((r[idx.amount] ?? '').replace(/[^\d.]/g, ''));
    const currency = (r[idx.currency] ?? '').trim().toUpperCase() || main;
    const rate = Number((r[idx.rate] ?? '').replace(/[^\d.]/g, ''));
    const categoryId = byName.get((r[idx.category] ?? '').trim().toLowerCase());
    const payment = (r[idx.payment] ?? '').trim();
    if (!parseISODate(date)) return skipped.push({ row: rowNo, reason: 'Invalid date' });
    if (!(amount > 0)) return skipped.push({ row: rowNo, reason: 'Amount must be more than 0' });
    if (!categoryId) return skipped.push({ row: rowNo, reason: 'Unknown category' });
    if (!isSupportedCurrency(currency))
      return skipped.push({ row: rowNo, reason: 'Unknown currency' });
    expenses.push({
      date,
      amount,
      currency,
      ...(currency !== main && rate > 0 ? { rate, rateBase: main } : {}),
      categoryId,
      paymentMethod: PAYMENT_METHODS.includes(payment) ? payment : 'UPI',
      note: (r[idx.note] ?? '').trim(),
    });
  });
  return { expenses, skipped };
}
