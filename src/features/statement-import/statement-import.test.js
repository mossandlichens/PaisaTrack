import { describe, expect, it } from 'vitest';
import {
  readCsv,
  sniffType,
  checkFile,
  checkRows,
  detectStatement,
  normaliseRows,
  checkBalances,
  parseAmount,
  parseDate,
  makeTemplate,
  findTemplate,
  matchRule,
  buildPreviewRows,
  editRow,
  countRows,
  blockingRows,
  buildExpenses,
  sampleCsv,
  rowState,
} from './index';
import { detectDateFormat, detectDecimal } from './parse-values';
import { categorise } from './categorise';
import { defaultCategories } from '../../lib/constants';

const categories = defaultCategories('EUR');
const table = (text) => readCsv(text).rows;
const bytes = (s) => new TextEncoder().encode(s);

// Synthetic statements. No real bank data.
const withPreamble = `Example Bank
Account holder: Test Person
Account no: 1234567890123
Statement 01/12/2026 to 25/12/2026

Txn Date,Narration,Withdrawal,Deposit,Balance,Ref no.
25/12/2026,SWIGGY ORDER 4412,"1.234,56",,"8.765,44",UPI/4412
24/12/2026,SALARY DEC,,"2.450,00","10.000,00",NEFT/1180
23/12/2026,REWE MARKT,"48,90",,"7.550,00",CARD/8841
`;

describe('read and sniff', () => {
  it('UT-S1 reads quotes, a BOM, semicolons and tabs', () => {
    expect(readCsv('\uFEFFa;b\n"x;y";2\n').rows).toEqual([
      ['a', 'b'],
      ['x;y', '2'],
    ]);
    expect(readCsv('a\tb\n1\t2').delimiter).toBe('\t');
    expect(readCsv('a,b\n"line1\nline2",2').rows[1][0]).toBe('line1\nline2');
  });
  it('UT-S2 recognises the type from the content, not the name', () => {
    expect(sniffType(new Uint8Array([0x50, 0x4b, 3, 4, 0]))).toBe('xlsx');
    expect(sniffType(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]))).toBe('xls');
    expect(sniffType(bytes('%PDF-1.7'))).toBe('pdf');
    expect(sniffType(bytes('date,amount\n1,2'))).toBe('csv');
    expect(sniffType(new Uint8Array(Array.from({ length: 200 }, (_, i) => i % 7)))).toBe(
      'unsupported',
    );
  });
  it('UT-S3 refuses large and unsupported files with a message', () => {
    expect(checkFile({ size: 12 * 1024 * 1024, type: 'csv' })).toBe(
      'Files up to 10 MB are supported.',
    );
    expect(checkFile({ size: 10, type: 'unsupported' })).toMatch(/not supported/);
    expect(checkFile({ size: 10, type: 'csv' })).toBeUndefined();
    expect(checkRows(20001)).toMatch(/20,000/);
  });
});

