import type { IconName } from '@/components/icons';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useCategoryLabel, useTranslation, type TranslationKey } from '@/lib/i18n';
import { isInUse, type FilterName, type TransactionFilters, type TransactionSort } from '@/lib/transaction-filters';

export const FILTER_ICONS: Record<FilterName, IconName> = {
  period: 'calendar',
  categories: 'category',
  type: 'kind',
  card: 'wallet',
  amount: 'amount',
  isFixedExpense: 'repeat',
  isRecurrent: 'recurring',
  needsReview: 'warning',
  currency: 'currency',
};

export const FILTER_NAMES: Record<FilterName, TranslationKey> = {
  period: 'filters.period',
  categories: 'filters.category',
  type: 'filters.type',
  card: 'filters.paidWith',
  amount: 'transactions.amount',
  isFixedExpense: 'transactions.fixed',
  isRecurrent: 'transactions.recurrent',
  needsReview: 'transactions.needsReview',
  currency: 'filters.currency',
};

export const SORT_NAMES: Record<TransactionSort, TranslationKey> = {
  '-date': 'filters.sorts.newest',
  date: 'filters.sorts.oldest',
  '-amount': 'filters.sorts.largest',
  amount: 'filters.sorts.smallest',
};

/** What a filter is set to, in words; null when it lets everything through. */
export function useFilterText(filters: TransactionFilters): (name: FilterName) => string | null {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const categoryLabel = useCategoryLabel();
  // Asked for only to name the card that is filtered by.
  const cards = useCreditCards(filters.creditCardId !== null).data;

  const range = (from: string | null, to: string | null) => {
    if (from && to) return t('filters.between', { from, to });
    return from ? t('filters.from', { from }) : t('filters.upTo', { to: to ?? '' });
  };
  const amount = (value: number | null) =>
    value === null ? null : money(value, { currency: filters.currency ?? undefined }).replace(/[.,]00$/, '');

  return (name) => {
    if (name === 'period') {
      if (filters.period !== 'custom') return t(`periods.${filters.period}`);
      return range(filters.from && dayLabel(filters.from), filters.to && dayLabel(filters.to));
    }
    if (!isInUse(filters, name)) return null;
    switch (name) {
      case 'categories':
        return filters.categories.length === 1
          ? categoryLabel(filters.categories[0])
          : t('filters.categoryCount', { count: filters.categories.length });
      case 'type':
        return t(`filters.types.${filters.type!}`);
      case 'card':
        if (!filters.creditCardId) return t(`filters.paidWithWays.${filters.paidWith!}`);
        return cards?.find(({ id }) => id === filters.creditCardId)?.name ?? t('transactions.card');
      case 'amount':
        return range(amount(filters.minAmount), amount(filters.maxAmount));
      case 'currency':
        return filters.currency;
      default:
        return t(FILTER_NAMES[name]);
    }
  };
}
