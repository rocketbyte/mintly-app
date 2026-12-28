import type { TranslationKey } from '@/lib/i18n';

/** Date-scope options, stored by name so a saved choice follows the calendar. */
export const DATE_FILTER_OPTIONS = [
  { id: 'all', labelKey: 'filters.allTime' },
  { id: '7d', labelKey: 'filters.last7days' },
  { id: '30d', labelKey: 'filters.last30days' },
  { id: 'mtd', labelKey: 'filters.thisMonth' },
  { id: 'lastMonth', labelKey: 'filters.lastMonth' },
] as const satisfies ReadonlyArray<{ id: string; labelKey: TranslationKey }>;

export type DateFilterId = (typeof DATE_FILTER_OPTIONS)[number]['id'];

/** Transaction-type options: all rows, fixed expenses only, or recurrent only. */
export const TYPE_FILTER_OPTIONS = [
  { id: 'all', labelKey: 'filters.allTypes' },
  { id: 'fixed', labelKey: 'filters.fixedExpenses' },
  { id: 'recurrent', labelKey: 'filters.recurrent' },
] as const satisfies ReadonlyArray<{ id: string; labelKey: TranslationKey }>;

export type TypeFilterId = (typeof TYPE_FILTER_OPTIONS)[number]['id'];

/** What the transactions list is narrowed to. */
export interface TransactionFilters {
  date: DateFilterId;
  /** A category key, or `all`. */
  category: string;
  type: TypeFilterId;
  search: string;
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  date: 'mtd',
  category: 'all',
  type: 'all',
  search: '',
};
