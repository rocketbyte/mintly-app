import { resolveCategoryKey, type CategoryKey } from '@/constants/categories';

export interface Slice {
  /** `rest` for everything that is too small, or too much, for a slice of its own. */
  key: CategoryKey | 'rest';
  amount: number;
  /** Of the total, from 0 to 100. */
  percent: number;
  /** The server's names of the categories inside, to find their transactions. */
  categories: string[];
}

const MAX_SLICES = 5;
const MIN_PERCENT = 3;

const cents = (amount: number) => Math.round(amount * 100);

/**
 * The categories of a period as the parts of a whole, the largest first. The rest
 * is the total minus what is shown, in cents, so that the parts always add up to it.
 */
export function spendingSlices(rows: { category: string; spent: number }[], total: number): Slice[] {
  const whole = cents(total);
  if (whole <= 0) return [];
  const byKey = new Map<CategoryKey, { amount: number; categories: string[] }>();
  for (const { category, spent } of rows) {
    if (cents(spent) <= 0) continue;
    const key = resolveCategoryKey(category);
    const found = byKey.get(key) ?? { amount: 0, categories: [] };
    byKey.set(key, { amount: found.amount + cents(spent), categories: [...found.categories, category] });
  }
  const sorted = [...byKey].sort(([, a], [, b]) => b.amount - a.amount);
  const slice = (key: Slice['key'], amount: number, categories: string[]): Slice => ({
    key,
    amount: amount / 100,
    percent: (amount / whole) * 100,
    categories,
  });

  const shown = sorted.filter(([, { amount }]) => (amount / whole) * 100 >= MIN_PERCENT).slice(0, MAX_SLICES);
  const slices = shown.map(([key, { amount, categories }]) => slice(key, amount, categories));
  const rest = whole - shown.reduce((sum, [, { amount }]) => sum + amount, 0);
  if (rest > 0) {
    slices.push(slice('rest', rest, sorted.filter((row) => !shown.includes(row)).flatMap(([, { categories }]) => categories)));
  }
  return slices;
}

/** A share in words; one that is there but rounds to nothing says so. */
export const percentText = (percent: number): string => (percent > 0 && percent < 1 ? '<1%' : `${Math.round(percent)}%`);
