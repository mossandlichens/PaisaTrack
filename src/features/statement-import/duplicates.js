// Finds rows that were imported before or that repeat inside the file.
import { normaliseText } from './categorise';

const wordSet = (s) =>
  new Set(
    normaliseText(s)
      .split(' ')
      .filter((w) => w.length >= 2),
  );
const similar = (a, b) => {
  const [x, y] = [wordSet(a), wordSet(b)];
  const small = Math.min(x.size, y.size);
  if (small === 0) return false;
  return [...x].filter((w) => y.has(w)).length >= Math.ceil(small / 2);
};

/**
 * Marks each transaction with `duplicate`: undefined, or { kind, text, select }.
 *  - 'existing': already in the app (same account, date, amount, currency, and the same
 *    reference or a similar description). Not selected.
 *  - 'file': an earlier row of the file has the same reference, date and amount. Not selected.
 *  - 'repeat': looks the same as an earlier row but has no reference. Stays selected.
 */
export function findDuplicates(transactions, existing, { accountId = '', main }) {
  const key = (t, cur) => `${t.date}|${Math.round(t.amount * 100)}|${cur}`;
  const known = new Map();
  for (const e of existing) {
    if ((e.accountId || '') !== accountId) continue;
    const k = `${e.date}|${Math.round(Number(e.amount) * 100)}|${e.currency || 'INR'}`;
    if (!known.has(k)) known.set(k, []);
    known.get(k).push(e);
  }
  const seen = new Map();
  return transactions.map((t) => {
    if (t.errors.length || t.amount === null || !t.date) return t;
    const cur = t.currency || main;
    const k = key(t, cur);
    const sameDay = known.get(k) ?? [];
    const match = sameDay.find((e) =>
      t.reference && e.reference
        ? e.reference === t.reference
        : similar(t.description, e.note ?? ''),
    );
    if (match)
      return { ...t, duplicate: { kind: 'existing', text: 'Already imported', select: false } };
    const earlier = seen.get(k) ?? [];
    let found;
    for (const p of earlier) {
      if (t.reference && p.reference === t.reference) {
        found = { kind: 'file', text: `Duplicate of row ${p.rowNo}`, select: false };
        break;
      }
      if (
        !t.reference &&
        !p.reference &&
        normaliseText(p.description) === normaliseText(t.description)
      ) {
        found = { kind: 'repeat', text: 'Repeated in file', select: true };
      }
    }
    seen.set(k, [...earlier, t]);
    return found ? { ...t, duplicate: found } : t;
  });
}
