import { act, renderHook } from '@testing-library/react';
import { DataProvider } from './DataContext';
import { SettingsProvider } from './SettingsProvider';
import { useData } from './data-context';

const wrapper = ({ children }) => (
  <SettingsProvider detected={() => 'EUR'}>
    <DataProvider>{children}</DataProvider>
  </SettingsProvider>
);
const setup = () => renderHook(() => useData(), { wrapper });
const row = (n) => ({
  date: '2026-12-2' + n,
  amount: 5 * n,
  currency: 'EUR',
  categoryId: 'food',
  paymentMethod: 'Net banking',
  note: 'n' + n,
  importId: 'imp1',
});

beforeEach(() => localStorage.clear());

it('UT-D10 an import adds its expenses and its history record together, and undo removes exactly those', () => {
  const { result } = setup();
  act(() => {
    result.current.addExpense({
      date: '2026-12-01',
      amount: 9,
      currency: 'EUR',
      categoryId: 'food',
      paymentMethod: 'Cash',
      note: 'by hand',
    });
  });
  act(() =>
    result.current.commitImport([row(1), row(2), row(3)], {
      id: 'imp1',
      fileName: 'a.csv',
      accountId: '',
      counts: { total: 3, imported: 3 },
    }),
  );
  expect(result.current.expenses).toHaveLength(4);
  expect(result.current.imports[0]).toMatchObject({ id: 'imp1', undone: false, fileName: 'a.csv' });
  act(() => result.current.undoImport('imp1'));
  expect(result.current.expenses).toHaveLength(1);
  expect(result.current.expenses[0].note).toBe('by hand');
  expect(result.current.imports[0].undone).toBe(true);
});

it('UT-D11 editing an imported expense is counted before undo', () => {
  const { result } = setup();
  act(() => result.current.commitImport([row(1), row(2)], { id: 'imp1', counts: {} }));
  const id = result.current.expenses[0].id;
  act(() =>
    result.current.updateExpense(id, { ...result.current.expenses[0], categoryId: 'bills' }),
  );
  expect(result.current.editedInImport('imp1')).toBe(1);
  expect(result.current.expenses.find((e) => e.id === id)).toMatchObject({
    importId: 'imp1',
    categoryId: 'bills',
  });
});

it('UT-D12 accounts keep four digits and deleting one keeps its expenses', () => {
  const { result } = setup();
  let account;
  act(() => {
    account = result.current.addAccount({
      name: ' Salary account ',
      currency: 'EUR',
      last4: '9876544417',
    });
  });
  expect(account).toMatchObject({ name: 'Salary account', last4: '4417' });
  act(() =>
    result.current.addExpense({
      date: '2026-12-01',
      amount: 9,
      currency: 'EUR',
      categoryId: 'food',
      paymentMethod: 'Cash',
      note: 'x',
      accountId: account.id,
    }),
  );
  act(() => result.current.deleteAccount(account.id));
  expect(result.current.accounts).toHaveLength(0);
  expect(result.current.expenses).toHaveLength(1);
  expect(result.current.expenses[0].accountId).toBeUndefined();
});

it('UT-D13 rules keep their order and can be moved', () => {
  const { result } = setup();
  act(() => result.current.addRule({ text: 'amazon', categoryId: 'shopping' }));
  act(() => result.current.addRule({ text: 'amazon prime', categoryId: 'bills' }));
  const second = result.current.rules[1].id;
  act(() => result.current.moveRule(second, -1));
  expect(result.current.rules.map((r) => r.text)).toEqual(['amazon prime', 'amazon']);
  act(() => result.current.moveRule(second, -1));
  expect(result.current.rules[0].text).toBe('amazon prime');
});

it('UT-D14 a template for the same header replaces the earlier one', () => {
  const { result } = setup();
  act(() => result.current.addTemplate({ id: 't1', name: 'A', fingerprint: 'f', mapping: {} }));
  act(() => result.current.addTemplate({ id: 't2', name: 'B', fingerprint: 'f', mapping: {} }));
  expect(result.current.templates.map((t) => t.name)).toEqual(['B']);
});
