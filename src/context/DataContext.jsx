import { useCallback, useMemo } from 'react';
import { DataContext } from './data-context';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DEFAULT_CATEGORIES } from '../lib/constants';
import { newId } from '../lib/id';
import { sampleExpenses } from '../lib/sample';

export function DataProvider({ children }) {
  const [expenses, setExpenses] = useLocalStorage('paisatrack.expenses', []);
  const [categories, setCategories] = useLocalStorage('paisatrack.categories', DEFAULT_CATEGORIES);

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
  const loadSample = useCallback(() => {
    setCategories(DEFAULT_CATEGORIES);
    setExpenses(sampleExpenses());
  }, [setCategories, setExpenses]);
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
