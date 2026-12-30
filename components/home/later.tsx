import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SpendingDonut } from '@/components/charts/SpendingDonut';
import { ConnectGmail } from '@/components/ConnectGmail';
import { Button, Card, EmptyState, Notice, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { googleAddress } from '@/hooks/use-connect-gmail';
import { isGmailBroken, useGmailStatus } from '@/hooks/use-gmail-status';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useUpdateTenant } from '@/hooks/use-tenant';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { mainOtherCurrency, spendingChange } from '@/lib/insight-text';
import { useTranslation } from '@/lib/i18n';
import type { Slice } from '@/lib/spending-slices';
import { useAppStore } from '@/store';
import type { BlockProps } from './blocks';

/** What the spending went on, and in one sentence how it differs from before. */
export function WhereCard({ summary, detail }: BlockProps & { detail?: (slice: Slice) => string | null }) {
  const { t, language } = useTranslation();
  const openActivity = useOpenActivity();
  const period = useAppStore((s) => s.dashboardPeriodKey);
  const change = summary.cashFlow.expenses > 0 ? spendingChange(summary, { t, language }) : null;
  const currency = summary.otherCurrencies.length > 0 ? summary.currency : null;
  return (
    <Card
      title={t('dashboard.whereItWent')}
      action={<Button kind="quiet" leads label={t('nav.spending')} onPress={() => router.navigate('/analysis')} style={styles.action} />}
    >
      <SpendingDonut summary={summary} detail={detail} onOpen={(categories) => openActivity({ period, currency, type: 'expense', categories })} />
      {change && <Text>{change}</Text>}
    </Card>
  );
}

/** Money in other currencies, apart, with the offer to use one that is used more than the main one. */
export function OtherCurrenciesCard({ summary }: BlockProps) {
  const { t } = useTranslation();
  const money = useMoney();
  const { isReadOnly } = useWalletContext();
  const update = useUpdateTenant();
  if (summary.otherCurrencies.length === 0) return null;
  const better = isReadOnly ? null : mainOtherCurrency(summary);

  return (
    <Card title={t('home.otherCurrencies')}>
      {summary.otherCurrencies.map(({ currency, income, expenses, count }) => (
        <View key={currency}>
          <Text weight="bold">{t(count === 1 ? 'home.currencyOne' : 'home.currencyCount', { currency, count })}</Text>
          <Text size="label" tone="dim" figures>
            {t('home.currencyTotals', { income: money(income, { currency }), expenses: money(expenses, { currency }) })}
          </Text>
        </View>
      ))}
      {better && (
        <Notice
          kind="neutral"
          title={t('home.mainCurrencyTitle', { currency: better })}
          actions={
            <Button
              label={t('home.mainCurrencyUse', { currency: better })}
              busy={update.isPending}
              onPress={() =>
                confirmDestructive(
                  t('home.mainCurrencyConfirm', { currency: better }),
                  t('home.mainCurrencyUse', { currency: better }),
                  t('common.cancel'),
                  () => update.mutate({ currency: better }),
                )
              }
            />
          }
        >
          {update.isError ? errorMessage(update.error, t) : t('home.mainCurrencyBody', { currency: summary.currency })}
        </Notice>
      )}
    </Card>
  );
}

/** A wallet without transactions: how to get them in. */
export function Welcome() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const { data: gmail } = useGmailStatus();
  const setAdding = useAppStore((s) => s.setAdding);
  if (isReadOnly) return <EmptyState title={t('home.emptyTitle')}>{t('home.emptyMember')}</EmptyState>;
  return (
    <Card>
      <EmptyState title={t('home.emptyTitle')}>
        {t(gmail?.isActive ? 'home.emptyLinked' : 'home.emptyBody')}
      </EmptyState>
      <View style={{ gap: space.md }}>
        {!gmail?.isActive && <ConnectGmail />}
        <Button kind="secondary" icon="plus" label={t('add.open')} onPress={() => setAdding(true)} />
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

const styles = StyleSheet.create({
  // Its words end where the text of the card does.
  action: { marginRight: -space.sm },
});
