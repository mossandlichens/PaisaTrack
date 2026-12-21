import { parseISODate } from './format';

export function validateExpense(values) {
  const errors = {};
  const amount = Number(String(values.amount).replace(/,/g, ''));
  if (String(values.amount).trim() === '' || !Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Enter an amount more than ₹0';
  }
  if (!values.categoryId) errors.categoryId = 'Choose a category';
  if (!parseISODate(values.date)) errors.date = 'Enter a valid date';
  return errors;
}

export function validateCategory(values, categories, editingId) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Enter a name';
  else if (
    categories.some((c) => c.id !== editingId && c.name.toLowerCase() === name.toLowerCase())
  ) {
    errors.name = 'A category with this name already exists';
  }
  const budget = Number(String(values.monthlyBudget).replace(/,/g, ''));
  if (String(values.monthlyBudget).trim() !== '' && (!Number.isFinite(budget) || budget < 0)) {
    errors.monthlyBudget = 'Enter 0 or more';
  }
  return errors;
}
