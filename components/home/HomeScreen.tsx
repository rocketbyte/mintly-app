import { lazy, Suspense } from 'react';
import { PeriodSelect } from '@/components/PeriodSelect';
import { Card, ErrorState, Loading, Screen, Skeleton } from '@/components/primitives';
import { WhenNear } from '@/components/WhenNear';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { BalanceCard } from './BalanceCard';
import { RecentCard, ToPayCard } from './blocks';
import { HomeHeader } from './HomeHeader';
import { SpentCard, type Loaded } from './SpentCard';

// Not on the first screen of most visits, so their code is not in the entry.
const WhereCard = lazy(async () => ({ default: (await import('./later')).WhereCard }));
const OtherCurrenciesCard = lazy(async () => ({ default: (await import('./later')).OtherCurrenciesCard }));
const LinkGmailCard = lazy(async () => ({ default: (await import('./later')).LinkGmailCard }));
const Welcome = lazy(async () => ({ default: (await import('./later')).Welcome }));
const NoteCard = lazy(async () => ({ default: (await import('./mintly')).NoteCard }));
const SuggestionsCard = lazy(async () => ({ default: (await import('./mintly')).SuggestionsCard }));

/** "How am I doing?" on a phone: one block after another, the most important first. */
export function HomeScreen() {
  const { t } = useTranslation();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const { insights, summary, figures, isNew } = useDashboardData(periodKey);

  return (
    <Screen header={<HomeHeader>{!isNew && <PeriodSelect isTitle value={periodKey} onChange={setPeriodKey} />}</HomeHeader>} adds={!isNew}>
      {summary && isNew ? (
        <Suspense fallback={<HomeSkeleton />}>
          <Welcome />
        </Suspense>
      ) : summary && figures ? (
        <Blocks summary={summary} figures={figures} />
      ) : insights.isError ? (
        <ErrorState title={t('home.loadError')} error={insights.error} onRetry={() => void insights.refetch()} />
      ) : (
        <HomeSkeleton />
      )}
    </Screen>
  );
}

function Blocks({ summary, figures }: Loaded) {
  return (
    <>
      <SpentCard summary={summary} figures={figures} />
      <BalanceCard summary={summary} figures={figures} />
      <ToPayCard summary={summary} />
      <Suspense fallback={<WhereSkeleton />}>
        <WhereCard summary={summary} />
      </Suspense>
      <WhenNear>
        <Suspense fallback={null}>
          <NoteCard summary={summary} />
        </Suspense>
      </WhenNear>
      <WhenNear>
        <Suspense fallback={null}>
          <SuggestionsCard />
        </Suspense>
      </WhenNear>
      <RecentCard summary={summary} />
      <Suspense fallback={null}>
        <OtherCurrenciesCard summary={summary} />
        <LinkGmailCard />
      </Suspense>
    </>
  );
}

/** About as tall as the card, so what is below does not come near before its time. */
function WhereSkeleton() {
  return (
    <Card>
      <Skeleton width="45%" />
      <Skeleton height={360} />
    </Card>
  );
}

function HomeSkeleton() {
  return (
    <Loading>
      <Card>
        <Skeleton width="40%" />
        <Skeleton width="70%" height={36} />
        <Skeleton height={8} />
        <Skeleton width="60%" />
      </Card>
      <Card>
        <Skeleton width="30%" />
        <Skeleton width="55%" height={28} />
      </Card>
      <Card>
        <Skeleton width="35%" />
        <Skeleton height={40} />
        <Skeleton height={40} />
        <Skeleton height={40} />
      </Card>
    </Loading>
  );
}
