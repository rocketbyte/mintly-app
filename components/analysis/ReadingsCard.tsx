import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { CardFormSheet, type CardFormTarget } from '@/components/cards/CardFormSheet';
import { Icon } from '@/components/icons';
import { Button, Card, ErrorState, Figure, ListRow, Loading, Skeleton, Text } from '@/components/primitives';
import { Segmented } from '@/components/primitives/Choice';
import { CARD_PADDING, radius, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMonthlyExpenses } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';
import { formatMonthName } from '@/lib/period';
import { percentText } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import type { PaidWith, TransactionFilters } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';
import type { SpendingReading } from '@/store/types';
import type { CardInterestItem, MonthlyExpenses } from '@/types';

interface ReadingsCardProps {
  /** `YYYY-MM`. */
  month: string;
  /** The month that Home shows too; null when it shows other dates. */
  homeMonth: string | null;
  /** The dates of the month in Activity. */
  datesOf: (month: string) => Partial<TransactionFilters>;
}

/** What a month cost, counted in three ways. */
export function ReadingsCard({ month, homeMonth, datesOf }: ReadingsCardProps) {
  const { t } = useTranslation();
  const query = useMonthlyExpenses(month);
  const cards = useCreditCards();
  const { data } = query;

  if (!data && query.isError) {
    return (
      <Card mint>
        <ErrorState title={t('month.monthError')} error={query.error} onRetry={() => void query.refetch()} />
      </Card>
    );
  }
  if (!data || cards.isPending) {
    return (
      <Card mint>
        <Loading>
          <Skeleton width="40%" />
          <Skeleton width="65%" height={36} />
          <Skeleton height={48} />
          <Skeleton height={44} />
          <Skeleton height={44} />
        </Loading>
      </Card>
    );
  }
  return (
    <Card mint style={query.isPlaceholderData && styles.old}>
      {cards.data?.length === 0 ? (
        <OnlyTotal data={data} isOnHome={data.month === homeMonth} />
      ) : (
        <Readings data={data} isOnHome={data.month === homeMonth} dates={datesOf(data.month)} />
      )}
    </Card>
  );
}

function Total({ label, amount, notes }: { label: string; amount: number; notes: (string | false)[] }) {
  const money = useMoney();
  const note = notes.filter(Boolean).join(' · ');
  return (
    <View>
      <Text size="label" weight="medium" tone="dim" heading={2}>
        {label}
      </Text>
      <Figure>{money(amount)}</Figure>
      {note !== '' && (
        <Text size="label" tone="dim">
          {note}
        </Text>
      )}
    </View>
  );
}

/** Without cards there is nothing to tell apart. */
function OnlyTotal({ data, isOnHome }: { data: MonthlyExpenses; isOnHome: boolean }) {
  const { t, language } = useTranslation();
  const today = useToday();
  const canAdd = useWalletContext().activeWallet?.role === 'owner';
  const [form, setForm] = useState<CardFormTarget | null>(null);
  const close = () => setForm(null);
  return (
    <>
      <Total
        label={t('month.allIn', { month: formatMonthName(`${data.month}-01`, language, today) })}
        amount={data.expenses}
        notes={[isOnHome && t('month.sameAsHome')]}
      />
      {canAdd && (
        <>
          <Button kind="quiet" icon="card" label={t('month.addCard')} onPress={() => setForm({ mode: 'new' })} style={styles.add} />
          <CardFormSheet target={form} onClose={close} onSaved={close} />
        </>
      )}
    </>
  );
}

interface ReadingsProps {
  data: MonthlyExpenses;
  isOnHome: boolean;
  dates: Partial<TransactionFilters>;
}

