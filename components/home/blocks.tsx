import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Tile } from '@/components/CategoryBadge';
import { MiniCard } from '@/components/cards/MiniCard';
import { Button, Card, ListRow, Skeleton, SkeletonRows, Text } from '@/components/primitives';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import { CARD_PADDING, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useToday } from '@/hooks/use-today';
import { byUrgency, overdueSince } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { addDays, daysBetween } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { InsightsSummary } from '@/types';

export interface BlockProps {
  summary: InsightsSummary;
}

const MAX_PAYMENTS = 3;
const MAX_RECENT = 3;
/** A payment this many days away, or fewer, says so in words. */
const NEAR_DAYS = 3;

interface Payment {
  name: string;
  amount: number;
  /** Null when only the month is known. */
  dueDate: string | null;
  cardId: string | null;
  isLate: boolean;
  /** Since when it is late, if that is known. */
  since: string | null;
}

/** What is to be paid in the current month, the most urgent first: a late card, or a near one, stands before the bills. */
function usePayments({ period, cards, upcoming }: InsightsSummary): Payment[] {
  const today = useToday();
  // Only the cards themselves know of payments that are late.
  const list = useCreditCards(period.isCurrentMonth && (cards.limit !== 0 || cards.owed !== 0)).data;
  if (!period.isCurrentMonth) return [];
  const late = byUrgency(list ?? []).filter(({ status: { statement } }) => statement.isOverdue && statement.remaining.total > 0);
  const coming = upcoming.filter(({ cardId }) => !late.some(({ id }) => id === cardId));
  const isNearCard = ({ cardId, dueDate }: (typeof coming)[number]) => !!cardId && !!dueDate && dueDate <= addDays(today, NEAR_DAYS);
  return [
    ...late.map(({ id, name, status: { statement } }) => ({
      name,
      amount: statement.remaining.total,
      dueDate: statement.dueDate,
      cardId: id,
      isLate: true,
      since: overdueSince(statement, today),
    })),
    ...[...coming.filter(isNearCard), ...coming.filter((payment) => !isNearCard(payment))].map(({ label, amount, dueDate, cardId }) => ({
      name: label,
      amount,
      dueDate: dueDate ?? null,
      cardId,
      isLate: false,
      since: null,
    })),
  ];
}

/** The payments that come next, or are late, each with its state in words. */
export function ToPayCard({ summary }: BlockProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const payments = usePayments(summary).slice(0, MAX_PAYMENTS);
  const cards = useCreditCards(payments.some(({ cardId }) => cardId)).data;
  if (payments.length === 0) return null;
  return (
    <Card
      title={t('home.toPaySoon')}
      flush
      action={
        payments.some(({ cardId }) => cardId) && (
          <Button kind="quiet" leads label={t('nav.cards')} onPress={() => router.navigate('/cards')} style={styles.action} />
        )
      }
    >
      {payments.map((payment, index) => (
        <ListRow
          key={`${payment.cardId ?? ''}${payment.name}${payment.dueDate}`}
          title={payment.name}
          detail={<DueText payment={payment} />}
          start={payment.cardId ? <MiniCard card={cards?.find(({ id }) => id === payment.cardId)} /> : <Tile icon="repeat" color={theme.dim} />}
          end={
            <Text weight="bold" figures>
              {money(payment.amount)}
            </Text>
          }
          href={payment.cardId ? { pathname: '/cards/[id]', params: { id: payment.cardId } } : undefined}
          divided={index > 0}
        />
      ))}
    </Card>
  );
}

function DueText({ payment: { dueDate, isLate, since } }: { payment: Payment }) {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const today = useToday();
  if (isLate) {
    return (
      <Text size="label" weight="bold" tone="neg">
        {since ? t('home.lateSince', { date: dayLabel(since) }) : t('home.late')}
      </Text>
    );
  }
  const days = dueDate === null ? Infinity : daysBetween(today, dueDate);
  if (dueDate === null || days < 0 || days > NEAR_DAYS) {
    return (
      <Text size="label" tone="dim">
        {dueDate ? t('home.due', { date: dayLabel(dueDate) }) : t('home.dueThisMonth')}
      </Text>
    );
  }
  return (
    <Text size="label" weight="bold" tone="warn">
      {days === 0 ? t('home.dueToday') : days === 1 ? t('home.dueTomorrow') : t('home.dueIn', { count: days })}
    </Text>
  );
}

export function RecentCard({ summary: { recent } }: BlockProps) {
  const { t } = useTranslation();
  if (recent.length === 0) return null;
  return (
    <Card
      title={t('home.recent')}
      flush
      action={<Button kind="quiet" leads label={t('nav.activity')} onPress={() => router.navigate('/transactions')} style={styles.action} />}
    >
      {recent.slice(0, MAX_RECENT).map((tx, index) => (
        <TransactionRow key={tx.id} transaction={tx} showDay divided={index > 0} />
      ))}
    </Card>
  );
}

/** A titled list, as the payments and the recent transactions are. */
export function ListSkeleton({ rows }: { rows: number }) {
  return (
    <Card flush>
      <View style={styles.head}>
        <Skeleton width="45%" text="title" />
      </View>
      <SkeletonRows count={rows} flush />
    </Card>
  );
}

const styles = StyleSheet.create({
  // As tall as a title with its control.
  head: { paddingHorizontal: CARD_PADDING, paddingTop: CARD_PADDING, paddingBottom: 10 },
  // Its words end where the text of the card does.
  action: { marginRight: -space.sm },
});
