import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SpendingDonut } from '@/components/charts/SpendingDonut';
import { Icon } from '@/components/icons';
import { DonutSkeleton } from '@/components/home/skeletons';
import { Button, Card, Figure, ListRow, Loading, Skeleton, SkeletonRows, Stat, Text } from '@/components/primitives';
import { CARD_PADDING, radius, space } from '@/constants/theme';
import { useDayLabel } from '@/hooks/use-day-label';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { spendingChange } from '@/lib/insight-text';
import { useTranslation } from '@/lib/i18n';
import { formatMonth } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { TransactionFilters } from '@/lib/transaction-filters';
import type { InsightsSummary } from '@/types';
import { CategoryBar } from './CategoryBar';

export interface AnalysisBlockProps {
  summary: InsightsSummary;
  /** The filters that show in Activity exactly what the figures count. */
  base: Partial<TransactionFilters>;
}

/** Money in against money out, what is left and how much of the income that is. */
export function CashFlowCard({ summary, base }: AnalysisBlockProps) {
  const { t, language } = useTranslation();
  const money = useMoney();
  const openActivity = useOpenActivity();
  const { income, expenses, net, savingsRate } = summary.cashFlow;
  const change = spendingChange(summary, { t, language });
  const max = Math.max(income, expenses);
  return (
    <Card title={t('analysis.cashFlow')}>
      <View>
        <Text size="label" tone={net < 0 ? 'neg' : 'dim'}>
          {t(net < 0 ? 'analysis.netNegative' : 'analysis.netPositive')}
        </Text>
        <Figure size="figure">{money(Math.abs(net))}</Figure>
        {savingsRate !== null && (
          <Text size="label" tone="dim">
            {savingsRate >= 0
              ? t('analysis.savingsRate', { percent: Math.round(savingsRate) })
              : t('analysis.overspentRate', { percent: Math.round(-savingsRate) })}
          </Text>
        )}
      </View>
      <FlowRow
        label={t('dashboard.income')}
        amount={money(income)}
        share={income / max}
        color="chart1"
        onPress={() => openActivity({ ...base, type: 'income' })}
      />
      <FlowRow
        label={t('dashboard.expenses')}
        amount={money(expenses)}
        share={expenses / max}
        color="rest"
        onPress={() => openActivity({ ...base, type: 'expense' })}
      />
      {change && <Text>{change}</Text>}
    </Card>
  );
}

interface FlowRowProps {
  label: string;
  amount: string;
  share: number;
  color: 'chart1' | 'rest';
  onPress: () => void;
}

function FlowRow({ label, amount, share, color, onPress }: FlowRowProps) {
  const theme = useTheme();
  return (
    <View style={styles.list}>
      <ListRow
        title={label}
        detail={
          <View aria-hidden style={{ width: `${Math.max(share * 100, 1)}%`, height: 8, borderRadius: radius.full, backgroundColor: theme[color] }} />
        }
        end={
          <Text weight="bold" figures>
            {amount}
          </Text>
        }
        onPress={onPress}
      />
    </View>
  );
}

/** Where the money went, the largest first. */
export function CategoriesCard({ summary, base }: AnalysisBlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const openActivity = useOpenActivity();
  const { categories } = summary;
  if (categories.length === 0) return null;
  const max = categories[0].spent;

  const detail = ({ sharePct, changePct, isUnusual }: InsightsSummary['categories'][number]) => {
    const change = changePct === null ? null : Math.round(changePct);
    return [
      t('analysis.share', { percent: Math.round(sharePct) }),
      !!change &&
        t(change > 0 ? 'analysis.changeMore' : 'analysis.changeLess', { percent: Math.abs(change) }),
      isUnusual && t('analysis.unusual'),
    ]
      .filter(Boolean)
      .join(' · ');
  };

  return (
    <Card title={t('dashboard.whereItWent')} flush>
      <View style={styles.donut}>
        <SpendingDonut
          summary={summary}
          onOpen={(slice) => openActivity({ ...base, type: 'expense', categories: slice })}
        />
      </View>
      <View style={styles.bars}>
        {categories.map((row) => (
          <CategoryBar
            key={row.category}
            category={row.category}
            amount={money(row.spent)}
            percent={(row.spent / max) * 100}
            detail={detail(row)}
            onPress={() => openActivity({ ...base, type: 'expense', categories: [row.category] })}
          />
        ))}
      </View>
    </Card>
  );
}

/** The places of the two blocks above. */
export function CategoriesSkeleton() {
  const { t } = useTranslation();
  return (
    <Card title={t('dashboard.whereItWent')} flush>
      <Loading>
        <View style={styles.donut}>
          <DonutSkeleton />
        </View>
        <SkeletonRows count={6} flush />
      </Loading>
    </Card>
  );
}

