export const PAYMENT_METHODS = ['UPI', 'Cash', 'Credit card', 'Debit card', 'Net banking'];

/** Category colours: every value meets 3:1 against white and the progress track. */
export const CATEGORY_COLORS = [
  { name: 'Navy', value: '#1E3A5F', soft: '#E1E7EF', text: '#1E3A5F' },
  { name: 'Saffron', value: '#E8590C', soft: '#FDEBDD', text: '#9A3A07' },
  { name: 'Purple', value: '#7C3AED', soft: '#EDE5FD', text: '#5B21B6' },
  { name: 'Green', value: '#0F6B53', soft: '#DDEFE8', text: '#0A4F3D' },
  { name: 'Blue', value: '#1F7FB4', soft: '#DFF0F8', text: '#0B5778' },
  { name: 'Stone', value: '#857F75', soft: '#EEECE8', text: '#57534E' },
  { name: 'Pink', value: '#DB2777', soft: '#FCE7F3', text: '#9D174D' },
];

export const DEFAULT_CATEGORIES = [
  { id: 'rent', name: 'Rent', color: '#1E3A5F', monthlyBudget: 15000 },
  { id: 'food', name: 'Food', color: '#E8590C', monthlyBudget: 10000 },
  { id: 'shopping', name: 'Shopping', color: '#7C3AED', monthlyBudget: 6000 },
  { id: 'transport', name: 'Transport', color: '#0F6B53', monthlyBudget: 5000 },
  { id: 'bills', name: 'Bills', color: '#1F7FB4', monthlyBudget: 4000 },
  { id: 'other', name: 'Other', color: '#857F75', monthlyBudget: 5000 },
];

export const ALERT_THRESHOLD = 0.8;

export function colorMeta(value) {
  return CATEGORY_COLORS.find((c) => c.value === value) ?? CATEGORY_COLORS[5];
}