describe('detection', () => {
  it('UT-S4 finds the header after a preamble and the columns', () => {
    const d = detectStatement(table(withPreamble), { currency: 'EUR' });
    expect(d.headerRow).toBe(4);
    expect(d.mapping).toMatchObject({
      date: 0,
      description: 1,
      debit: 2,
      credit: 3,
      balance: 4,
      reference: 5,
    });
    expect(d.layout).toBe('split');
    expect(d.dateFormat).toBe('DMY');
    expect(d.decimal).toBe(',');
    expect(d.confident).toBe(true);
  });
  it('UT-S5 understands other wordings', () => {
    const d = detectStatement(
      table(
        'Booking date,Purpose,Amount (EUR)\n25.12.2026,Rent,"-900,00"\n24.12.2026,Gym,"-30,00"',
      ),
    );
    expect(d.mapping).toMatchObject({ date: 0, description: 1, amount: 2 });
    expect(d.currency).toBe('EUR');
    expect(d.layout).toBe('signed');
    expect(d.confident).toBe(true);
  });
  it('UT-S6 reads a file with no header from the values', () => {
    const d = detectStatement(
      table(
        '25/12/2026,Coffee shop downtown,-4.20,95.80\n24/12/2026,Bookshop on main street,-12.00,100.00\n23/12/2026,Bus pass monthly,-40.00,112.00',
      ),
    );
    expect(d.headerFound).toBe(false);
    expect(d.mapping).toMatchObject({ date: 0, description: 1, amount: 2 });
  });
  it('UT-S7 says why it is not confident', () => {
    const d = detectStatement(table('foo,bar\n1,2\n3,4'));
    expect(d.confident).toBe(false);
    expect(d.reasons[0]).toMatch(/could not find a date column/);
  });
  it('UT-S8 date formats: day first, month first, ISO, names, serials, and the region tie-break', () => {
    expect(detectDateFormat(['25/12/2026', '03/01/2027']).format).toBe('DMY');
    expect(detectDateFormat(['12/25/2026', '01/03/2027']).format).toBe('MDY');
    expect(detectDateFormat(['2026-12-25']).format).toBe('YMD');
    const tie = detectDateFormat(['03/04/2026', '05/06/2026'], 'MDY');
    expect(tie).toMatchObject({ format: 'MDY', ambiguous: true });
    expect(parseDate('25 Dec 2026')).toBe('2026-12-25');
    expect(parseDate('Dec 25, 2026')).toBe('2026-12-25');
    expect(parseDate('46381')).toBe('2026-12-25');
    expect(parseDate('31/02/2026', 'DMY')).toBeNull();
  });
  it('UT-S9 number formats', () => {
    const cases = [
      ['1,23,456.78', '.', 123456.78],
      ['1.234,56', ',', 1234.56],
      ['1 234,56', ',', 1234.56],
      ['500.00', '.', 500],
    ];
    for (const [text, dec, value] of cases) expect(parseAmount(text, dec).value).toBe(value);
    expect(parseAmount('(500.00)').negative).toBe(true);
    expect(parseAmount('500.00-').negative).toBe(true);
    expect(parseAmount('500.00 Dr')).toMatchObject({ value: 500, side: 'dr' });
    expect(parseAmount('€12,50', ',')).toMatchObject({ value: 12.5, currency: 'EUR' });
    expect(parseAmount('abc')).toBeNull();
    expect(detectDecimal(['1.234,56', '12,50'])).toBe(',');
    expect(detectDecimal(['1,234.56', '12.50'])).toBe('.');
  });
});

describe('normalise', () => {
  const rows = table(withPreamble);
  const d = detectStatement(rows, { currency: 'EUR' });
  const read = (opts = {}) => normaliseRows(rows, d.mapping, { ...d, currency: 'EUR', ...opts });
  it('UT-S10 debit and credit columns become money out and money in', () => {
    const t = read();
    expect(t.map((x) => [x.amount, x.direction])).toEqual([
      [1234.56, 'out'],
      [2450, 'in'],
      [48.9, 'out'],
    ]);
    expect(t[0]).toMatchObject({ date: '2026-12-25', reference: 'UPI/4412', currency: 'EUR' });
  });
  it('UT-S11 signed amount and type column layouts', () => {
    const signed = normaliseRows(
      table('d,a\n25/12/2026,-5.00\n24/12/2026,7.00'),
      { date: 0, amount: 1 },
      { layout: 'signed', dateFormat: 'DMY', decimal: '.', firstRow: 1 },
    );
    expect(signed.map((x) => x.direction)).toEqual(['out', 'in']);
    const typed = normaliseRows(
      table('d,a,t\n25/12/2026,5.00,DR\n24/12/2026,7.00,CR\n23/12/2026,1.00,??'),
      { date: 0, amount: 1, type: 2 },
      { layout: 'typed', dateFormat: 'DMY', decimal: '.', firstRow: 1 },
    );
    expect(typed.map((x) => x.direction)).toEqual(['out', 'in', null]);
    expect(typed[2].errors[0]).toMatch(/not recognised/);
  });
  it('UT-S12 messages for a bad date and a bad amount', () => {
    const t = normaliseRows(
      table('d,a\n31/02/2026,5\n25/12/2026,abc\n25/12/2026,0'),
      { date: 0, amount: 1 },
      { layout: 'signed', dateFormat: 'DMY', decimal: '.', firstRow: 1 },
    );
    expect(t[0].errors[0]).toBe(
      "Date '31/02/2026' is not a valid date. Enter it as day/month/year.",
    );
    expect(t[1].errors[0]).toBe('Amount is missing or not a number');
    expect(t[2].errors[0]).toBe('Amount must be more than 0');
  });
  it('UT-S13 first and last rows are respected and blank lines are skipped', () => {
    expect(read({ firstRow: 6 })).toHaveLength(2);
    expect(read({ lastRow: 5 })).toHaveLength(1);
  });
  it('UT-S14 the balance check finds a row that does not add up and a flipped sign', () => {
    const t = read();
    expect(checkBalances(t).mismatched.size).toBe(0);
    const flipped = [
      { rowNo: 1, amount: 0, direction: 'in', balance: 100 },
      { rowNo: 2, amount: 10, direction: 'in', balance: 90 },
      { rowNo: 3, amount: 20, direction: 'in', balance: 70 },
      { rowNo: 4, amount: 30, direction: 'out', balance: 100 },
    ];
    expect(checkBalances(flipped).suggestFlip).toBe(true);
  });
});

