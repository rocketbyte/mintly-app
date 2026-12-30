import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { CardForm } from '@/components/cards/CardForm';
import type { CardFormTarget } from '@/components/cards/CardFormSheet';
import { Icon } from '@/components/icons';
import { Button, Card, ErrorState, Figure, ListRow, Loading, Old, Skeleton, Text } from '@/components/primitives';
import { Segmented } from '@/components/primitives/Choice';
import { CARD_PADDING, radius, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useMonthlyExpenses } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useToday } from '@/hooks/use-today';
import { useWalletContext } from '@/hooks/use-wallets';
import { isNotOffered } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';
import { formatMonthName } from '@/lib/period';
import { percentText } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import type { PaidWith, TransactionFilters } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';
import type { SpendingReading } from '@/store/types';
import type { MonthlyExpenses } from '@/types';
import { InterestCard, InterestCardSkeleton } from './InterestCard';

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
  const reading = useAppStore((s) => s.spendingReading);
  const { data } = query;

  if (!data && query.isError) {
    if (isNotOffered(query.error)) return null;
    return (
      <Card>
        <ErrorState title={t('month.monthError')} error={query.error} onRetry={() => void query.refetch()} />
      </Card>
    );
  }
  if (!data || cards.isPending) return <ReadingsSkeleton reading={reading} hasNote={reading === 'all' && month === homeMonth} />;
  return (
    <Old isOld={query.isPlaceholderData}>
      {cards.data?.length === 0 ? (
        <OnlyTotal data={data} isOnHome={data.month === homeMonth} />
      ) : (
        <Readings data={data} reading={reading} isOnHome={data.month === homeMonth} dates={datesOf(data.month)} />
      )}
    </Old>
  );
}

function ReadingsSkeleton({ reading, hasNote }: { reading: SpendingReading; hasNote: boolean }) {
  return (
    <>
      <Card kind="main">
        <Loading>
          <View>
            <Skeleton width="45%" text="label" />
            <Skeleton width="75%" text="hero" />
            {hasNote && <Skeleton width="60%" text="label" />}
          </View>
          <Skeleton height={52} round={radius.control} />
        </Loading>
      </Card>
      {reading === 'withInterest' && <InterestCardSkeleton />}
      <Card>
        <Loading>
          {(reading === 'withoutCards' ? [0] : [0, 1]).map((key) => (
            <View key={key} style={styles.waiting}>
              <Skeleton width="45%" />
              <Skeleton width={90} />
            </View>
          ))}
          {/* What was paid to the cards, which most months have. */}
          <View>
            <Skeleton text="label" />
            <Skeleton width="40%" text="label" />
          </View>
        </Loading>
      </Card>
    </>
  );
}

function Total({ label, amount, notes }: { label: string; amount: number; notes: (string | false)[] }) {
  const money = useMoney();
  const note = notes.filter(Boolean).join(' · ');
  return (
    <View>
      <Text size="label" weight="semibold" tone="dim" heading={2}>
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
    <Card kind="main">
      <Total
        label={t('month.allIn', { month: formatMonthName(`${data.month}-01`, language, today) })}
        amount={data.expenses}
        notes={[isOnHome && t('month.sameAsHome')]}
      />
      {canAdd && (
        <>
          <Button kind="quiet" icon="card" label={t('month.addCard')} onPress={() => setForm({ mode: 'new' })} style={styles.add} />
          <CardForm target={form} onClose={close} onSaved={close} />
        </>
      )}
    </Card>
  );
}

interface ReadingsProps {
  data: MonthlyExpenses;
  reading: SpendingReading;
  isOnHome: boolean;
  dates: Partial<TransactionFilters>;
}

function Readings({ data, reading, isOnHome, dates }: ReadingsProps) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const today = useToday();
  const openActivity = useOpenActivity();
  const setReading = useAppStore((s) => s.setSpendingReading);
  const { withoutCards, onCards, cardInterest, cardPayments } = data;
  const month = formatMonthName(`${data.month}-01`, language, today);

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
          cardInterest.ifUnpaid !== 0 && t('month.includesEstimate', { amount: money(cardInterest.ifUnpaid) }),
          cardInterest.charged === null && t('month.interestMissing'),
          cardInterest.charged !== null && cardInterest.isPartial && t('month.interestPartial'),
        ]}
      />
    ),
  };

  return (
    <>
      <Card kind="main">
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
      </Card>
      {reading === 'withInterest' && <InterestCard data={data} />}
      <Card>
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
                  onCards.bankCharges > 0 && t('month.bankCharges', { amount: money(onCards.bankCharges) }),
                ]
                  .filter(Boolean)
                  .join('\n')}
                amount={onCards.total}
                divided
                onPress={() => open('card')}
              />
            </>
          )}
        </View>
        {cardPayments.total > 0 && (
          <Text size="label" tone="dim">
            {t('month.cardPayments', { amount: money(cardPayments.total) })}
          </Text>
        )}
      </Card>
    </>
  );
}

interface PartRowProps {
  color: 'chart1' | 'chart2';
  title: string;
  detail?: string;
  amount?: number;
  divided?: boolean;
  onPress: () => void;
}

function PartRow({ color, title, detail, amount, divided, onPress }: PartRowProps) {
  const theme = useTheme();
  const money = useMoney();
  return (
    <ListRow
      title={title}
      detail={detail}
      mark={<View style={[styles.dot, { backgroundColor: theme[color] }]} />}
      end={
        <>
          {amount !== undefined && (
            <Text weight="bold" figures>
              {money(amount)}
            </Text>
          )}
          <Icon name="next" size={18} tone="dim" />
        </>
      }
      divided={divided}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  // The rows bring their own space at the sides.
  rows: { marginHorizontal: -CARD_PADDING, marginVertical: -space.xs },
  dot: { width: 12, height: 12, borderRadius: radius.full },
  add: { marginBottom: -space.sm },
  waiting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 58 },
});
