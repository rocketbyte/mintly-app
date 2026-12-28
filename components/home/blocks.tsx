import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { LimitUse } from '@/components/LimitUse';
import { Icon } from '@/components/icons';
import { Button, Card, Figure, ListRow, Notice, Text } from '@/components/primitives';
import { RichText } from '@/components/RichText';
import { WhenNear } from '@/components/WhenNear';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import { space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useLatestMonthlyNote } from '@/hooks/use-reports';
import { useUpdateTenant } from '@/hooks/use-tenant';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { nextCardPayment } from '@/lib/card-figures';
import { mainOtherCurrency, periodChanges } from '@/lib/insight-text';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import type { InsightsSummary } from '@/types';

interface BlockProps {
  summary: InsightsSummary;
}

const MAX_UPCOMING = 3;

/** How much can be spent today without passing the budget. */
export function TodayCard({ summary: { forecast } }: BlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  if (!forecast || forecast.safeToSpendPerDay === null) return null;
  const { safeToSpendPerDay, daysLeft, reservedForFixed, projectedExpenses } = forecast;
  return (
    <Card title={t('home.today')}>
      {safeToSpendPerDay > 0 ? (
        <View>
          <Figure>{money(safeToSpendPerDay)}</Figure>
          <Text size="label" tone="dim">
            {t(daysLeft === 1 ? 'home.safeLastDay' : 'home.safePerDay', { count: daysLeft })}
          </Text>
        </View>
      ) : (
        <Text weight="medium">{t('home.nothingSafe')}</Text>
      )}
      {reservedForFixed > 0 && (
        <Text size="label" tone="dim">
          {t('home.reserved', { amount: money(reservedForFixed) })}
        </Text>
      )}
      <Text size="label" tone="dim">
        {projectedExpenses === null ? t('home.tooEarly') : t('home.projected', { amount: money(projectedExpenses) })}
      </Text>
    </Card>
  );
}

/** The next payments, those of cards and the fixed ones. */
export function UpcomingCard({ summary: { upcoming } }: BlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const dayLabel = useDayLabel();
  if (upcoming.length === 0) return null;
  return (
    <Card title={t('home.comingUp')} flush>
      {upcoming.slice(0, MAX_UPCOMING).map((payment, index) => {
        const isLate = payment.dueDate !== null && payment.dueDate < today;
        const when = payment.dueDate
          ? t(isLate ? 'home.wasDue' : 'home.due', { date: dayLabel(payment.dueDate) })
          : t('home.dueThisMonth');
        return (
          <ListRow
            key={`${payment.kind}${payment.label}${payment.dueDate}`}
            title={payment.label}
            detail={
              <Text size="label" tone={isLate ? 'neg' : 'dim'}>
                {when}
              </Text>
            }
            start={<Icon name={payment.kind === 'card' ? 'card' : 'calendar'} tone="dim" />}
            end={
              <Text weight="semibold" figures>
                {money(payment.amount)}
              </Text>
            }
            href={payment.cardId ? { pathname: '/cards/[id]', params: { id: payment.cardId } } : undefined}
            divided={index > 0}
          />
        );
      })}
    </Card>
  );
}

/** Up to three sentences about how this month differs from the last. */
export function ChangesCard({ summary }: BlockProps) {
  const { t, language } = useTranslation();
  const categoryLabel = useCategoryLabel();
  const money = useMoney();
  const sentences = periodChanges(summary, { t, language, categoryLabel, money });
  if (sentences.length === 0) return null;
  return (
    <Card
      title={t('home.whatChanged')}
      action={<Button kind="quiet" label={t('home.seeAnalysis')} onPress={() => router.push('/analysis')} />}
    >
      {sentences.map(({ text, icon }) => (
        <View key={text} style={styles.sentence}>
          <Icon name={icon} tone="dim" />
          <Text style={styles.sentenceText}>{text}</Text>
        </View>
      ))}
    </Card>
  );
}

/** What is owed and what to pay next. The payment comes from the cards, which know what is overdue. */
export function CardsCard({ summary: { cards } }: BlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const today = useToday();
  const hasCards = cards.limit !== 0 || cards.owed !== 0;
  const list = useCreditCards(hasCards).data;
  if (!hasCards) return null;
  const next = list && nextCardPayment(list, today);
  return (
    <Card
      title={t('cards.title')}
      action={<Button kind="quiet" label={t('home.seeCards')} onPress={() => router.push('/cards')} />}
    >
      <View>
        <Text size="label" tone="dim">
          {t(cards.owed < 0 ? 'cards.creditToday' : 'home.cardsOwed')}
        </Text>
        <Text size="title" weight="bold" figures>
          {money(Math.abs(cards.owed))}
        </Text>
        {list && (
          <Text size="label" tone={next?.isOverdue ? 'neg' : 'dim'} weight={next?.isOverdue ? 'medium' : 'regular'}>
            {!next
              ? t('cards.nothingDue')
              : next.overdueSince
                ? t('home.cardsOverdue', { amount: money(next.total), date: dayLabel(next.overdueSince) })
                : next.isOverdue
                  ? t('home.cardsSomeOverdue', { amount: money(next.total) })
                  : t('home.cardsDue', { amount: money(next.total), date: dayLabel(next.dueDate) })}
          </Text>
        )}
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

/** The assistant's note about the month. It is the last block, so it loads when it comes near. */
export const MonthlyNoteCard = () => (
  <WhenNear>
    <MonthlyNote />
  </WhenNear>
);

/** Without a note there is nothing to say. */
function MonthlyNote() {
  const { t } = useTranslation();
  const note = useLatestMonthlyNote().data;
  if (note?.status !== 'ready' || !note.note) return null;
  return (
    <Card title={t('home.monthlyNote')}>
      <RichText>{note.note}</RichText>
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
  sentence: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  sentenceText: { flex: 1 },
});
