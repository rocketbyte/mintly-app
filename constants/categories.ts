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
  tint: string;
  emoji: string;
  icon: string;
}

/**
 * Canonical category taxonomy — the single source of truth shared with the
 * backend (which stores these exact lowercase keys). `label`/`emoji`/colors
 * are presentation only; the `key` is the stored/contract value.
 */
export const CATEGORIES: Record<CategoryKey, Category> = {
  food:          { key: 'food',          label: 'Food & Dining',     color: '#B8826B', tint: '#F4E4D6', emoji: '🍽️', icon: 'restaurant' },
  groceries:     { key: 'groceries',     label: 'Groceries',         color: '#7B8F5A', tint: '#E8EEDB', emoji: '🛒', icon: 'cart' },
  transport:     { key: 'transport',     label: 'Transport',         color: '#5C7A9A', tint: '#DCE6F0', emoji: '🚗', icon: 'car' },
  travel:        { key: 'travel',        label: 'Travel',            color: '#4A8A9A', tint: '#D6ECF0', emoji: '✈️', icon: 'airplane' },
  shopping:      { key: 'shopping',      label: 'Shopping',          color: '#C49A6C', tint: '#F4E8D6', emoji: '🛍️', icon: 'bag' },
  bills:         { key: 'bills',         label: 'Bills & Utilities', color: '#8B6F47', tint: '#EDE4D5', emoji: '🧾', icon: 'receipt' },
  housing:       { key: 'housing',       label: 'Housing & Rent',    color: '#9A5C5C', tint: '#F0DCDC', emoji: '🏠', icon: 'home' },
  health:        { key: 'health',        label: 'Health',            color: '#5C9A8A', tint: '#DCF0EB', emoji: '💊', icon: 'medical' },
  entertainment: { key: 'entertainment', label: 'Entertainment',     color: '#7A5C9A', tint: '#E6DCF0', emoji: '🎬', icon: 'film' },
  subscriptions: { key: 'subscriptions', label: 'Subscriptions',     color: '#6C6CA8', tint: '#E0E0F2', emoji: '🔁', icon: 'repeat' },
  education:     { key: 'education',     label: 'Education',         color: '#B5923F', tint: '#F2E8CF', emoji: '🎓', icon: 'school' },
  personal:      { key: 'personal',      label: 'Personal',          color: '#B56C8A', tint: '#F2DCE8', emoji: '🧴', icon: 'sparkles' },
  income:        { key: 'income',        label: 'Income',            color: '#4A7A5C', tint: '#D6EBDC', emoji: '💰', icon: 'trending-up' },
  transfer:      { key: 'transfer',      label: 'Transfer',          color: '#6C8296', tint: '#DEE7EE', emoji: '🔄', icon: 'swap-horizontal' },
  other:         { key: 'other',         label: 'Other',             color: '#8A8275', tint: '#EDEAE4', emoji: '📦', icon: 'ellipsis-horizontal' },
};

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
