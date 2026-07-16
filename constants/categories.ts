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
  food:          { key: 'food',          label: 'Food & Dining',     color: '#E1704F', tint: '#FBE9E2', emoji: '🍽️', icon: 'restaurant' },
  groceries:     { key: 'groceries',     label: 'Groceries',         color: '#5FA352', tint: '#E9F3E3', emoji: '🛒', icon: 'cart' },
  transport:     { key: 'transport',     label: 'Transport',         color: '#4E85DB', tint: '#E7EDFB', emoji: '🚗', icon: 'car' },
  travel:        { key: 'travel',        label: 'Travel',            color: '#2EA8C9', tint: '#E1F3F8', emoji: '✈️', icon: 'airplane' },
  shopping:      { key: 'shopping',      label: 'Shopping',          color: '#DB6890', tint: '#FAE8EE', emoji: '🛍️', icon: 'bag' },
  bills:         { key: 'bills',         label: 'Bills & Utilities', color: '#3D9E96', tint: '#E1F2F0', emoji: '🧾', icon: 'receipt' },
  housing:       { key: 'housing',       label: 'Housing & Rent',    color: '#D08A3E', tint: '#F9EDDE', emoji: '🏠', icon: 'home' },
  health:        { key: 'health',        label: 'Health',            color: '#D95861', tint: '#FAE5E6', emoji: '💊', icon: 'medical' },
  entertainment: { key: 'entertainment', label: 'Entertainment',     color: '#9E5FD0', tint: '#F1E9FA', emoji: '🎬', icon: 'film' },
  subscriptions: { key: 'subscriptions', label: 'Subscriptions',     color: '#7A74D9', tint: '#EBEAF9', emoji: '🔁', icon: 'repeat' },
  education:     { key: 'education',     label: 'Education',         color: '#B7952E', tint: '#F6EFDA', emoji: '🎓', icon: 'school' },
  personal:      { key: 'personal',      label: 'Personal',          color: '#BD6BB4', tint: '#F7E9F5', emoji: '🧴', icon: 'sparkles' },
  income:        { key: 'income',        label: 'Income',            color: '#1FA05C', tint: '#E2F4E9', emoji: '💰', icon: 'trending-up' },
  transfer:      { key: 'transfer',      label: 'Transfer',          color: '#7C93A8', tint: '#EAEFF3', emoji: '🔄', icon: 'swap-horizontal' },
  other:         { key: 'other',         label: 'Other',             color: '#8C948E', tint: '#EDEFEE', emoji: '📦', icon: 'ellipsis-horizontal' },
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
