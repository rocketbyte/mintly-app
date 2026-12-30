import { Suspense } from 'react';
import { BalanceCard, BalanceSkeleton } from '@/components/home/BalanceCard';
import { ListSkeleton, RecentCard, ToPayCard } from '@/components/home/blocks';
import { LinkGmailCard, OtherCurrenciesCard, Welcome, WhereCard } from '@/components/home/later';
import { NoteCard, SuggestionsCard } from '@/components/home/notes';
import { WhereSkeleton } from '@/components/home/skeletons';
import { SpentCard, SpentSkeleton, type Loaded } from '@/components/home/SpentCard';
import { PeriodSelect } from '@/components/PeriodSelect';
import { Columns, ErrorState, Loading, PageHeader, Screen } from '@/components/primitives';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { useMoney } from '@/hooks/use-money';
import { useTranslation } from '@/lib/i18n';
import type { Slice } from '@/lib/spending-slices';
import { useAppStore } from '@/store';

/** The same blocks as on phones, in two columns. */
export function DesktopDashboard() {
  const { t } = useTranslation();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const { insights, summary, figures, isNew } = useDashboardData(periodKey, { withLimits: true });

  return (
    <Screen
      wide
      adds={!isNew}
      header={<PageHeader title={t('nav.home')} actions={!isNew && <PeriodSelect value={periodKey} onChange={setPeriodKey} />} adds={!isNew} />}
    >
      {summary && isNew ? (
        <Welcome />
      ) : summary && figures ? (
        <Blocks summary={summary} figures={figures} />
      ) : insights.isError ? (
        <ErrorState title={t('home.loadError')} error={insights.error} onRetry={() => void insights.refetch()} />
      ) : (
        <Loading>
          <Columns
            wide={
              <>
                <SpentSkeleton />
                <WhereSkeleton />
              </>
            }
            narrow={
              <>
                <BalanceSkeleton />
                <ListSkeleton rows={2} />
              </>
            }
          />
        </Loading>
      )}
    </Screen>
  );
}

function Blocks({ summary, figures }: Loaded) {
  const { t } = useTranslation();
  const money = useMoney();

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
      <Columns
        wide={
          <>
            <SpentCard summary={summary} figures={figures} />
            <WhereCard summary={summary} detail={limitOf} />
          </>
        }
        narrow={
          <>
            <BalanceCard summary={summary} figures={figures} />
            <ToPayCard summary={summary} />
            <Suspense fallback={null}>
              <NoteCard summary={summary} />
              <SuggestionsCard />
            </Suspense>
            <RecentCard summary={summary} />
          </>
        }
      />
      <OtherCurrenciesCard summary={summary} />
      <LinkGmailCard />
    </>
  );
}
