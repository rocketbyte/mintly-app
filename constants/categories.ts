export type CategoryKey =
  | 'food'
  | 'groceries'
  | 'transport'
  | 'services'
  | 'home'
  | 'health'
  | 'entertainment'
  | 'shopping'
  | 'income'
  | 'other';

export interface Category {
  key: CategoryKey;
  label: string;
  color: string;
  tint: string;
  emoji: string;
  icon: string;
}

export const CATEGORIES: Record<CategoryKey, Category> = {
  food:          { key: 'food',          label: 'Food & Dining',  color: '#B8826B', tint: '#F4E4D6', emoji: '🍽️', icon: 'restaurant' },
  groceries:     { key: 'groceries',     label: 'Groceries',      color: '#7B8F5A', tint: '#E8EEDB', emoji: '🛒', icon: 'cart' },
  transport:     { key: 'transport',     label: 'Transport',      color: '#5C7A9A', tint: '#DCE6F0', emoji: '🚗', icon: 'car' },
  services:      { key: 'services',      label: 'Services',       color: '#8B6F47', tint: '#EDE4D5', emoji: '⚡', icon: 'flash' },
  home:          { key: 'home',          label: 'Home & Rent',    color: '#9A5C5C', tint: '#F0DCDC', emoji: '🏠', icon: 'home' },
  health:        { key: 'health',        label: 'Health',         color: '#5C9A8A', tint: '#DCF0EB', emoji: '💊', icon: 'medical' },
  entertainment: { key: 'entertainment', label: 'Entertainment',  color: '#7A5C9A', tint: '#E6DCF0', emoji: '🎬', icon: 'film' },
  shopping:      { key: 'shopping',      label: 'Shopping',       color: '#C49A6C', tint: '#F4E8D6', emoji: '🛍️', icon: 'bag' },
  income:        { key: 'income',        label: 'Income',         color: '#4A7A5C', tint: '#D6EBDC', emoji: '💰', icon: 'trending-up' },
  other:         { key: 'other',         label: 'Other',          color: '#8A8275', tint: '#EDEAE4', emoji: '📦', icon: 'ellipsis-horizontal' },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