function Readings({ data, isOnHome, dates }: ReadingsProps) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const openActivity = useOpenActivity();
  const reading = useAppStore((s) => s.spendingReading);
  const setReading = useAppStore((s) => s.setSpendingReading);
  const { withoutCards, onCards, cardInterest, cardPayments } = data;
  const month = formatMonthName(`${data.month}-01`, language, today);
  const exact = (amount: number) => money(amount).replace(/[.,]00$/, '');

  const open = (paidWith: PaidWith) =>
    openActivity({
      ...dates,
      type: 'expense',
      paidWith,
      // The figures count the main currency only.
      currency: data.otherCurrencies.length > 0 ? data.currency : null,
    });
  const expenses = t(withoutCards.count === 1 ? 'month.expenseOne' : 'month.expenseCount', { count: withoutCards.count });

  const totals: Record<SpendingReading, ReactNode> = {
    all: <Total label={t('month.allIn', { month })} amount={data.expenses} notes={[isOnHome && t('month.sameAsHome')]} />,
    withoutCards: <Total label={t('month.withoutCardsIn', { month })} amount={withoutCards.total} notes={[]} />,
    withInterest: (
      <Total
        label={t('month.withInterestIn', { month })}
        amount={data.withInterest}
        notes={[
          cardInterest.ifUnpaid !== 0 && t('month.includesEstimate'),
          cardInterest.charged === null && t('month.interestMissing'),
          cardInterest.charged !== null && cardInterest.isPartial && t('month.interestPartial'),
        ]}
      />
    ),
  };

  return (
    <>
      {totals[reading]}
      <Segmented
        label={t('month.reading')}
        options={[
          { value: 'all', label: t('month.all') },
          { value: 'withoutCards', label: t('month.withoutCards') },
          { value: 'withInterest', label: t('month.withInterest') },
        ]}
        value={reading}
        onChange={setReading}
      />
      <View style={styles.rows}>
        {reading === 'withoutCards' ? (
          <PartRow
            color="chart1"
            title={expenses}
            detail={data.expenses > 0 ? t('month.shareOfAll', { percent: percentText((withoutCards.total / data.expenses) * 100) }) : undefined}
            onPress={() => open('other')}
          />
        ) : (
          <>
            <PartRow color="chart1" title={t('month.withoutCards')} detail={expenses} amount={withoutCards.total} onPress={() => open('other')} />
            <PartRow
              color="chart2"
              title={t('month.onCards')}
              detail={[
                t(onCards.count === 1 ? 'month.purchaseOne' : 'month.purchaseCount', { count: onCards.count }),
                onCards.bankCharges > 0 && t('month.bankCharges', { amount: exact(onCards.bankCharges) }),
              ]
                .filter(Boolean)
                .join('\n')}
              amount={onCards.total}
              divided
              onPress={() => open('card')}
            />
          </>
        )}
        {reading === 'withInterest' && <InterestRows interest={cardInterest} />}
      </View>
      {cardPayments.total > 0 && (
        <Text size="label" tone="dim">
          {t('month.cardPayments', { amount: exact(cardPayments.total) })}
        </Text>
      )}
    </>
  );
}

/** What was charged, card by card, and then what is only added to who does not pay. */
function InterestRows({ interest: { charged, items } }: { interest: MonthlyExpenses['cardInterest'] }) {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const today = useToday();
  const of = (kind: CardInterestItem['kind']) => items.filter((item) => item.kind === kind);
  const due = (date: string | null) =>
    date ? t(date < today ? 'month.estimateWasDue' : 'month.estimateDue', { date: dayLabel(date) }) : t('month.estimate');
  const chargedItems = of('charged');
  return (
    <>
      {charged === null ? (
        <PartRow color="chart3" title={t('month.interestCharged')} detail={t('month.interestUnknown')} divided />
      ) : chargedItems.length === 0 ? (
        <PartRow color="chart3" title={t('month.interestCharged')} amount={charged} divided />
      ) : (
        chargedItems.map(({ cardId, name, amount, closingDate }) => (
          <PartRow
            key={cardId + closingDate}
            color="chart3"
            title={t('month.interestCharged')}
            detail={t('month.closed', { name, date: dayLabel(closingDate) })}
            amount={amount}
            divided
            cardId={cardId}
          />
        ))
      )}
      {of('ifUnpaid').map(({ cardId, name, amount, closingDate, dueDate }) => (
        <PartRow
          key={cardId + closingDate}
          color="chart3"
          isEstimate
          title={t('unpaid.titleOf', { name })}
          detail={due(dueDate)}
          amount={amount}
          divided
          cardId={cardId}
        />
      ))}
    </>
  );
}

interface PartRowProps {
  color: 'chart1' | 'chart2' | 'chart3';
  /** Its dot is hollow. */
  isEstimate?: boolean;
  title: string;
  detail?: string;
  amount?: number;
  divided?: boolean;
  /** The card it opens. */
  cardId?: string;
  onPress?: () => void;
}

function PartRow({ color, isEstimate, title, detail, amount, divided, cardId, onPress }: PartRowProps) {
  const theme = useTheme();
  const money = useMoney();
  return (
    <ListRow
      title={title}
      detail={detail}
      mark={<View style={[styles.dot, { borderColor: theme[color] }, !isEstimate && { backgroundColor: theme[color] }]} />}
      end={
        <>
          {amount !== undefined && (
            <Text weight="semibold" figures>
              {money(amount)}
            </Text>
          )}
          {onPress && <Icon name="next" size={18} tone="dim" />}
        </>
      }
      divided={divided}
      href={cardId ? { pathname: '/cards/[id]', params: { id: cardId } } : undefined}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  // The rows bring their own space at the sides.
  rows: { marginHorizontal: -CARD_PADDING, marginVertical: -space.xs },
  dot: { width: 12, height: 12, borderRadius: radius.full, borderWidth: 2.5 },
  add: { marginBottom: -space.sm },
  old: { opacity: 0.5 },
});
