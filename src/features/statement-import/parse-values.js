// Reads dates, numbers and currencies as they are written in statements.
import { CURRENCIES, isSupportedCurrency } from '../../lib/currency';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (n) => String(n).padStart(2, '0');

function valid(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d)
    return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}
const fullYear = (y) => (y < 100 ? (y < 70 ? 2000 + y : 1900 + y) : y);

export const DATE_FORMATS = {
  DMY: 'day/month/year',
  MDY: 'month/day/year',
  YMD: 'year-month-day',
};

/** Reads a date written with the given order of day, month and year, or with a month name. */
export function parseDate(value, format = 'DMY') {
  const s = String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!s) return null;
  // 2026-12-25T10:00:00 and "25/12/2026 10:15"
  const text = s.replace(/[T ]\d{1,2}:\d{2}(:\d{2})?(\.\d+)?(Z| ?[AP]M)?$/i, '');
  let m = /^(\d{1,4})[/\-.](\d{1,2})[/\-.](\d{1,4})$/.exec(text);
  if (m) {
    const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (m[1].length === 4) return format === 'YMD' ? valid(a, b, c) : null;
    if (format === 'YMD') return null;
    if (format === 'MDY') return valid(fullYear(c), a, b);
    return valid(fullYear(c), b, a);
  }
  m = /^(\d{1,2})[ \-/.]([A-Za-z]{3,9})\.?,?[ \-/.](\d{2,4})$/.exec(text);
  if (m) {
    const mon = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1;
    return mon ? valid(fullYear(Number(m[3])), mon, Number(m[1])) : null;
  }
  m = /^([A-Za-z]{3,9})\.? (\d{1,2}),? (\d{2,4})$/.exec(text);
  if (m) {
    const mon = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1;
    return mon ? valid(fullYear(Number(m[3])), mon, Number(m[2])) : null;
  }
  m = /^(\d{4})(\d{2})(\d{2})$/.exec(text);
  if (m) return valid(Number(m[1]), Number(m[2]), Number(m[3]));
  // An Excel serial number, such as 46016 for 25 Dec 2026.
  if (/^\d{5}(\.\d+)?$/.test(text)) {
    const serial = Math.floor(Number(text));
    if (serial > 20000 && serial < 80000) {
      const d = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
      return valid(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    }
  }
  return null;
}

/**
 * Chooses the date order that reads every value. When day/month and month/day both fit, the
 * account's region decides ('MDY' for the United States and a few others), and `ambiguous` is true.
 */
export function detectDateFormat(values, prefer = 'DMY') {
  const filled = values.map((v) => String(v ?? '').trim()).filter(Boolean);
  if (filled.length === 0) return { format: prefer, ambiguous: false, matched: 0 };
  const score = (f) => filled.filter((v) => parseDate(v, f) !== null).length;
  const scores = { DMY: score('DMY'), MDY: score('MDY'), YMD: score('YMD') };
  const top = Math.max(...Object.values(scores));
  const best = Object.keys(scores).filter((f) => scores[f] === top);
  const format = best.includes(prefer) ? prefer : best[0];
  const ambiguous = best.includes('DMY') && best.includes('MDY');
  return { format, ambiguous, matched: top / filled.length };
}

/** The date order for people in a currency's region, for when the data cannot tell. */
export const preferredDateFormat = (currency) =>
  ['USD', 'CAD', 'PHP'].includes(currency) ? 'MDY' : 'DMY';

const SYMBOLS = {
  '₹': 'INR',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
  'Rs.': 'INR',
  Rs: 'INR',
  $: 'USD',
};

/** The currency code written in a cell ("€12,50", "USD 5.00", "5.00 EUR"), if any. */
export function currencyInText(value) {
  const s = String(value ?? '');
  const code = /\b([A-Z]{3})\b/.exec(s.toUpperCase());
  if (code && isSupportedCurrency(code[1])) return code[1];
  for (const [symbol, c] of Object.entries(SYMBOLS)) if (s.includes(symbol)) return c;
  return undefined;
}

/** A currency named in a header like "Amount (EUR)". */
export const currencyInHeader = (header) => {
  const m = /\(([A-Za-z]{3})\)/.exec(String(header ?? ''));
  const code = m?.[1].toUpperCase();
  return code && CURRENCIES.some((c) => c.code === code) ? code : undefined;
};

const clean = (v) =>
  String(v ?? '')
    .replace(/[\u00a0\u202f\u2009]/g, ' ')
    .trim();

/** Chooses '.' or ',' as the decimal mark from how the values are written. */
export function detectDecimal(values) {
  const votes = { '.': 0, ',': 0 };
  for (const raw of values) {
    const v = clean(raw).replace(/[^\d.,]/g, '');
    const dot = v.lastIndexOf('.');
    const comma = v.lastIndexOf(',');
    if (dot >= 0 && comma >= 0) votes[dot > comma ? '.' : ','] += 2;
    else if (dot >= 0 || comma >= 0) {
      const sep = dot >= 0 ? '.' : ',';
      const count = v.split(sep).length - 1;
      const after = v.length - v.lastIndexOf(sep) - 1;
      if (count > 1) votes[sep === '.' ? ',' : '.'] += 2;
      else if (after !== 3) votes[sep] += 2;
      else votes[sep === '.' ? ',' : '.'] += 0.5;
    }
  }
  return votes[','] > votes['.'] ? ',' : '.';
}

/**
 * Reads an amount: 1,23,456.78 and 1.234,56 and (500.00) and 500.00- and "500.00 Dr".
 * Returns { value (never negative), negative, side ('dr' | 'cr' | null), currency } or null.
 */
export function parseAmount(value, decimal = '.') {
  const raw = clean(value);
  if (!raw) return null;
  const currency = currencyInText(raw);
  let s = raw
    .replace(/[A-Za-z]{3}\b/g, (w) => (/^(dr|cr)$/i.test(w) ? w : ''))
    .replace(/Rs\.?/g, '');
  let side = null;
  const sm = /\b(dr|cr)\.?\s*$/i.exec(s) || /^\s*(dr|cr)\.?\b/i.exec(s);
  if (sm) {
    side = sm[1].toLowerCase();
    s = s.replace(sm[0], '');
  }
  s = s.replace(/[A-Za-z]/g, '');
  let negative = false;
  if (/^\(.*\)$/.test(s.trim()) || /\(.*\)/.test(s)) negative = true;
  if (/^\s*[-−–]/.test(s) || /[-−–]\s*$/.test(s)) negative = true;
  s = s.replace(/[^\d.,]/g, '');
  if (!/\d/.test(s)) return null;
  const group = decimal === '.' ? ',' : '.';
  s = s.split(group).join('');
  if (decimal === ',') s = s.replace(',', '.');
  // A second decimal mark means it was not a number.
  if ((s.match(/\./g) || []).length > 1) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return { value: n, negative, side, currency };
}
