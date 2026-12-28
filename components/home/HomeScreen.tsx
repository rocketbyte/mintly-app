import { View } from 'react-native';
import { router } from 'expo-router';
import { ConnectGmail } from '@/components/ConnectGmail';
import { Button, Card, EmptyState, ErrorState, Loading, Screen, Skeleton, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { googleAddress } from '@/hooks/use-connect-gmail';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { isGmailBroken, useGmailStatus } from '@/hooks/use-gmail-status';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { BalanceCard } from './BalanceCard';
import { CardsCard, ChangesCard, MonthlyNoteCard, OtherCurrenciesCard, RecentCard, TodayCard, UpcomingCard } from './blocks';
import { HomeHeader } from './HomeHeader';

/** "How am I doing?" on a phone: this month, one block after another, the most important first. */
export function HomeScreen() {
  const { t } = useTranslation();
  const { insights, summary, figures, isNew } = useDashboardData('thisMonth');

  if (!summary || !figures) {
    return (
      <Screen header={<HomeHeader />}>
        {insights.isError ? (
          <ErrorState title={t('home.loadError')} error={insights.error} onRetry={() => void insights.refetch()} />
        ) : (
          <HomeSkeleton />
        )}
      </Screen>
    );
  }

  if (isNew) {
    return (
      <Screen header={<HomeHeader />}>
        <Welcome />
      </Screen>
    );
  }

  return (
    <Screen header={<HomeHeader />}>
      <LinkGmailCard />
      <BalanceCard summary={summary} figures={figures} />
      <OtherCurrenciesCard summary={summary} />
      <TodayCard summary={summary} />
      <UpcomingCard summary={summary} />
      <ChangesCard summary={summary} />
      <CardsCard summary={summary} />
      <RecentCard summary={summary} />
      <MonthlyNoteCard />
      <Button kind="secondary" icon="chart" label={t('home.openAnalysis')} onPress={() => router.push('/analysis')} />
    </Screen>
  );
}

/** A wallet without transactions: how to get them in. */
export function Welcome() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const { data: gmail } = useGmailStatus();
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  if (isReadOnly) return <EmptyState icon="wallet" title={t('home.emptyTitle')}>{t('home.emptyMember')}</EmptyState>;
  return (
    <Card>
      <EmptyState icon="wallet" title={t('home.emptyTitle')}>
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
