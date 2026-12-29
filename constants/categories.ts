import type { IconName } from '@/components/icons';
import type { Theme } from '@/constants/theme';

export type CategoryKey =
  | 'food'
  | 'groceries'
  | 'transport'
  | 'travel'
  | 'shopping'
  | 'bills'
  | 'housing'
  | 'health'
  | 'entertainment'
  | 'subscriptions'
  | 'education'
  | 'personal'
  | 'income'
  | 'transfer'
  | 'other';

export interface Category {
  key: CategoryKey;
  label: string;
  color: string;
  /** Its colour in the dark theme, when the usual one is too dull there. */
  dark?: string;
  icon: IconName;
}

/**
 * Canonical category taxonomy — the single source of truth shared with the
 * backend (which stores these exact lowercase keys). `label`/`icon`/colors
 * are presentation only; the `key` is the stored/contract value.
 */
export const CATEGORIES: Record<CategoryKey, Category> = {
  food:          { key: 'food',          label: 'Food & Dining',     color: '#EF7433', icon: 'food' },
  groceries:     { key: 'groceries',     label: 'Groceries',         color: '#3E9B45', dark: '#4DAF58', icon: 'groceries' },
  transport:     { key: 'transport',     label: 'Transport',         color: '#3A82E4', dark: '#5B9AF0', icon: 'transport' },
  travel:        { key: 'travel',        label: 'Travel',            color: '#58B7E8', icon: 'travel' },
  shopping:      { key: 'shopping',      label: 'Shopping',          color: '#EC74A6', icon: 'shopping' },
  bills:         { key: 'bills',         label: 'Bills & Utilities', color: '#12B5A2', icon: 'bills' },
  housing:       { key: 'housing',       label: 'Housing & Rent',    color: '#E9A21B', icon: 'housing' },
  health:        { key: 'health',        label: 'Health',            color: '#E0484E', dark: '#EB6A6E', icon: 'health' },
  entertainment: { key: 'entertainment', label: 'Entertainment',     color: '#B04FC4', dark: '#C274D4', icon: 'entertainment' },
  subscriptions: { key: 'subscriptions', label: 'Subscriptions',     color: '#6F55E0', dark: '#9384F0', icon: 'repeat' },
  education:     { key: 'education',     label: 'Education',         color: '#8A6A3A', dark: '#B08D57', icon: 'education' },
  personal:      { key: 'personal',      label: 'Personal',          color: '#C99A86', icon: 'person' },
  income:        { key: 'income',        label: 'Income',            color: '#17794A', dark: '#55C98A', icon: 'income' },
  transfer:      { key: 'transfer',      label: 'Transfer',          color: '#7C93A8', icon: 'transfer' },
  other:         { key: 'other',         label: 'Other',             color: '#8C948E', icon: 'other' },
};

/** The colour `part` of the way from one `#RRGGBB` to another. */
function mix(from: string, to: string, part: number): string {
  const channel = (at: number) => {
    const [a, b] = [from, to].map((color) => parseInt(color.slice(at, at + 2), 16));
    return Math.round(a + (b - a) * part).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

/** For bars and slices with the name beside them. Never for text: some are too light for it. */
export const categoryColor = (raw: string, theme: Theme): string => {
  const { color, dark } = resolveCategory(raw);
  return (theme.dark && dark) || color;
};

/** A tile made of one colour: the colour itself, softly, and an icon that stands out from it. */
export const tileColors = (color: string, theme: Theme) => ({
  background: mix(theme.card, color, theme.dark ? 0.2 : 0.14),
  icon: theme.dark ? mix(color, '#FFFFFF', 0.2) : mix(color, theme.ink, 0.26),
});

export const CATEGORY_LIST = Object.values(CATEGORIES);

/** Categories the user can budget against (everything except income/transfer/other). */
export const EXPENSE_CATEGORY_KEYS: CategoryKey[] = [
  'food', 'groceries', 'transport', 'travel', 'shopping', 'bills',
  'housing', 'health', 'entertainment', 'subscriptions', 'education', 'personal',
];

/**
 * Synonyms for values that aren't already canonical keys: legacy client keys,
 * the backend's older capitalized labels, and common alternates. Keys here are
 * lowercased; lookups go through `resolveCategoryKey`.
 */
const CATEGORY_ALIASES: Record<string, CategoryKey> = {
  // legacy client keys
  services: 'bills',
  home: 'housing',
  // backend labels / synonyms
  healthcare: 'health',
  medical: 'health',
  utilities: 'bills',
  'bills & utilities': 'bills',
  rent: 'housing',
  'housing & rent': 'housing',
  'food & dining': 'food',
  dining: 'food',
  grocery: 'groceries',
  subscription: 'subscriptions',
  salary: 'income',
  paycheck: 'income',
  deposit: 'income',
  'personal care': 'personal',
};

/** Resolve any raw category string (any casing / legacy / backend label) to a canonical key. */
export function resolveCategoryKey(raw?: string | null): CategoryKey {
  if (!raw) return 'other';
  const k = raw.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(CATEGORIES, k)) return k as CategoryKey;
  return CATEGORY_ALIASES[k] ?? 'other';
}

/** Resolve any raw category string to its canonical `Category` (icon/label/colors). */
export function resolveCategory(raw?: string | null): Category {
  return CATEGORIES[resolveCategoryKey(raw)];
}
