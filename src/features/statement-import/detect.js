// Finds the header row, the columns, the formats and the layout of a statement table.
import { FIELDS, scoreHeader, normaliseHeader } from './synonyms';
import {
  detectDateFormat,
  detectDecimal,
  parseAmount,
  parseDate,
  preferredDateFormat,
  currencyInHeader,
} from './parse-values';

const SCAN_ROWS = 30;
const cellsOf = (row) => row.map((c) => String(c ?? '').trim());

/** The first row that looks like a header: at least three different fields are named in it. */
export function findHeaderRow(rows) {
  for (let i = 0; i < Math.min(rows.length, SCAN_ROWS); i++) {
    const cells = cellsOf(rows[i]);
    const named = new Set();
    for (const cell of cells) {
      let best = null;
      let score = 0;
      for (const f of FIELDS) {
        const s = scoreHeader(cell, f);
        if (s > score) {
          score = s;
          best = f;
        }
      }
      if (best) named.add(best);
    }
    const next = rows[i + 1];
    if (named.size >= 3 && next && cellsOf(next).filter(Boolean).length >= 2) return i;
  }
  return -1;
}

/** Which column holds each field, judged by header names. Each column is used once. */
export function mapByHeader(header) {
  const cells = cellsOf(header);
  const pairs = [];
  cells.forEach((cell, col) =>
    FIELDS.forEach((f) => {
      const s = scoreHeader(cell, f);
      if (s > 0) pairs.push({ col, field: f, s });
    }),
  );
  pairs.sort((a, b) => b.s - a.s);
  const mapping = {};
  const used = new Set();
  for (const { col, field } of pairs) {
    if (field in mapping || used.has(col)) continue;
    mapping[field] = col;
    used.add(col);
  }
  return mapping;
}

const column = (rows, col) => rows.map((r) => String(r[col] ?? '').trim()).filter(Boolean);

/** Guesses the columns of a file with no usable header, from what the values look like. */
export function mapByContent(rows) {
  const width = Math.max(0, ...rows.slice(0, SCAN_ROWS).map((r) => r.length));
  const sample = rows.slice(0, 200);
  const info = [];
  for (let c = 0; c < width; c++) {
    const v = column(sample, c);
    if (v.length === 0) continue;
    const dates = v.filter((x) => detectDateFormat([x]).matched > 0).length / v.length;
    const dec = detectDecimal(v);
    const nums = v.filter((x) => parseAmount(x, dec)).length / v.length;
    const avg = v.reduce((s, x) => s + x.length, 0) / v.length;
    info.push({ c, dates, nums, avg });
  }
  const mapping = {};
  const date = info.find((i) => i.dates >= 0.8);
  if (date) mapping.date = date.c;
  const text = info.filter((i) => i.nums < 0.5 && i.dates < 0.5).sort((a, b) => b.avg - a.avg)[0];
  if (text) mapping.description = text.c;
  const numeric = info.filter((i) => i.nums >= 0.8 && i.dates < 0.5);
  if (numeric.length >= 1) mapping.amount = numeric[0].c;
  if (numeric.length >= 2) mapping.balance = numeric[numeric.length - 1].c;
  return mapping;
}

function layoutOf(mapping) {
  if (mapping.debit !== undefined && mapping.credit !== undefined) return 'split';
  if (mapping.amount !== undefined && mapping.type !== undefined) return 'typed';
  return 'signed';
}

/**
 * Looks at a table and says how to read it. `confident` is true only when the date,
 * the description and an amount were all found and the values in them could be read.
 */
export function detectStatement(rows, { currency = 'INR' } = {}) {
  const headerRow = findHeaderRow(rows);
  const headerFound = headerRow >= 0;
  const header = headerFound ? rows[headerRow] : [];
  const body = rows.slice(headerFound ? headerRow + 1 : 0);
  const mapping = headerFound ? mapByHeader(header) : mapByContent(body);
  // A header that names the date and amount but not the description still works: use the text column.
  if (headerFound && mapping.description === undefined) {
    const fill = mapByContent(body);
    if (fill.description !== undefined && !Object.values(mapping).includes(fill.description))
      mapping.description = fill.description;
  }
  const layout = layoutOf(mapping);
  const dateFormat = detectDateFormat(
    column(body, mapping.date ?? -1),
    preferredDateFormat(currency),
  );
  const money = [mapping.amount, mapping.debit, mapping.credit].filter((c) => c !== undefined);
  const decimal = detectDecimal(money.flatMap((c) => column(body, c)));
  const readable = money.length
    ? money.flatMap((c) => column(body, c)).filter((v) => parseAmount(v, decimal)).length /
      Math.max(1, money.flatMap((c) => column(body, c)).length)
    : 0;
  const amountHeader = header[mapping.amount ?? mapping.debit ?? -1];
  const detectedCurrency =
    currencyInHeader(amountHeader) || currencyInHeader(header[mapping.currency ?? -1]);
  const hasAmount =
    mapping.amount !== undefined || (mapping.debit !== undefined && mapping.credit !== undefined);
  const missing = [];
  if (mapping.date === undefined) missing.push('We could not find a date column');
  if (mapping.description === undefined) missing.push('We could not find a description column');
  if (!hasAmount) missing.push('We could not find an amount column');
  if (mapping.date !== undefined && dateFormat.matched < 0.9)
    missing.push('Some dates could not be read');
  if (hasAmount && readable < 0.9) missing.push('Some amounts could not be read');
  return {
    headerRow,
    headerFound,
    header: header.map((c) => String(c ?? '').trim()),
    mapping,
    layout,
    dateFormat: dateFormat.format,
    dateAmbiguous: dateFormat.ambiguous,
    decimal,
    currency: detectedCurrency,
    confident: missing.length === 0,
    reasons: missing,
    firstRow: headerFound ? headerRow + 1 : 0,
  };
}

/** Same layout, same name: the header row with punctuation and case removed. */
export const fingerprint = (header) => header.map(normaliseHeader).filter(Boolean).join('|');

export { parseDate };
