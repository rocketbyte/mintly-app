import { Pressable, StyleSheet, View } from 'react-native';
import { Link, router } from 'expo-router';
import { SpendingDonut } from '@/components/charts/SpendingDonut';
import { LimitUse } from '@/components/LimitUse';
import { Icon } from '@/components/icons';
import { Button, Card, ListRow, Notice, Text } from '@/components/primitives';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import { CARD_PADDING, radius, space, TOUCH } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useUpdateTenant } from '@/hooks/use-tenant';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { byUrgency, overdueSince } from '@/lib/card-figures';
import { mainOtherCurrency, spendingChange } from '@/lib/insight-text';
import { useTranslation } from '@/lib/i18n';
import { addDays, weekdayName } from '@/lib/period';
import type { Slice } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import type { InsightsSummary } from '@/types';

interface BlockProps {
  summary: InsightsSummary;
}

const MAX_UPCOMING = 3;
/** A card payment this many days away, or fewer, stands near the top. */
const NEAR_DAYS = 3;

interface UrgentPayment {
  cardId: string;
  name: string;
  amount: number;
  dueDate: string;
  isLate: boolean;
  /** Since when it is late, if that is known. */
  since: string | null;
}

/** The card payment that cannot wait: the first that is late, or else the next one if it is near. */
export function useUrgentPayment({ period, cards, upcoming }: InsightsSummary): UrgentPayment | null {
  const today = useToday();
  // Only the cards themselves know of payments that are late.
  const list = useCreditCards(period.isCurrentMonth && (cards.limit !== 0 || cards.owed !== 0)).data;
  if (!period.isCurrentMonth) return null;
  const late = byUrgency(list ?? []).find(({ status: { statement } }) => statement.isOverdue && statement.remaining.total > 0);
  if (late) {
    const { statement } = late.status;
    return {
      cardId: late.id,
      name: late.name,
      amount: statement.remaining.total,
      dueDate: statement.dueDate,
      isLate: true,
      since: overdueSince(statement, today),
    };
  }
  const near = upcoming.find(({ cardId, dueDate }) => cardId && dueDate && dueDate >= today && dueDate <= addDays(today, NEAR_DAYS));
  if (!near?.cardId || !near.dueDate) return null;
  return { cardId: near.cardId, name: near.label, amount: near.amount, dueDate: near.dueDate, isLate: false, since: null };
}

/** One line about the payment that cannot wait. It opens its card. */
export function PaymentLine({ payment }: { payment: UrgentPayment }) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const { cardId, name, amount, dueDate, isLate, since } = payment;
  const when = isLate
    ? since
      ? t('home.lateSince', { date: dayLabel(since) })
      : t('home.late')
    : dueDate === today
      ? t('home.dueToday')
      : dueDate === addDays(today, 1)
        ? t('home.dueTomorrow')
        : t('home.dueBy', { day: weekdayName(dueDate, language) });
  return (
    <Link
      href={{ pathname: '/cards/[id]', params: { id: cardId } }}
      push
      asChild
      style={[styles.payment, { backgroundColor: theme.card, borderColor: theme.hair }]}
    >
      <Pressable>
        <Icon name="card" tone="accent" />
        <Text size="label" weight="medium" style={styles.grow}>
          {t('home.payment', { name, amount: money(amount) })}{' '}
          <Text size="label" weight="medium" tone={isLate ? 'neg' : 'dim'}>
            {when}
          </Text>
        </Text>
        <Icon name="next" size={18} tone="dim" />
      </Pressable>
    </Link>
  );
}

