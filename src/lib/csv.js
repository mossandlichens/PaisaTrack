import { PAYMENT_METHODS } from './constants';
import { parseISODate } from './format';

const HEADERS = ['date', 'amount', 'category', 'payment', 'note'];

function escape(value) {
  const s = String(value ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(expenses, categories) {
  const name = (id) => categories.find((c) => c.id === id)?.name ?? '';
  const rows = expenses.map((e) =>
    [e.date, e.amount, name(e.categoryId), e.paymentMethod, e.note].map(escape).join(','),
  );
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
 * Parse an exported CSV back into expenses.
 * Returns { expenses, skipped } where skipped lists row numbers with a reason.
 */
export function fromCSV(text, categories) {
  const [header, ...rows] = parseRows(text);
  const idx = Object.fromEntries((header ?? []).map((h, i) => [h.trim().toLowerCase(), i]));
  if (!HEADERS.slice(0, 3).every((h) => h in idx)) {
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
    const amount = Number((r[idx.amount] ?? '').replace(/[₹,\s]/g, ''));
    const categoryId = byName.get((r[idx.category] ?? '').trim().toLowerCase());
    const payment = (r[idx.payment] ?? '').trim();
    if (!parseISODate(date)) return skipped.push({ row: rowNo, reason: 'Invalid date' });
    if (!(amount > 0)) return skipped.push({ row: rowNo, reason: 'Amount must be more than 0' });
    if (!categoryId) return skipped.push({ row: rowNo, reason: 'Unknown category' });
    expenses.push({
      date,
      amount,
      categoryId,
      paymentMethod: PAYMENT_METHODS.includes(payment) ? payment : 'UPI',
      note: (r[idx.note] ?? '').trim(),
    });
  });
  return { expenses, skipped };
}
