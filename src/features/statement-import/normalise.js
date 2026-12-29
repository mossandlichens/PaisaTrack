// Turns table rows into transactions using a column mapping. Pure: no storage, no clock.
import { parseAmount, parseDate, DATE_FORMATS } from './parse-values';
import { isSupportedCurrency } from '../../lib/currency';

const OUT = /^(dr|debit|withdrawal|withdraw|paid out|out|d|db|soll)\.?$/i;
const IN = /^(cr|credit|deposit|paid in|in|c|haben)\.?$/i;
const cell = (row, i) => (i === undefined || i < 0 ? '' : String(row[i] ?? '').trim());

export function dateHelp(format) {
  return DATE_FORMATS[format] ?? DATE_FORMATS.DMY;
}

/**
 * mapping: { date, description, amount, debit, credit, type, currency, reference, category, balance }
 * (column indexes), plus options: { layout, dateFormat, decimal, currency (default), flip, firstRow, lastRow }.
 * Rows with no date and no amount (blank lines, totals, notes) are left out.
 */
export function normaliseRows(rows, mapping, options) {
  const {
    layout = 'signed',
    dateFormat = 'DMY',
    decimal = '.',
    currency: fallback,
    flip = false,
    firstRow = 0,
    lastRow,
  } = options;
  const out = [];
  const end = lastRow === undefined ? rows.length : Math.min(rows.length, lastRow + 1);
  for (let i = firstRow; i < end; i++) {
    const row = rows[i];
    const dateText = cell(row, mapping.date);
    const desc = cell(row, mapping.description);
    const moneyCells = [
      cell(row, mapping.amount),
      cell(row, mapping.debit),
      cell(row, mapping.credit),
    ];
    if (!dateText && moneyCells.every((c) => !c)) continue;
    const errors = [];
    const date = parseDate(dateText, dateFormat);
    if (!dateText) errors.push('Date is missing. Enter it as ' + dateHelp(dateFormat) + '.');
    else if (!date)
      errors.push(`Date '${dateText}' is not a valid date. Enter it as ${dateHelp(dateFormat)}.`);

    let amount = null;
    let direction = null;
    let currency = cell(row, mapping.currency).toUpperCase();
    if (layout === 'split') {
      const d = parseAmount(moneyCells[1], decimal);
      const c = parseAmount(moneyCells[2], decimal);
      if (d && c && d.value > 0 && c.value > 0)
        errors.push('Both debit and credit have an amount. Keep one.');
      else if (d && d.value > 0) [amount, direction] = [d.value, 'out'];
      else if (c && c.value > 0) [amount, direction] = [c.value, 'in'];
      else if (!d && !c) errors.push('Amount is missing or not a number');
      else errors.push('Amount must be more than 0');
      currency = currency || d?.currency || c?.currency || '';
    } else {
      const a = parseAmount(moneyCells[0], decimal);
      if (!a) errors.push('Amount is missing or not a number');
      else if (a.value === 0) errors.push('Amount must be more than 0');
      else {
        amount = a.value;
        currency = currency || a.currency || '';
        if (layout === 'typed') {
          const t = cell(row, mapping.type);
          if (OUT.test(t)) direction = 'out';
          else if (IN.test(t)) direction = 'in';
          else errors.push(`Transaction type '${t}' is not recognised. Use debit or credit.`);
        } else if (a.side) direction = a.side === 'dr' ? 'out' : 'in';
        else direction = a.negative ? 'out' : 'in';
      }
    }
    if (direction && flip && layout === 'signed') direction = direction === 'out' ? 'in' : 'out';
    if (currency && !isSupportedCurrency(currency)) {
      errors.push(`Currency '${currency}' is not supported.`);
      currency = '';
    }
    const balance = parseAmount(cell(row, mapping.balance), decimal);
    out.push({
      rowNo: i + 1,
      date,
      dateText,
      description: desc,
      amount,
      direction,
      currency: currency || fallback || '',
      reference: cell(row, mapping.reference),
      categoryName: cell(row, mapping.category),
      balance: balance ? (balance.negative ? -balance.value : balance.value) : null,
      errors,
    });
  }
  return out;
}

/**
 * Checks the running balance. Returns the row numbers that do not add up and whether the
 * opposite sign convention would fit better. Statements may run oldest first or newest first.
 */
export function checkBalances(transactions) {
  const withBalance = transactions.filter(
    (t) => t.balance !== null && t.amount !== null && t.direction,
  );
  if (withBalance.length < 3) return { mismatched: new Set(), suggestFlip: false };
  const run = (list, sign) => {
    const bad = new Set();
    let ok = 0;
    for (let i = 1; i < list.length; i++) {
      const move = (list[i].direction === 'in' ? 1 : -1) * sign * list[i].amount;
      if (Math.abs(list[i - 1].balance + move - list[i].balance) < 0.011) ok++;
      else bad.add(list[i].rowNo);
    }
    return { ok, bad };
  };
  const options = [
    { ...run(withBalance, 1), sign: 1 },
    { ...run([...withBalance].reverse(), 1), sign: 1 },
    { ...run(withBalance, -1), sign: -1 },
    { ...run([...withBalance].reverse(), -1), sign: -1 },
  ];
  const best = options.reduce((a, b) => (b.ok > a.ok ? b : a));
  const normal = Math.max(options[0].ok, options[1].ok);
  const flipped = Math.max(options[2].ok, options[3].ok);
  const suggestFlip = flipped > normal;
  // Only warn when most rows do add up in some order, so a file with no useful balances stays quiet.
  const total = withBalance.length - 1;
  if (best.ok < total * 0.5) return { mismatched: new Set(), suggestFlip: false };
  return { mismatched: suggestFlip ? new Set() : best.bad, suggestFlip };
}
