export const PAYMENT_METHODS = ['UPI', 'Cash', 'Credit card', 'Debit card', 'Net banking'];

/**
 * Category colours. `value` identifies the colour in stored data; the dark variants are used in
 * the dark theme. Graphics meet 3:1 and chip text 4.5:1 in both themes (see tokens.test.js).
 */
export const CATEGORY_COLORS = [
  {
    name: 'Navy',
    value: '#1E3A5F',
    soft: '#E1E7EF',
    text: '#1E3A5F',
    darkValue: '#6F9BD6',
    darkSoft: '#1F2B3D',
    darkText: '#A9C6EE',
  },
  {
    name: 'Saffron',
    value: '#E8590C',
    soft: '#FDEBDD',
    text: '#9A3A07',
    darkValue: '#F07A3A',
    darkSoft: '#3A2416',
    darkText: '#FFB98F',
  },
  {
    name: 'Purple',
    value: '#7C3AED',
    soft: '#EDE5FD',
    text: '#5B21B6',
    darkValue: '#A78BFA',
    darkSoft: '#2C2347',
    darkText: '#CDBDFE',
  },
  {
    name: 'Green',
    value: '#0F6B53',
    soft: '#DDEFE8',
    text: '#0A4F3D',
    darkValue: '#3FB68E',
    darkSoft: '#173229',
    darkText: '#8FDDC0',
  },
  {
    name: 'Blue',
    value: '#1F7FB4',
    soft: '#DFF0F8',
    text: '#0B5778',
    darkValue: '#4BA9DE',
    darkSoft: '#16303F',
    darkText: '#9FD3F1',
  },
  {
    name: 'Stone',
    value: '#857F75',
    soft: '#EEECE8',
    text: '#57534E',
    darkValue: '#A39D93',
    darkSoft: '#2B2A27',
    darkText: '#D4CFC6',
  },
  {
    name: 'Pink',
    value: '#DB2777',
    soft: '#FCE7F3',
    text: '#9D174D',
    darkValue: '#F06BA8',
    darkSoft: '#3B1D2C',
    darkText: '#F9B4D3',
  },
];

export const DEFAULT_CATEGORIES = [
  { id: 'rent', name: 'Rent', color: '#1E3A5F', monthlyBudget: 15000 },
  { id: 'food', name: 'Food', color: '#E8590C', monthlyBudget: 10000 },
  { id: 'shopping', name: 'Shopping', color: '#7C3AED', monthlyBudget: 6000 },
  { id: 'transport', name: 'Transport', color: '#0F6B53', monthlyBudget: 5000 },
  { id: 'bills', name: 'Bills', color: '#1F7FB4', monthlyBudget: 4000 },
  { id: 'other', name: 'Other', color: '#857F75', monthlyBudget: 5000 },
];

/**
 * The starting categories. Their budgets are rupee amounts, so in any other currency the budgets
 * start unset (the user sets their own); converting them would invent a budget.
 */
export function defaultCategories(currency) {
  return currency === 'INR'
    ? DEFAULT_CATEGORIES
    : DEFAULT_CATEGORIES.map((c) => ({ ...c, monthlyBudget: 0 }));
}

export const ALERT_THRESHOLD = 0.8;

/** Colours to draw a category with in the given theme: { name, value, fill, soft, text }. */
export function colorMeta(value, dark = false) {
  const c = CATEGORY_COLORS.find((x) => x.value === value) ?? CATEGORY_COLORS[5];
  return dark
    ? { name: c.name, value: c.value, fill: c.darkValue, soft: c.darkSoft, text: c.darkText }
    : { name: c.name, value: c.value, fill: c.value, soft: c.soft, text: c.text };
}
