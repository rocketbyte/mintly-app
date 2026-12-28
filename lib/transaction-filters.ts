import { buildPeriod, isDay, isPeriodKey, type Day, type PeriodKey } from '@/lib/period';
import type { TransactionQuery } from '@/services/transactions.service';

export const TRANSACTION_TYPES = ['expense', 'income', 'card_payment'] as const;
export type TransactionTypeFilter = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_SORTS = ['-date', 'date', '-amount', 'amount'] as const;
export type TransactionSort = (typeof TRANSACTION_SORTS)[number];

/** What the transactions list is narrowed to. A null or empty value does not filter. */
export interface TransactionFilters {
  /** Stored by name, so that a saved choice follows the calendar. */
  period: PeriodKey | 'all' | 'custom';
  /** Used by `custom`; either end can be open. */
  from: Day | null;
  to: Day | null;
  type: TransactionTypeFilter | null;
  categories: string[];
  minAmount: number | null;
  maxAmount: number | null;
  creditCardId: string | null;
  currency: string | null;
  needsReview: boolean;
  isFixedExpense: boolean;
  isRecurrent: boolean;
  sort: TransactionSort;
  search: string;
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  period: 'thisMonth',
  from: null,
  to: null,
  type: null,
  categories: [],
  minAmount: null,
  maxAmount: null,
  creditCardId: null,
  currency: null,
  needsReview: false,
  isFixedExpense: false,
  isRecurrent: false,
  sort: '-date',
  search: '',
};

/** The request for the chosen filters when it is `today`. */
export function toTransactionQuery(filters: TransactionFilters, today: Day): TransactionQuery {
  const { period, from, to } = filters;
  const dates =
    period === 'all' ? {} : period === 'custom' ? { startDate: from ?? undefined, endDate: to ?? undefined } : buildPeriod(period, today);
  return {
    ...dates,
    type: filters.type ?? undefined,
    category: filters.categories.length > 0 ? filters.categories : undefined,
    minAmount: filters.minAmount ?? undefined,
    maxAmount: filters.maxAmount ?? undefined,
    creditCardId: filters.creditCardId ?? undefined,
    currency: filters.currency ?? undefined,
    needsReview: filters.needsReview || undefined,
    isFixedExpense: filters.isFixedExpense || undefined,
    isRecurrent: filters.isRecurrent || undefined,
    sort: filters.sort,
    search: filters.search.trim() || undefined,
  };
}

/** What each kind of chip stands for, and the values that take it away. */
const CHIPS = {
  period: { isActive: (f) => f.period !== 'all', cleared: { period: 'all', from: null, to: null } },
  type: { isActive: (f) => f.type !== null, cleared: { type: null } },
  categories: { isActive: (f) => f.categories.length > 0, cleared: { categories: [] } },
  amount: { isActive: (f) => f.minAmount !== null || f.maxAmount !== null, cleared: { minAmount: null, maxAmount: null } },
  card: { isActive: (f) => f.creditCardId !== null, cleared: { creditCardId: null } },
  currency: { isActive: (f) => f.currency !== null, cleared: { currency: null } },
  needsReview: { isActive: (f) => f.needsReview, cleared: { needsReview: false } },
  isFixedExpense: { isActive: (f) => f.isFixedExpense, cleared: { isFixedExpense: false } },
  isRecurrent: { isActive: (f) => f.isRecurrent, cleared: { isRecurrent: false } },
} satisfies Record<string, { isActive: (filters: TransactionFilters) => boolean; cleared: Partial<TransactionFilters> }>;

export type FilterChip = keyof typeof CHIPS;

export const activeChips = (filters: TransactionFilters): FilterChip[] =>
  (Object.keys(CHIPS) as FilterChip[]).filter((chip) => CHIPS[chip].isActive(filters));

/** The change that removes a chip. */
export const clearedChip = (chip: FilterChip): Partial<TransactionFilters> => CHIPS[chip].cleared;

/** Reads saved filters, replacing anything missing or malformed with its default. */
export function parseTransactionFilters(value: unknown): TransactionFilters {
  const saved = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const defaults = DEFAULT_TRANSACTION_FILTERS;
  const text = (key: string) => (typeof saved[key] === 'string' && saved[key] ? (saved[key]) : null);
  const amount = (key: string) => (typeof saved[key] === 'number' && Number(saved[key]) >= 0 ? (saved[key]) : null);
  const day = (key: string) => (isDay(saved[key]) ? (saved[key]) : null);
  const isPeriod = isPeriodKey(saved.period) || saved.period === 'all' || saved.period === 'custom';
  return {
    period: isPeriod ? (saved.period as TransactionFilters['period']) : defaults.period,
    from: day('from'),
    to: day('to'),
    type: TRANSACTION_TYPES.find((type) => type === saved.type) ?? null,
    categories: Array.isArray(saved.categories) ? saved.categories.filter((c): c is string => typeof c === 'string') : [],
    minAmount: amount('minAmount'),
    maxAmount: amount('maxAmount'),
    creditCardId: text('creditCardId'),
    currency: text('currency'),
    needsReview: saved.needsReview === true,
    isFixedExpense: saved.isFixedExpense === true,
    isRecurrent: saved.isRecurrent === true,
    sort: TRANSACTION_SORTS.find((sort) => sort === saved.sort) ?? defaults.sort,
    search: text('search') ?? '',
  };
}
