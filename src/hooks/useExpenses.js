import { useData } from '../context/data-context';

export function useExpenses() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useData();
  return { expenses, addExpense, updateExpense, deleteExpense };
}

export function useCategories() {
  const { categories, addCategory, updateCategory, categoryById } = useData();
  return { categories, addCategory, updateCategory, categoryById };
}
