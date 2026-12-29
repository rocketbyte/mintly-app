import { Chip, ChipRow } from '@/components/primitives';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { activeChips, clearedChip, type FilterChip, type TransactionFilters } from '@/lib/transaction-filters';

interface FilterChipsProps {
  filters: TransactionFilters;
  onChange: (change: Partial<TransactionFilters>) => void;
}

/** What the list is narrowed to, each part removable by itself. */
export function FilterChips({ filters, onChange }: FilterChipsProps) {
  const { t } = useTranslation();
  const describe = useDescribeChip(filters);
  const chips = activeChips(filters);
  if (chips.length === 0) return null;
  return (
    <ChipRow>
      {chips.map((chip) => {
        const label = describe(chip);
        return (
          <Chip
            key={chip}
            removable
            label={label}
            description={t('filters.remove', { filter: label })}
            onPress={() => onChange(clearedChip(chip))}
          />
        );
      })}
    </ChipRow>
  );
}

function useDescribeChip(filters: TransactionFilters): (chip: FilterChip) => string {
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

  return (chip) => {
    switch (chip) {
      case 'period':
        if (filters.period !== 'custom') return t(`periods.${filters.period}`);
        return range(filters.from && dayLabel(filters.from), filters.to && dayLabel(filters.to));
      case 'type':
        return t(`transactions.kinds.${filters.type!}`);
      case 'categories':
        return filters.categories.length > 2
          ? t('filters.categoryCount', { count: filters.categories.length })
          : filters.categories.map(categoryLabel).join(', ');
      case 'amount':
        return range(amount(filters.minAmount), amount(filters.maxAmount));
      case 'card':
        return cards?.find(({ id }) => id === filters.creditCardId)?.name ?? t('transactions.card');
      case 'currency':
        return filters.currency!;
      case 'needsReview':
        return t('transactions.needsReview');
      case 'isFixedExpense':
        return t('transactions.fixed');
      case 'isRecurrent':
        return t('transactions.recurrent');
    }
  };
}
