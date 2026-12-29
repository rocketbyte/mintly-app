import { Fragment, type ReactNode } from 'react';
import { IfUnpaidCard } from '@/components/cards/IfUnpaidCard';
import { OtherCurrenciesCard } from '@/components/home/later';
import { SpendingHeader } from '@/components/navigation/SpendingHeader';
import { PeriodSelect } from '@/components/PeriodSelect';
import { Button, Card, Columns, EmptyState, ErrorState, Loading, Screen, Skeleton } from '@/components/primitives';
import { WhenNear } from '@/components/WhenNear';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useInsights, useMonthlyExpenses, usePeriod, useSpendingPace } from '@/hooks/use-insights';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { addMonths, monthOf, monthPeriod, type PeriodKey } from '@/lib/period';
import type { TransactionFilters } from '@/lib/transaction-filters';
import { useAppStore } from '@/store';
import type { MonthlyExpenses } from '@/types';
import { CardCostsCard, CashFlowCard, CategoriesCard, FixedCard, MerchantsCard, RecurringCard } from './blocks';
import { DailyChart } from './DailyChart';
import { EveryMonthCard } from './EveryMonthCard';
import { MonthByMonthCard } from './MonthByMonthCard';
import { ReadingsCard } from './ReadingsCard';
import { DailyReport, MonthlyNote } from './Reports';

/** Periods that are one month of the calendar. */
const isMonth = (key: PeriodKey) => key === 'thisMonth' || key === 'lastMonth';

/** Nothing in six months, and nothing to come. */
const isBlank = ({ trend, everyMonth, cardInterest }: MonthlyExpenses) =>
  everyMonth.total === 0 && cardInterest.ifUnpaid === 0 && trend.every(({ withoutCards, onCards, charged }) => !withoutCards && !onCards && !charged);

/** The dates of a month in Activity, by name where it has one. */
function useDatesOf(): (month: string) => Partial<TransactionFilters> {
  const today = useToday();
  return (month) => {
    if (month === monthOf(today)) return { period: 'thisMonth' };
    if (month === monthOf(addMonths(today, -1))) return { period: 'lastMonth' };
    const { startDate, endDate } = monthPeriod(month);
    return { period: 'custom', from: startDate, to: endDate };
  };
}

/** What a month cost and what it was made of, then where the money of the period came from and where it went. */
export function AnalysisScreen() {
  const { t } = useTranslation();
  const { isDesktop } = useBreakpoint();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const reading = useAppStore((s) => s.spendingReading);
  const chosenMonth = useAppStore((s) => s.spendingMonth);
  const chooseMonth = useAppStore((s) => s.setSpendingMonth);
  const datesOf = useDatesOf();
  const period = usePeriod(periodKey);
  const query = useInsights(period);
  const summary = query.data;
  const average = useSpendingPace(query.data?.period ?? period, summary?.period.isCurrentMonth === true).data?.dailyAverage;

  // The blocks of a month show the one of the period's last day until another is chosen.
  const lastMonth = monthOf(period.endDate);
  const month = chosenMonth ?? lastMonth;
  const pageMonth = isMonth(periodKey) ? lastMonth : null;
  const monthsQuery = useMonthlyExpenses(lastMonth);
  const months = monthsQuery.data;
  const hasCards = useCreditCards().data?.length !== 0;

  const base: Partial<TransactionFilters> = {
    period: periodKey,
    // The figures count the main currency only.
    currency: summary && summary.otherCurrencies.length > 0 ? summary.currency : null,
  };
  const isEmpty = summary?.cashFlow.count === 0;
  const hasMonths = !(isEmpty && months && isBlank(months));

  const readings = hasMonths && <ReadingsCard key="readings" month={month} homeMonth={pageMonth} datesOf={datesOf} />;
  const ifUnpaid = hasCards && (
    <WhenNear key="ifUnpaid">
      <IfUnpaidCard />
    </WhenNear>
  );
  const monthByMonth = hasMonths && <MonthByMonthCard key="months" lastMonth={lastMonth} chosen={month} onChoose={chooseMonth} />;
  const everyMonth = hasMonths && <EveryMonthCard key="everyMonth" month={month} pageMonth={pageMonth} />;

  let where: ReactNode;
  let rest: { wide: ReactNode; narrow: ReactNode } | null = null;
  if (!summary) {
    where = query.isError ? (
      <ErrorState key="where" title={t('analysis.couldNotLoad')} error={query.error} onRetry={() => void query.refetch()} />
    ) : (
      <AnalysisSkeleton key="where" />
    );
  } else if (isEmpty) {
    where = (
      <Fragment key="where">
        <EmptyState
          title={t('analysis.emptyTitle')}
          actions={periodKey !== 'last90' && <Button kind="secondary" label={t('analysis.seeLonger')} onPress={() => setPeriodKey('last90')} />}
        >
          {t('analysis.emptyBody')}
        </EmptyState>
        <OtherCurrenciesCard summary={summary} />
      </Fragment>
    );
  } else {
    where = <CategoriesCard key="where" summary={summary} base={base} />;
    rest = {
      wide: (
        <Fragment key="restWide">
          <CashFlowCard summary={summary} base={base} />
          <OtherCurrenciesCard summary={summary} />
          <Card title={t('analysis.daily')}>
            {/* Another period is another chart. */}
            <DailyChart key={periodKey} daily={summary.daily} currency={base.currency ?? null} average={average} />
          </Card>
        </Fragment>
      ),
      narrow: (
        <Fragment key="restNarrow">
          <FixedCard summary={summary} base={base} />
          <MerchantsCard summary={summary} base={base} />
          <RecurringCard summary={summary} base={base} />
          <CardCostsCard summary={summary} base={base} />
          <MonthlyNote />
          <DailyReport />
        </Fragment>
      ),
    };
  }

  const isSecond = reading === 'withInterest';
  return (
    <Screen
      wide
      adds
      readOnly={query.isPending && monthsQuery.isPending}
      header={<SpendingHeader tab="/analysis" actions={<PeriodSelect value={periodKey} onChange={setPeriodKey} />} />}
    >
      {isDesktop ? (
        <Columns wide={[readings, monthByMonth, where, rest?.wide]} narrow={[ifUnpaid, everyMonth, rest?.narrow]} />
      ) : (
        [readings, isSecond && ifUnpaid, monthByMonth, where, everyMonth, !isSecond && ifUnpaid, rest?.wide, rest?.narrow]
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