describe('templates', () => {
  const header = ['Txn Date', 'Narration', 'Withdrawal', 'Deposit', 'Balance'];
  const options = { layout: 'split', dateFormat: 'DMY', decimal: ',' };
  it('UT-S15 saves a template and reuses it only for the same header and a mapping that still fits', () => {
    const t = makeTemplate({
      name: ' Salary account ',
      header,
      mapping: { date: 0, description: 1, debit: 2, credit: 3 },
      options,
      accountId: 'a1',
    });
    expect(t.name).toBe('Salary account');
    expect(findTemplate([t], ['txn date', 'NARRATION', 'withdrawal', 'deposit', 'balance'])).toBe(
      t,
    );
    expect(findTemplate([t], ['Date', 'Details', 'Amount'])).toBeUndefined();
    expect(findTemplate([t], ['Txn Date', 'Narration'])).toBeUndefined();
    expect(JSON.stringify(t)).not.toMatch(/SWIGGY/);
  });
});

describe('categories, duplicates and the preview', () => {
  const ctx = {
    categories,
    rules: [],
    expenses: [],
    accountId: 'a1',
    main: 'EUR',
    accountCurrency: 'EUR',
  };
  const tx = (o) => ({
    rowNo: 1,
    date: '2026-12-25',
    dateText: '25/12/2026',
    description: 'Coffee shop',
    amount: 10,
    direction: 'out',
    currency: 'EUR',
    reference: '',
    categoryName: '',
    balance: null,
    errors: [],
    ...o,
  });
  it('UT-S16 the first rule wins and a deleted category is ignored', () => {
    const rules = [
      { text: 'amazon', categoryId: 'shopping' },
      { text: 'amazon prime', categoryId: 'bills' },
    ];
    expect(matchRule('AMAZON PRIME VIDEO', rules, categories).categoryId).toBe('shopping');
    expect(matchRule('UBER', [{ text: 'uber', categoryId: 'gone' }], categories)).toBeUndefined();
  });
  it('UT-S17 learns from past notes and falls back to Other', () => {
    const expenses = [{ note: 'Swiggy dinner', categoryId: 'food' }];
    expect(
      categorise({ description: 'SWIGGY ORDER 4412' }, { categories, expenses }).categoryId,
    ).toBe('food');
    expect(categorise({ description: 'UNKNOWN MERCHANT 77' }, { categories, expenses })).toEqual({
      categoryId: 'other',
      source: 'other',
    });
    expect(
      categorise({ description: 'x', fileCategory: 'transport' }, { categories }),
    ).toMatchObject({ categoryId: 'transport', source: 'file' });
  });
  it('UT-S18 existing, in-file and repeated duplicates', () => {
    const existing = [
      {
        date: '2026-12-25',
        amount: 10,
        currency: 'EUR',
        accountId: 'a1',
        note: 'Coffee shop',
        reference: '',
      },
      {
        date: '2026-12-25',
        amount: 10,
        currency: 'EUR',
        accountId: 'a2',
        note: 'Bookstore',
        reference: '',
      },
    ];
    let rows = buildPreviewRows([tx({ description: 'Coffee shop' })], {
      ...ctx,
      expenses: existing,
    });
    expect(rows[0].duplicate.text).toBe('Already imported');
    expect(rows[0].selected).toBe(false);
    rows = buildPreviewRows([tx({ description: 'Bookstore' })], {
      ...ctx,
      accountId: 'a3',
      expenses: existing,
    });
    expect(rows[0].duplicate).toBeUndefined();
    rows = buildPreviewRows(
      [tx({ rowNo: 1, reference: 'R1' }), tx({ rowNo: 2, reference: 'R1' })],
      ctx,
    );
    expect(rows[1].duplicate).toMatchObject({ kind: 'file', text: 'Duplicate of row 1' });
    expect(rows[1].selected).toBe(false);
    rows = buildPreviewRows(
      [tx({ rowNo: 1, description: 'Coffee' }), tx({ rowNo: 2, description: 'Coffee' })],
      ctx,
    );
    expect(rows[1].duplicate.text).toBe('Repeated in file');
    expect(rows[1].selected).toBe(true);
  });
  it('UT-S19 money in is skipped, foreign rows need a rate, and edits revalidate', () => {
    const rows = buildPreviewRows(
      [
        tx({ direction: 'in' }),
        tx({ rowNo: 2, currency: 'USD' }),
        tx({ rowNo: 3, amount: null, errors: ['Amount is missing or not a number'] }),
      ],
      ctx,
    );
    expect(rowState(rows[0])).toBe('money-in');
    expect(rows[1].errors).toEqual(['Enter the exchange rate']);
    const fixed = editRow(rows[1], { rate: '0.94' }, { main: 'EUR' });
    expect(fixed.errors).toEqual([]);
    expect(blockingRows(rows).map((r) => r.rowNo)).toEqual([2, 3]);
  });
  it('UT-S20 counts: imported, failed, skipped, duplicates; and builds expenses', () => {
    const base = [
      tx({ rowNo: 1 }),
      tx({ rowNo: 2, direction: 'in' }),
      tx({ rowNo: 3, reference: 'R', amount: 7 }),
      tx({ rowNo: 4, reference: 'R', amount: 7 }),
      tx({ rowNo: 5, amount: null, errors: ['Amount is missing or not a number'] }),
      tx({ rowNo: 6, amount: 3 }),
    ];
    let rows = buildPreviewRows(base, ctx);
    rows[4] = { ...rows[4], selected: false };
    rows[5] = { ...rows[5], selected: false };
    expect(countRows(rows)).toEqual({
      total: 6,
      imported: 2,
      failed: 1,
      skipped: 2,
      duplicates: 1,
    });
    const expenses = buildExpenses(rows, { accountId: 'a1', importId: 'imp1', main: 'EUR' });
    expect(expenses).toHaveLength(2);
    expect(expenses[0]).toMatchObject({
      accountId: 'a1',
      importId: 'imp1',
      currency: 'EUR',
      paymentMethod: 'Net banking',
    });
    rows = rows.map((r) => ({
      ...r,
      currency: r.rowNo === 1 ? 'USD' : r.currency,
      rate: r.rowNo === 1 ? '0.94' : '',
    }));
    expect(buildExpenses(rows, { importId: 'i', main: 'EUR' })[0]).toMatchObject({
      currency: 'USD',
      rate: 0.94,
      rateBase: 'EUR',
    });
  });
  it('UT-S21 the sample file is recognised with full confidence and imports as it is', () => {
    const csv = sampleCsv({ categories, main: 'EUR', today: new Date('2026-12-29T00:00:00') });
    const d = detectStatement(table(csv), { currency: 'EUR' });
    expect(d.confident).toBe(true);
    expect(Object.keys(d.mapping)).toEqual(
      expect.arrayContaining(['date', 'amount', 'currency', 'category', 'description']),
    );
    const t = normaliseRows(table(csv), d.mapping, { ...d, currency: 'EUR' });
    expect(t.every((x) => x.errors.length === 0 && x.direction === 'out')).toBe(true);
    expect(t.map((x) => x.currency)).toEqual(['EUR', 'EUR', 'USD']);
  });
  it('UT-S22 text from the file stays text and account numbers in a preamble are not in the rows', () => {
    const t = normaliseRows(
      table('d,a,desc\n25/12/2026,-5,"<img src=x onerror=alert(1)>"'),
      { date: 0, amount: 1, description: 2 },
      { layout: 'signed', dateFormat: 'DMY', decimal: '.', firstRow: 1 },
    );
    expect(t[0].description).toBe('<img src=x onerror=alert(1)>');
    const all = JSON.stringify(
      normaliseRows(table(withPreamble), detectStatement(table(withPreamble)).mapping, {
        ...detectStatement(table(withPreamble)),
        currency: 'EUR',
      }),
    );
    expect(all).not.toContain('1234567890123');
  });
});
