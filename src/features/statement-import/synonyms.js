// What header cells are called in statements. Data only: no bank is named here.
// Each list goes from the clearest wording to the loosest. Several languages are covered.

export const SYNONYMS = {
  date: [
    'transaction date',
    'txn date',
    'tran date',
    'booking date',
    'posting date',
    'posted date',
    'trans date',
    'date',
    'value date',
    'buchungstag',
    'buchungsdatum',
    'datum',
    'fecha',
    'data',
  ],
  description: [
    'description',
    'narration',
    'particulars',
    'details',
    'transaction details',
    'transaction description',
    'payee',
    'purpose',
    'memo',
    'remarks',
    'reference text',
    'verwendungszweck',
    'beschreibung',
    'concepto',
    'libelle',
  ],
  amount: ['amount', 'transaction amount', 'amt', 'value', 'betrag', 'importe', 'montant'],
  debit: [
    'debit',
    'withdrawal',
    'withdrawals',
    'paid out',
    'money out',
    'dr',
    'debit amount',
    'withdrawal amt',
    'soll',
    'cargo',
  ],
  credit: [
    'credit',
    'deposit',
    'deposits',
    'paid in',
    'money in',
    'cr',
    'credit amount',
    'deposit amt',
    'haben',
    'abono',
  ],
  type: ['type', 'transaction type', 'dr cr', 'dr/cr', 'cr/dr', 'debit credit', 'txn type'],
  currency: ['currency', 'ccy', 'curr', 'waehrung', 'währung', 'moneda', 'devise'],
  reference: [
    'reference',
    'ref no',
    'ref',
    'reference number',
    'ref number',
    'cheque no',
    'chq no',
    'utr',
    'transaction id',
    'txn id',
    'transaction reference',
    'referenz',
    'beleg',
  ],
  category: ['category', 'kategorie', 'categoria'],
  balance: ['balance', 'closing balance', 'running balance', 'available balance', 'saldo', 'solde'],
};

export const FIELDS = Object.keys(SYNONYMS);

export const normaliseHeader = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9äöüßáéíóúñèàç/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** How well a header cell names a field: 0 for no match, higher for a clearer match. */
export function scoreHeader(cell, field) {
  const text = normaliseHeader(cell);
  if (!text) return 0;
  const list = SYNONYMS[field];
  const exact = list.indexOf(text);
  if (exact >= 0) return 100 - exact;
  const words = text.split(' ');
  let best = 0;
  list.forEach((name, i) => {
    if (name.length < 3 && !words.includes(name)) return;
    if (words.join(' ').includes(name) && (name.includes(' ') || words.includes(name)))
      best = Math.max(best, 50 - i);
  });
  return best;
}
