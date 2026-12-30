import { Text } from '@/components/primitives';
import { useDayLabel } from '@/hooks/use-day-label';
import { useToday } from '@/hooks/use-today';
import { overdueSince } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import type { CreditCard } from '@/types';

/** What the amount under it is, and by when, or since when it is late. */
export function PayBy({ card }: { card: CreditCard }) {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const today = useToday();
  const { statement } = card.status;
  const since = overdueSince(statement, today);
  return (
    <Text size="label" weight="semibold" tone={statement.isOverdue ? 'neg' : 'dim'} heading={2}>
      {since
        ? t('cards.overdueSince', { date: dayLabel(since) })
        : statement.isOverdue
          ? t('cards.someOverdue')
          : t(statement.dueDate < today ? 'cards.wasDue' : 'cards.payBy', { date: dayLabel(statement.dueDate) })}
    </Text>
  );
}
