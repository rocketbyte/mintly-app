import { ScrollView, StyleSheet, View } from 'react-native';
import { useRefreshControl } from '@/components/AppRefreshControl';
import { BalanceCard } from '@/components/home/BalanceCard';
import {
  CardsCard,
  OtherCurrenciesCard,
  PaymentLine,
  RecentCard,
  UpcomingCard,
  useUrgentPayment,
  WhereCard,
} from '@/components/home/blocks';
import { LinkGmailCard, Welcome } from '@/components/home/HomeScreen';
import { NoteCard, SuggestionsCard } from '@/components/home/mintly';
import { SpentCard, type Loaded } from '@/components/home/SpentCard';
import { PeriodSelect } from '@/components/PeriodSelect';
import { Button, Columns, ErrorState, Loading, Skeleton } from '@/components/primitives';
import { space, WIDE_PAGE_WIDTH } from '@/constants/theme';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { useMoney } from '@/hooks/use-money';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';
import type { Slice } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';

/** The same blocks as on phones, in two columns. */
export function DesktopDashboard() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const refreshControl = useRefreshControl();
  const { insights, summary, figures, isNew } = useDashboardData(periodKey, { withLimits: true });

  return (
    <ScrollView role="main" refreshControl={refreshControl} style={{ backgroundColor: theme.bg }} contentContainerStyle={styles.page}>
      <View style={styles.bar}>
        <PeriodSelect isTitle value={periodKey} onChange={setPeriodKey} />
        {!isReadOnly && <Button icon="plus" label={t('transactions.add')} onPress={() => openSheet({ mode: 'add' })} />}
      </View>
      {summary && isNew ? (
        <Welcome />
      ) : summary && figures ? (
        <Blocks summary={summary} figures={figures} />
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

function Blocks({ summary, figures }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();
  const urgent = useUrgentPayment(summary);

  const limitOf = ({ key, amount }: Slice) => {
    const row = figures.categoryRows.find(({ category }) => category === key);
    if (!row?.percent) return money(amount);
    const percent = Math.round(row.percent);
    return row.budget
      ? t(percent > 100 ? 'dashboard.ofLimitOver' : 'plan.spentOf', { spent: money(amount, { whole: true }), limit: money(row.budget, { whole: true }) })
      : `${money(amount)} · ${t('dashboard.limitUsed', { percent })}`;
  };

  return (
    <>
      <LinkGmailCard />
      {urgent && <PaymentLine payment={urgent} />}
      <Columns
        wide={
          <>
            <SpentCard summary={summary} figures={figures} withChart />
            <WhereCard summary={summary} detail={limitOf} />
            <RecentCard summary={summary} />
          </>
        }
        narrow={
          <>
            <BalanceCard summary={summary} figures={figures} />
            <OtherCurrenciesCard summary={summary} />
            <NoteCard summary={summary} />
            <SuggestionsCard />
            <UpcomingCard summary={summary} urgent={urgent} />
            <CardsCard summary={summary} />
          </>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: WIDE_PAGE_WIDTH, alignSelf: 'center', padding: space.xl, gap: space.md },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
});
