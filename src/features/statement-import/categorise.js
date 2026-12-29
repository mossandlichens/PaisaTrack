// Chooses a category from a description. Same data in, same category out.

export const normaliseText = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const words = (s) =>
  new Set(
    normaliseText(s)
      .split(' ')
      .filter((w) => w.length >= 3 && !/^\d+$/.test(w)),
  );

/** The first rule, in the user's order, whose text is in the description. */
export function matchRule(description, rules, categories) {
  const text = ` ${normaliseText(description)} `;
  for (const rule of rules) {
    const needle = normaliseText(rule.text);
    if (!needle || !categories.some((c) => c.id === rule.categoryId)) continue;
    if (text.includes(needle)) return rule;
  }
  return undefined;
}

/** The category of the past expense that shares the most words with the description. */
export function suggestFromHistory(description, expenses) {
  const target = words(description);
  if (target.size === 0) return undefined;
  let best;
  let bestScore = 0;
  for (const e of expenses) {
    if (!e.categoryId || !e.note) continue;
    const shared = [...words(e.note)].filter((w) => target.has(w)).length;
    if (shared > bestScore) {
      best = e.categoryId;
      bestScore = shared;
    }
  }
  return best;
}

export const otherCategoryId = (categories) =>
  categories.find((c) => c.id === 'other')?.id ??
  categories.find((c) => c.name.toLowerCase() === 'other')?.id ??
  categories[categories.length - 1]?.id;

/**
 * { categoryId, source: 'rule' | 'file' | 'history' | 'other' }.
 * 'other' means nothing matched, and the row is marked "Check category".
 */
export function categorise(
  { description, fileCategory },
  { rules = [], categories, expenses = [] },
) {
  const rule = matchRule(description, rules, categories);
  if (rule) return { categoryId: rule.categoryId, source: 'rule' };
  const named = categories.find(
    (c) =>
      c.name.toLowerCase() ===
      String(fileCategory ?? '')
        .trim()
        .toLowerCase(),
  );
  if (fileCategory && named) return { categoryId: named.id, source: 'file' };
  const learned = suggestFromHistory(description, expenses);
  if (learned && categories.some((c) => c.id === learned))
    return { categoryId: learned, source: 'history' };
  return { categoryId: otherCategoryId(categories), source: 'other' };
}