export function CashFlowSkeleton() {
  const { t } = useTranslation();
  return (
    <Card title={t('analysis.cashFlow')}>
      <Loading>
        <View>
          <Skeleton width="45%" text="label" />
          <Skeleton width="60%" text="figure" />
          <Skeleton width="55%" text="label" />
        </View>
        {[0, 1].map((row) => (
          <Skeleton key={row} height={56} />
        ))}
      </Loading>
    </Card>
  );
}

/** What comes every month against what was decided. */
export function FixedCard({ summary: { cashFlow }, base }: AnalysisBlockProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const openActivity = useOpenActivity();
  const { fixed, variable, expenses } = cashFlow;
  if (expenses <= 0) return null;
  const percent = Math.round((fixed / expenses) * 100);
  return (
    <Card title={t('analysis.fixedVariable')}>
      <View aria-hidden style={styles.split}>
        {fixed > 0 && <View style={[styles.part, { flex: fixed, backgroundColor: theme.chart1 }]} />}
        {variable > 0 && <View style={[styles.part, { flex: variable, backgroundColor: theme.rest }]} />}
      </View>
      <View style={styles.stats}>
        <Legend color={theme.chart1} label={t('analysis.fixed')} value={money(fixed)} />
        <Legend color={theme.rest} label={t('analysis.variable')} value={money(variable)} />
      </View>
      <Text size="label" tone="dim">
        {t('analysis.fixedHelp', { percent })}
      </Text>
      {fixed > 0 && (
        <Button
          kind="secondary"
          label={t('analysis.seeFixed')}
          onPress={() => openActivity({ ...base, type: 'expense', isFixedExpense: true })}
        />
      )}
    </Card>
  );
}

function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <View style={styles.legend}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Stat label={label} value={value} />
    </View>
  );
}

export function MerchantsCard({ summary: { topMerchants }, base }: AnalysisBlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const openActivity = useOpenActivity();
  if (topMerchants.length === 0) return null;
  return (
    <Card title={t('analysis.topMerchants')} flush>
      {topMerchants.map(({ merchant, spent, count }, index) => (
        <ListRow
          key={merchant}
          title={merchant}
          detail={t(count === 1 ? 'transactions.countOne' : 'transactions.count', { count })}
          end={
            <Text weight="bold" figures>
              {money(spent)}
            </Text>
          }
          divided={index > 0}
          onPress={() => openActivity({ ...base, type: 'expense', search: merchant })}
        />
      ))}
    </Card>
  );
}

export function RecurringCard({ summary: { recurring } }: AnalysisBlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const dayLabel = useDayLabel();
  const openActivity = useOpenActivity();
  if (recurring.items.length === 0) return null;
  return (
    <Card title={t('analysis.recurring')} flush>
      <View style={styles.inset}>
        <Text size="figure" weight="bold" figures>
          {money(recurring.monthlyTotal)}
        </Text>
        <Text size="label" tone="dim">
          {t('analysis.recurringHelp')}
        </Text>
      </View>
      {recurring.items.map(({ merchant, amount, nextExpectedDate }) => (
        <ListRow
          key={merchant}
          title={merchant}
          detail={t('analysis.nextExpected', { date: dayLabel(nextExpectedDate) })}
          start={<Icon name="repeat" tone="dim" />}
          end={
            <Text weight="bold" figures>
              {money(amount)}
            </Text>
          }
          divided
          onPress={() => openActivity({ period: 'all', type: 'expense', search: merchant })}
        />
      ))}
    </Card>
  );
}

/** What the cards charge for borrowing, apart from what was bought with them. */
export function CardCostsCard({ summary: { cards, period } }: AnalysisBlockProps) {
  const { t, language } = useTranslation();
  const money = useMoney();
  if (cards.limit === 0 && cards.monthCosts === 0) return null;
  return (
    <Card title={t('analysis.cardCosts')}>
      <View>
        <Text size="figure" weight="bold" figures>
          {money(cards.monthCosts)}
        </Text>
        <Text size="label" tone="dim">
          {t(cards.monthCosts > 0 ? 'analysis.cardCostsHelp' : 'analysis.cardCostsNone', { month: formatMonth(period.endDate, language) })}
        </Text>
      </View>
      <Button kind="secondary" icon="card" label={t('home.seeCards')} onPress={() => router.push('/cards')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  // The rows bring their own space at the sides.
  list: { marginHorizontal: -CARD_PADDING },
  donut: { paddingHorizontal: CARD_PADDING, paddingVertical: space.sm },
  bars: { paddingBottom: space.sm },
  inset: { paddingHorizontal: CARD_PADDING, paddingBottom: space.md },
  split: { flexDirection: 'row', gap: 2, height: 12, borderRadius: radius.full, overflow: 'hidden' },
  part: { height: 12 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  legend: { flexDirection: 'row', gap: space.sm, flexGrow: 1 },
  swatch: { width: 12, height: 12, borderRadius: 3, marginTop: 4 },
});
