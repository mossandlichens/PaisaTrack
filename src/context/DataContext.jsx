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
          e.id === id ? { ...e, ...data, amount: Number(data.amount ?? e.amount) } : e,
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
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
