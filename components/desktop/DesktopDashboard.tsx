import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { CategoryBar } from '@/components/analysis/CategoryBar';
import { DailyChart } from '@/components/analysis/DailyChart';
import { useRefreshControl } from '@/components/AppRefreshControl';
import { CardsCard, MonthlyNoteCard, OtherCurrenciesCard, RecentCard, UpcomingCard } from '@/components/home/blocks';
import { LinkGmailCard, Welcome } from '@/components/home/HomeScreen';
import { PeriodSelect } from '@/components/PeriodSelect';
import { Button, Card, ErrorState, Loading, Skeleton, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { useSpendingPace } from '@/hooks/use-insights';
import { useWalletSettings } from '@/hooks/use-me';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';
import { describePeriod } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';

type Dashboard = ReturnType<typeof useDashboardData>;
type Loaded = { summary: NonNullable<Dashboard['summary']>; figures: NonNullable<Dashboard['figures']> };

/** The same figures as on phones, side by side. */
export function DesktopDashboard() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { language } = useWalletSettings();
  const { isReadOnly } = useWalletContext();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const refreshControl = useRefreshControl();
  const { period, insights, summary, figures, isNew } = useDashboardData(periodKey, { withLimits: true });

  return (
    <ScrollView role="main" refreshControl={refreshControl} style={{ backgroundColor: theme.bg }} contentContainerStyle={styles.page}>
      <View style={styles.bar}>
        <Text size="figure" weight="bold" heading={1} style={styles.title}>
          {describePeriod(period, language)}
        </Text>
        <PeriodSelect value={periodKey} onChange={setPeriodKey} />
        {!isReadOnly && <Button icon="plus" label={t('transactions.add')} onPress={() => openSheet({ mode: 'add' })} />}
      </View>
      {summary && isNew ? (
        <Welcome />
      ) : summary && figures ? (
        <>
          <LinkGmailCard />
          <Kpis summary={summary} figures={figures} />
          <OtherCurrenciesCard summary={summary} />
          <View style={styles.columns}>
            <View style={styles.wide}>
              <Card title={t('analysis.daily')}>
                <DailyChart
                  key={periodKey}
                  daily={summary.daily}
                  currency={summary.otherCurrencies.length > 0 ? summary.currency : null}
                />
              </Card>
              <Categories summary={summary} figures={figures} />
            </View>
            <View style={styles.narrow}>
              <UpcomingCard summary={summary} />
              <CardsCard summary={summary} />
              <RecentCard summary={summary} />
              <MonthlyNoteCard />
              <Button kind="secondary" icon="chart" label={t('home.openAnalysis')} onPress={() => router.push('/analysis')} />
            </View>
          </View>
        </>
      ) : insights.isError ? (
        <ErrorState title={t('home.loadError')} error={insights.error} onRetry={() => void insights.refetch()} />
      ) : (
        <Loading>
          <Skeleton height={112} />
          <Skeleton height={320} />
        </Loading>
      )}
    </ScrollView>
  );
}

function Kpis({ summary, figures }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  // The server only knows the pace of this month.
  const pace = useSpendingPace(summary.period).data;
  const { income, expenses, fixed, count } = summary.cashFlow;
  const { balance, budgetFill, cardCosts } = figures;
  const limit = summary.budget?.total;

  const kpis: { label: string; value: string; note?: string; isBad?: boolean }[] = [
    {
      label: t(`dashboard.${balance.label}`),
      value: money(balance.amount),
      note:
        cardCosts > 0
          ? t('dashboard.cardCosts', { amount: money(cardCosts) })
          : t(count === 1 ? 'transactions.countOne' : 'transactions.count', { count }),
      isBad: balance.isNegative,
    },
    { label: t('dashboard.income'), value: money(income) },
    {
      label: t('dashboard.expenses'),
      value: money(expenses),
      note: budgetFill
        ? limit
          ? t('dashboard.budgetUsedOf', { percent: Math.round(budgetFill.percent), limit: money(limit) })
          : t('dashboard.budgetUsed', { percent: Math.round(budgetFill.percent) })
        : undefined,
    },
    ...(balance.net === null
      ? []
      : [{ label: t('dashboard.incomeMinusExpenses'), value: money(balance.net), isBad: balance.net < 0 }]),
    ...(pace && summary.period.isCurrentMonth ? [{ label: t('dashboard.dailyAvg'), value: money(pace.dailyAverage) }] : []),
    { label: t('analysis.fixed'), value: money(fixed) },
  ];
  return (
    <View style={styles.kpis}>
      {kpis.map(({ label, value, note, isBad }) => (
        <Card key={label} style={styles.kpi}>
          <View>
            <Text size="label" tone="dim">
              {label}
            </Text>
            <Text size="title" weight="bold" figures tone={isBad ? 'neg' : 'ink'}>
              {value}
            </Text>
            {note && (
              <Text size="label" tone="dim">
                {note}
              </Text>
            )}
          </View>
        </Card>
      ))}
    </View>
  );
}

function Categories({ summary, figures: { categoryRows } }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const openActivity = useOpenActivity();
  const period = useAppStore((s) => s.dashboardPeriodKey);
  if (categoryRows.length === 0) return null;
  const currency = summary.otherCurrencies.length > 0 ? summary.currency : null;
  return (
    <Card title={t('analysis.categories')} flush>
      <View style={styles.categories}>
        {categoryRows.map(({ category, spent, budget, percent }) => (
          <CategoryBar
            key={category}
            category={category}
            amount={money(spent)}
            percent={percent}
            isOver={(percent ?? 0) > 100}
            detail={
              percent === null
                ? ''
                : budget
                  ? t('dashboard.budgetUsedOf', { percent: Math.round(percent), limit: money(budget) })
                  : t('dashboard.limitUsed', { percent: Math.round(percent) })
            }
            onPress={() => openActivity({ period, currency, type: 'expense', categories: [category] })}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 1240, alignSelf: 'center', padding: space.xl, gap: space.lg },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.md },
  title: { flexGrow: 1 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  kpi: { flexGrow: 1, flexBasis: '30%' },
  columns: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, alignItems: 'flex-start' },
  wide: { flexGrow: 3, flexBasis: 420, gap: space.lg },
  narrow: { flexGrow: 2, flexBasis: 320, gap: space.lg },
  categories: { paddingBottom: space.sm },
});
