import { buildPeriod, isDay, isPeriodKey, type Day, type PeriodKey } from '@/lib/period';
import type { TransactionQuery } from '@/services/transactions.service';

export const TRANSACTION_TYPES = ['expense', 'income', 'card_payment'] as const;
export type TransactionTypeFilter = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_SORTS = ['-date', 'date', '-amount', 'amount'] as const;
export type TransactionSort = (typeof TRANSACTION_SORTS)[number];

export const PAID_WITH = ['other', 'card'] as const;
/** `card` is any card of the wallet; `other` is everything else. */
export type PaidWith = (typeof PAID_WITH)[number];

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
  /** Used while no card is chosen by name. */
  paidWith: PaidWith | null;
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
  paidWith: null,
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
    paidWith: filters.creditCardId ? undefined : (filters.paidWith ?? undefined),
    currency: filters.currency ?? undefined,
    needsReview: filters.needsReview || undefined,
    isFixedExpense: filters.isFixedExpense || undefined,
    isRecurrent: filters.isRecurrent || undefined,
    sort: filters.sort,
    search: filters.search.trim() || undefined,
  };
}

/** The filters that always have a place in the bar, in this order. */
export const MAIN_FILTERS = ['period', 'categories', 'type', 'card'] as const;
/** The others, which show in the bar only while they are in use. */
export const OTHER_FILTERS = ['amount', 'isFixedExpense', 'isRecurrent', 'needsReview', 'currency'] as const;

export type FilterName = (typeof MAIN_FILTERS)[number] | (typeof OTHER_FILTERS)[number];

/** The values that each filter is made of. */
const PARTS: Record<FilterName, (keyof TransactionFilters)[]> = {
  period: ['period', 'from', 'to'],
  categories: ['categories'],
  type: ['type'],
  card: ['creditCardId', 'paidWith'],
  amount: ['minAmount', 'maxAmount'],
  isFixedExpense: ['isFixedExpense'],
  isRecurrent: ['isRecurrent'],
  needsReview: ['needsReview'],
  currency: ['currency'],
};

/** The change that puts a filter back to where it starts. */
export const cleared = (name: FilterName): Partial<TransactionFilters> =>
  Object.fromEntries(PARTS[name].map((part) => [part, DEFAULT_TRANSACTION_FILTERS[part]]));

const differs = (filters: TransactionFilters, part: keyof TransactionFilters) =>
  part === 'categories' ? filters.categories.length > 0 : filters[part] !== DEFAULT_TRANSACTION_FILTERS[part];

/** Whether a filter is not as it starts. */
export const isInUse = (filters: TransactionFilters, name: FilterName): boolean =>
  // Dates that were chosen once stay beside a named period, without a say in it.
  name === 'period' ? differs(filters, 'period') : PARTS[name].some((part) => differs(filters, part));

/** Whether there is something to clear: a filter or the order. The search has a way of its own. */
export const isChanged = (filters: TransactionFilters): boolean =>
  differs(filters, 'sort') || [...MAIN_FILTERS, ...OTHER_FILTERS].some((name) => isInUse(filters, name));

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
    paidWith: PAID_WITH.find((way) => way === saved.paidWith) ?? null,
    currency: text('currency'),
    needsReview: saved.needsReview === true,
    isFixedExpense: saved.isFixedExpense === true,
    isRecurrent: saved.isRecurrent === true,
    sort: TRANSACTION_SORTS.find((sort) => sort === saved.sort) ?? defaults.sort,
    search: text('search') ?? '',
  };
}
