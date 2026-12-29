import { Button, Card, Columns, EmptyState, ErrorState, Loading, Screen, Skeleton } from '@/components/primitives';
import { OtherCurrenciesCard } from '@/components/home/later';
import { SpendingHeader } from '@/components/navigation/SpendingHeader';
import { PeriodSelect } from '@/components/PeriodSelect';
import { useInsights, usePeriod, useSpendingPace } from '@/hooks/use-insights';
import { useTranslation } from '@/lib/i18n';
import type { TransactionFilters } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';
import { CardCostsCard, CashFlowCard, CategoriesCard, FixedCard, MerchantsCard, RecurringCard } from './blocks';
import { DailyChart } from './DailyChart';
import { DailyReport, MonthlyNote } from './Reports';

/** Where the money of a period came from and where it went. */
export function AnalysisScreen() {
  const { t } = useTranslation();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const period = usePeriod(periodKey);
  const query = useInsights(period);
  const summary = query.data;
  const average = useSpendingPace(query.data?.period ?? period, summary?.period.isCurrentMonth === true).data?.dailyAverage;

  const base: Partial<TransactionFilters> = {
    period: periodKey,
    // The figures count the main currency only.
    currency: summary && summary.otherCurrencies.length > 0 ? summary.currency : null,
  };

  return (
    <Screen wide adds header={<SpendingHeader tab="/analysis" actions={<PeriodSelect value={periodKey} onChange={setPeriodKey} />} />}>
      {!summary ? (
        query.isError ? (
          <ErrorState title={t('analysis.couldNotLoad')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <AnalysisSkeleton />
        )
      ) : summary.cashFlow.count === 0 ? (
        <>
          <EmptyState
            title={t('analysis.emptyTitle')}
            actions={periodKey !== 'last90' && <Button kind="secondary" label={t('analysis.seeLonger')} onPress={() => setPeriodKey('last90')} />}
          >
            {t('analysis.emptyBody')}
          </EmptyState>
          <OtherCurrenciesCard summary={summary} />
        </>
      ) : (
        <Columns
          wide={
            <>
              <CashFlowCard summary={summary} base={base} />
              <OtherCurrenciesCard summary={summary} />
              <Card title={t('analysis.daily')}>
                {/* Another period is another chart. */}
                <DailyChart key={periodKey} daily={summary.daily} currency={base.currency ?? null} average={average} />
              </Card>
              <CategoriesCard summary={summary} base={base} />
            </>
          }
          narrow={
            <>
              <FixedCard summary={summary} base={base} />
              <MerchantsCard summary={summary} base={base} />
              <RecurringCard summary={summary} base={base} />
              <CardCostsCard summary={summary} base={base} />
              <MonthlyNote />
              <DailyReport />
            </>
          }
        />
      )}
    </Screen>
  );
}

function AnalysisSkeleton() {
  return (
    <Loading>
      <Card>
        <Skeleton width="40%" />
        <Skeleton width="65%" height={36} />
        <Skeleton height={44} />
        <Skeleton height={44} />
      </Card>
      <Card>
        <Skeleton width="40%" />
        <Skeleton height={140} />
      </Card>
      <Card>
        <Skeleton height={44} />
        <Skeleton height={44} />
        <Skeleton height={44} />
      </Card>
    </Loading>
  );
}
