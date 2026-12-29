import { lazy, Suspense } from 'react';
import { View } from 'react-native';
import { ConnectGmail } from '@/components/ConnectGmail';
import { PeriodSelect } from '@/components/PeriodSelect';
import { Button, Card, EmptyState, ErrorState, Loading, Screen, Skeleton, Text } from '@/components/primitives';
import { WhenNear } from '@/components/WhenNear';
import { space } from '@/constants/theme';
import { googleAddress } from '@/hooks/use-connect-gmail';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { isGmailBroken, useGmailStatus } from '@/hooks/use-gmail-status';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { BalanceCard } from './BalanceCard';
import { OtherCurrenciesCard, PaymentLine, RecentCard, UpcomingCard, useUrgentPayment, WhereCard } from './blocks';
import { HomeHeader } from './HomeHeader';
import { SpentCard, type Loaded } from './SpentCard';

// They come near only after the first screen, and so does their code.
const NoteCard = lazy(async () => ({ default: (await import('./mintly')).NoteCard }));
const SuggestionsCard = lazy(async () => ({ default: (await import('./mintly')).SuggestionsCard }));

/** "How am I doing?" on a phone: one block after another, the most important first. */
export function HomeScreen() {
  const { t } = useTranslation();
  const periodKey = useAppStore((s) => s.dashboardPeriodKey);
  const setPeriodKey = useAppStore((s) => s.setDashboardPeriodKey);
  const { insights, summary, figures, isNew } = useDashboardData(periodKey);

  return (
    <Screen header={<HomeHeader />} adds={!isNew}>
      {summary && isNew ? (
        <Welcome />
      ) : (
        <>
          <PeriodSelect isTitle value={periodKey} onChange={setPeriodKey} />
          {summary && figures ? (
            <Blocks summary={summary} figures={figures} />
          ) : insights.isError ? (
            <ErrorState title={t('home.loadError')} error={insights.error} onRetry={() => void insights.refetch()} />
          ) : (
            <HomeSkeleton />
          )}
        </>
      )}
    </Screen>
  );
}

function Blocks({ summary, figures }: Loaded) {
  const urgent = useUrgentPayment(summary);
  return (
    <>
      <LinkGmailCard />
      {urgent && <PaymentLine payment={urgent} />}
      <SpentCard summary={summary} figures={figures} />
      <BalanceCard summary={summary} figures={figures} />
      <OtherCurrenciesCard summary={summary} />
      <WhenNear>
        <Suspense fallback={null}>
          <NoteCard summary={summary} />
        </Suspense>
      </WhenNear>
      <WhereCard summary={summary} />
      <WhenNear>
        <Suspense fallback={null}>
          <SuggestionsCard />
        </Suspense>
      </WhenNear>
      <UpcomingCard summary={summary} urgent={urgent} />
      <RecentCard summary={summary} />
    </>
  );
}

/** A wallet without transactions: how to get them in. */
export function Welcome() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const { data: gmail } = useGmailStatus();
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  if (isReadOnly) return <EmptyState title={t('home.emptyTitle')}>{t('home.emptyMember')}</EmptyState>;
  return (
    <Card>
      <EmptyState title={t('home.emptyTitle')}>
        {t(gmail?.isActive ? 'home.emptyLinked' : 'home.emptyBody')}
      </EmptyState>
      <View style={{ gap: space.md }}>
        {!gmail?.isActive && <ConnectGmail />}
        <Button kind="secondary" icon="plus" label={t('transactions.add')} onPress={() => openSheet({ mode: 'add' })} />
      </View>
    </Card>
  );
}

/** For someone who signed in with Google and has not linked their mail, or whose link stopped working. */
export function LinkGmailCard() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const status = useGmailStatus();
  const isBroken = isGmailBroken(status.data);
  if (isReadOnly || status.data === undefined || status.data?.isActive) return null;
  if (!isBroken && !googleAddress()) return null;
  return (
    <Card title={t(isBroken ? 'gmail.brokenTitle' : 'gmail.title')}>
      <Text tone="dim">{t(isBroken ? 'gmail.brokenBody' : 'gmail.body')}</Text>
      <ConnectGmail label={isBroken ? t('gmail.reconnect') : undefined} />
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
