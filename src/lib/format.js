const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** ₹ with Indian digit grouping, e.g. 100000 -> "₹1,00,000". */
export function formatINR(amount) {
  const n = Number(amount);
  return inr.format(Number.isFinite(n) ? n : 0);
}

/** Compact thousands for chart labels, e.g. 38950 -> "39.0k". */
export function formatK(amount) {
  return `${(Number(amount) / 1000).toFixed(1)}k`;
}

/** "2026-12-21" -> "21 Dec". */
export function formatDate(iso) {
  const d = parseISODate(iso);
  if (!d) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** "2026-12" -> "December 2026". */
export function formatMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

/** "2026-12" -> "Dec". */
export function formatMonthShort(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
}

export function parseISODate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : null;
}

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function monthKeyOf(iso) {
  return iso.slice(0, 7);
}

export function currentMonthKey(now = new Date()) {
  return toISODate(now).slice(0, 7);
}

/** Month key `offset` months away from `key` (negative = earlier). */
export function shiftMonth(key, offset) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + offset, 1);
  return toISODate(d).slice(0, 7);
}
