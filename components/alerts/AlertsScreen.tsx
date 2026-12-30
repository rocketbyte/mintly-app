import { router } from 'expo-router';
import { Icon, type IconName } from '@/components/icons';
import { Button, Card, EmptyState, ErrorState, ListRow, Loading, Notice, Screen, SkeletonRows, Text } from '@/components/primitives';
import { useAlerts, useMarkAlertsRead } from '@/hooks/use-alerts';
import { useAmountText } from '@/hooks/use-amount-text';
import { useDayLabel } from '@/hooks/use-day-label';
import { useWalletSettings } from '@/hooks/use-me';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';
import { dayIn } from '@/lib/period';
import type { Alert, AlertKind } from '@/types';

const ICONS: Record<AlertKind, IconName> = { over: 'warning', large: 'amount', low: 'spending', tip: 'assistant' };

/** What the assistant noticed, newest first. Each one opens what it is about. */
export function AlertsScreen() {
  const { t } = useTranslation();
  const dayLabel = useDayLabel();
  const { timezone } = useWalletSettings();
  const { isReadOnly } = useWalletContext();
  const query = useAlerts();
  const markRead = useMarkAlertsRead();
  const openActivity = useOpenActivity();
  const write = useAmountText();
  const alerts = query.data;
  const unread = alerts?.filter((alert) => !alert.read).map((alert) => alert.id) ?? [];

  const open = ({ id, kind, read }: Alert) => {
    // Only the owner can mark an alert.
    if (!read && !isReadOnly) markRead.mutate([id]);
    if (kind === 'large') openActivity({ period: 'last30', type: 'expense', sort: '-amount' });
    else router.push(kind === 'tip' ? '/analysis' : '/budget');
  };

  return (
    <Screen title={t('nav.alerts')} parent="/(tabs)">
      {!alerts ? (
        query.isError ? (
          <ErrorState title={t('alerts.loadError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <Loading>
            <Card flush>
              <SkeletonRows count={5} flush />
            </Card>
          </Loading>
        )
      ) : alerts.length === 0 ? (
        <EmptyState title={t('alerts.allClear')}>
          {t('alerts.allClearBody')}
        </EmptyState>
      ) : (
        <>
          {unread.length > 0 && !isReadOnly && (
            <Button kind="secondary" icon="check" label={t('alerts.markAll')} onPress={() => markRead.mutate(unread)} />
          )}
          {markRead.isError && (
            <Notice kind="bad" live title={t('alerts.markError')}>
              {errorMessage(markRead.error, t)}
            </Notice>
          )}
          <Card flush>
            {alerts.map((alert, index) => (
              <ListRow
                key={alert.id}
                title={write(alert.title)}
                detail={
                  <>
                    <Text size="label" tone="dim">
                      {write(alert.body)}
                    </Text>
                    <Text size="caption" tone="dim">
                      {dayLabel(dayIn(timezone, alert.createdAt))}
                    </Text>
                    {!alert.read && (
                      <Text size="caption" weight="bold">
                        {t('alerts.new')}
                      </Text>
                    )}
                  </>
                }
                start={<Icon name={ICONS[alert.kind] ?? 'bell'} tone={alert.kind === 'over' ? 'neg' : alert.kind === 'tip' ? 'ai' : 'dim'} />}
                end={<Icon name="next" size={18} tone="dim" />}
                divided={index > 0}
                onPress={() => open(alert)}
              />
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
