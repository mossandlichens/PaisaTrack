import { useCallback, useMemo } from 'react';
import { DataContext } from './data-context';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DEFAULT_CATEGORIES, defaultCategories } from '../lib/constants';
import { newId } from '../lib/id';
import { sampleExpenses } from '../lib/sample';
import { withConversion } from '../lib/money';
import { useSettings } from './settings-context';

export function DataProvider({ children }) {
  const [expenses, setExpenses] = useLocalStorage('paisatrack.expenses', []);
  const { currency, setCurrency } = useSettings();
  // Accounts, categorisation rules, saved column mappings and the history of imports.
  const [accounts, setAccounts] = useLocalStorage('paisatrack.accounts', []);
  const [rules, setRules] = useLocalStorage('paisatrack.rules', []);
  const [templates, setTemplates] = useLocalStorage('paisatrack.statementTemplates', []);
  const [imports, setImports] = useLocalStorage('paisatrack.imports', []);
  const [categories, setCategories] = useLocalStorage(
    'paisatrack.categories',
    defaultCategories(currency),
  );
  // Amounts in the main currency, for totals, charts and budgets. `expenses` keeps what was saved.
  const convertedExpenses = useMemo(() => withConversion(expenses, currency), [expenses, currency]);
  const pendingCount = useMemo(
    () => convertedExpenses.filter((e) => e.pending).length,
    [convertedExpenses],
  );

  const addExpense = useCallback(
    (data) => {
      const expense = { ...data, amount: Number(data.amount), id: newId(), createdAt: Date.now() };
      setExpenses((list) => [...list, expense]);
      return expense;
    },
    [setExpenses],
  );
  const updateExpense = useCallback(
    (id, data) =>
      setExpenses((list) =>
        list.map((e) =>
          e.id === id
            ? {
                ...e,
                ...data,
                amount: Number(data.amount ?? e.amount),
                // Remember that an imported expense was changed, so undoing the import can say so.
                ...(e.importId ? { editedAt: Date.now() } : {}),
              }
            : e,
        ),
      ),
    [setExpenses],
  );
  const deleteExpense = useCallback(
    (id) => setExpenses((list) => list.filter((e) => e.id !== id)),
    [setExpenses],
  );
  const importExpenses = useCallback(
    (rows) =>
      setExpenses((list) => [
        ...list,
        ...rows.map((r, i) => ({ ...r, id: newId(), createdAt: Date.now() + i })),
      ]),
    [setExpenses],
  );
  // One state update adds every expense of an import and its history record, so none is half done.
  const commitImport = useCallback(
    (newExpenses, record) => {
      const now = Date.now();
      setExpenses((list) => [
        ...list,
        ...newExpenses.map((e, i) => ({ ...e, id: newId(), createdAt: now + i })),
      ]);
      setImports((list) => [{ ...record, at: now, undone: false }, ...list]);
    },
    [setExpenses, setImports],
  );
  const editedInImport = useCallback(
    (importId) => expenses.filter((e) => e.importId === importId && e.editedAt).length,
    [expenses],
  );
  const undoImport = useCallback(
    (importId) => {
      setExpenses((list) => list.filter((e) => e.importId !== importId));
      setImports((list) => list.map((r) => (r.id === importId ? { ...r, undone: true } : r)));
    },
    [setExpenses, setImports],
  );

  const addAccount = useCallback(
    (data) => {
      const account = {
        id: newId(),
        name: String(data.name).trim(),
        currency: data.currency,
        last4: String(data.last4 ?? '')
          .replace(/\D/g, '')
          .slice(-4),
      };
      setAccounts((list) => [...list, account]);
      return account;
    },
    [setAccounts],
  );
  const updateAccount = useCallback(
    (id, data) =>
      setAccounts((list) =>
        list.map((a) =>
          a.id === id
            ? {
                ...a,
                ...data,
                name: String(data.name ?? a.name).trim(),
                last4: String(data.last4 ?? a.last4 ?? '')
                  .replace(/\D/g, '')
                  .slice(-4),
              }
            : a,
        ),
      ),
    [setAccounts],
  );
  // Expenses stay; they just belong to no account any more.
  const deleteAccount = useCallback(
    (id) => {
      setAccounts((list) => list.filter((a) => a.id !== id));
      setExpenses((list) =>
        list.map((e) => {
          if (e.accountId !== id) return e;
          const rest = { ...e };
          delete rest.accountId;
          return rest;
        }),
      );
    },
    [setAccounts, setExpenses],
  );

  const addRule = useCallback(
    (data) =>
      setRules((list) => [
        ...list,
        { id: newId(), text: String(data.text).trim(), categoryId: data.categoryId },
      ]),
    [setRules],
  );
  const deleteRule = useCallback(
    (id) => setRules((list) => list.filter((r) => r.id !== id)),
    [setRules],
  );
  const moveRule = useCallback(
    (id, offset) =>
      setRules((list) => {
        const i = list.findIndex((r) => r.id === id);
        const j = i + offset;
        if (i < 0 || j < 0 || j >= list.length) return list;
        const next = [...list];
        [next[i], next[j]] = [next[j], next[i]];
        return next;
      }),
    [setRules],
  );

  const addTemplate = useCallback(
    (t) => setTemplates((list) => [...list.filter((x) => x.fingerprint !== t.fingerprint), t]),
    [setTemplates],
  );
  const renameTemplate = useCallback(
    (id, name) =>
      setTemplates((list) => list.map((t) => (t.id === id ? { ...t, name: name.trim() } : t))),
    [setTemplates],
  );
  const deleteTemplate = useCallback(
    (id) => setTemplates((list) => list.filter((t) => t.id !== id)),
    [setTemplates],
  );

  // The sample data and its budgets are in rupees, so loading it switches to rupees.
  const loadSample = useCallback(() => {
    setCurrency('INR');
    setCategories(DEFAULT_CATEGORIES);
    setExpenses(sampleExpenses());
  }, [setCurrency, setCategories, setExpenses]);
  const clearAll = useCallback(() => setExpenses([]), [setExpenses]);

  const addCategory = useCallback(
    (data) =>
      setCategories((list) => [
        ...list,
        { ...data, monthlyBudget: Number(data.monthlyBudget) || 0, id: newId() },
      ]),
    [setCategories],
  );
  const updateCategory = useCallback(
    (id, data) =>
      setCategories((list) =>
        list.map((c) =>
          c.id === id ? { ...c, ...data, monthlyBudget: Number(data.monthlyBudget) || 0 } : c,
        ),
      ),
    [setCategories],
  );

  const value = useMemo(
    () => ({
      expenses,
      convertedExpenses,
      pendingCount,
      categories,
      addExpense,
      updateExpense,
      deleteExpense,
      importExpenses,
      loadSample,
      clearAll,
      addCategory,
      updateCategory,
      accounts,
      rules,
      templates,
      imports,
      commitImport,
      editedInImport,
      undoImport,
      addAccount,
      updateAccount,
      deleteAccount,
      addRule,
      deleteRule,
      moveRule,
      addTemplate,
      renameTemplate,
      deleteTemplate,
      categoryById: (id) => categories.find((c) => c.id === id),
    }),
    [
      expenses,
      convertedExpenses,
      pendingCount,
      categories,
      addExpense,
      updateExpense,
      deleteExpense,
      importExpenses,
      loadSample,
      clearAll,
      addCategory,
      updateCategory,
      accounts,
      rules,
      templates,
      imports,
      commitImport,
      editedInImport,
      undoImport,
      addAccount,
      updateAccount,
      deleteAccount,
      addRule,
      deleteRule,
      moveRule,
      addTemplate,
      renameTemplate,
      deleteTemplate,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