/** The next payments, those of cards and the fixed ones, without the one that already stands near the top. */
export function UpcomingCard({ summary: { period, upcoming }, urgent }: BlockProps & { urgent: UrgentPayment | null }) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const payments = upcoming.filter(({ cardId }) => !urgent || cardId !== urgent.cardId).slice(0, MAX_UPCOMING);
  if (!period.isCurrentMonth || payments.length === 0) return null;
  return (
    <Card title={t('home.comingUp')} flush>
      {payments.map((payment, index) => (
        <ListRow
          key={`${payment.kind}${payment.label}${payment.dueDate}`}
          title={payment.label}
          detail={payment.dueDate ? t('home.due', { date: dayLabel(payment.dueDate) }) : t('home.dueThisMonth')}
          start={<Icon name={payment.kind === 'card' ? 'card' : 'calendar'} tone="accent" />}
          end={
            <Text weight="semibold" figures>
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

/** What the spending went on, and in one sentence how it differs from before. */
export function WhereCard({ summary, detail }: BlockProps & { detail?: (slice: Slice) => string | null }) {
  const { t, language } = useTranslation();
  const openActivity = useOpenActivity();
  const period = useAppStore((s) => s.dashboardPeriodKey);
  const change = summary.cashFlow.expenses > 0 ? spendingChange(summary, { t, language }) : null;
  const currency = summary.otherCurrencies.length > 0 ? summary.currency : null;
  return (
    <Card title={t('dashboard.whereItWent')}>
      <SpendingDonut summary={summary} detail={detail} onOpen={(categories) => openActivity({ period, currency, type: 'expense', categories })} />
      {change && <Text>{change}</Text>}
      <Button kind="quiet" label={t('home.seeAnalysis')} style={styles.last} onPress={() => router.push('/analysis')} />
    </Card>
  );
}

/** What is owed on all the cards. What to pay next stands with the payments. */
export function CardsCard({ summary: { cards } }: BlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  if (cards.limit === 0 && cards.owed === 0) return null;
  return (
    <Card
      title={t('cards.title')}
      action={<Button kind="quiet" label={t('home.seeCards')} onPress={() => router.navigate('/cards')} />}
    >
      <View>
        <Text size="label" tone="dim">
          {t(cards.owed < 0 ? 'cards.creditToday' : 'home.cardsOwed')}
        </Text>
        <Text size="title" weight="bold" figures>
          {money(Math.abs(cards.owed))}
        </Text>
      </View>
      {cards.usePct !== null && <LimitUse percent={cards.usePct} />}
    </Card>
  );
}

export function RecentCard({ summary: { recent } }: BlockProps) {
  const { t } = useTranslation();
  if (recent.length === 0) return null;
  return (
    <Card
      title={t('home.recent')}
      flush
      action={<Button kind="quiet" label={t('home.seeAll')} onPress={() => router.navigate('/transactions')} />}
    >
      {recent.map((tx, index) => (
        <TransactionRow key={tx.id} transaction={tx} showDay divided={index > 0} />
      ))}
    </Card>
  );
}

/** Money in other currencies, apart, with the offer to use one that is used more than the main one. */
export function OtherCurrenciesCard({ summary }: BlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const { isReadOnly } = useWalletContext();
  const update = useUpdateTenant();
  if (summary.otherCurrencies.length === 0) return null;
  const better = isReadOnly ? null : mainOtherCurrency(summary);

  return (
    <Card title={t('home.otherCurrencies')}>
      {summary.otherCurrencies.map(({ currency, income, expenses, count }) => (
        <View key={currency}>
          <Text weight="semibold">{t(count === 1 ? 'home.currencyOne' : 'home.currencyCount', { currency, count })}</Text>
          <Text size="label" tone="dim" figures>
            {t('home.currencyTotals', { income: money(income, { currency }), expenses: money(expenses, { currency }) })}
          </Text>
        </View>
      ))}
      {better && (
        <Notice
          kind="info"
          title={t('home.mainCurrencyTitle', { currency: better })}
          actions={
            <Button
              label={t('home.mainCurrencyUse', { currency: better })}
              busy={update.isPending}
              onPress={() =>
                confirmDestructive(
                  t('home.mainCurrencyConfirm', { currency: better }),
                  t('home.mainCurrencyUse', { currency: better }),
                  t('common.cancel'),
                  () => update.mutate({ currency: better }),
                )
              }
            />
          }
        >
          {update.isError ? errorMessage(update.error, t) : t('home.mainCurrencyBody', { currency: summary.currency })}
        </Notice>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  payment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: TOUCH,
    paddingHorizontal: CARD_PADDING,
    paddingVertical: space.md,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
  },
  grow: { flex: 1, minWidth: 0 },
  last: { marginVertical: -space.sm },
});
