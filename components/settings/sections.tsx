import { View } from 'react-native';
import { ConnectGmail } from '@/components/ConnectGmail';
import { Button, Card, IconButton, ListRow, Loading, Notice, Segmented, Skeleton, Text } from '@/components/primitives';
import { CARD_PADDING } from '@/constants/theme';
import { useDisconnectGmail } from '@/hooks/use-connect-gmail';
import { isGmailBroken, useGmailStatus } from '@/hooks/use-gmail-status';
import { useUpdateLanguage } from '@/hooks/use-language';
import { useMe, useWalletSettings } from '@/hooks/use-me';
import { useRemoveSender, useSenders } from '@/hooks/use-senders';
import { useUpdateTheme } from '@/hooks/use-theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import { SenderForm } from './SenderForm';

/** A failed change, beside what was changed. */
function Failed({ error }: { error: Error | null }) {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <Text size="label" tone="neg" role="alert">
      {errorMessage(error, t)}
    </Text>
  );
}

export function AppearanceSection() {
  const { t } = useTranslation();
  const theme = useTheme();
  const update = useUpdateTheme();
  return (
    <Card title={t('settings.appearance')}>
      <Segmented
        label={t('settings.appearance')}
        value={theme.dark ? 'dark' : 'light'}
        onChange={(value) => update.mutate(value)}
        options={[
          { value: 'light', label: t('settings.light'), icon: 'sun' },
          { value: 'dark', label: t('settings.dark'), icon: 'moon' },
        ]}
      />
      <Failed error={update.error} />
    </Card>
  );
}

export function LanguageSection() {
  const { t, language } = useTranslation();
  const update = useUpdateLanguage();
  return (
    <Card title={t('settings.language')}>
      <Segmented
        label={t('settings.language')}
        value={language}
        onChange={(value) => update.mutate(value)}
        options={SUPPORTED_LANGUAGES.map((value) => ({ value, label: LANGUAGE_LABELS[value].nativeLabel }))}
      />
      <Text size="label" tone="dim">
        {t('settings.languageHelp')}
      </Text>
      <Failed error={update.error} />
    </Card>
  );
}

/** What amounts and days are counted in. */
export function WalletSection() {
  const { t } = useTranslation();
  const { currency, timezone } = useWalletSettings();
  return (
    <Card title={t('settings.wallet')} flush>
      <ListRow title={t('settings.currency')} end={<Text tone="dim">{currency}</Text>} />
      <ListRow divided title={t('settings.timezone')} detail={timezone.replace(/_/g, ' ')} />
    </Card>
  );
}

/** The mail that is read for transactions. Members have no part in the owner's. */
export function EmailSection() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const status = useGmailStatus();
  const disconnect = useDisconnectGmail();
  if (isReadOnly) return null;
  const gmail = status.data;

  return (
    <Card title={t('settings.email')}>
      {status.isError ? (
        <>
          <Failed error={status.error} />
          <Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void status.refetch()} />
        </>
      ) : gmail === undefined ? (
        <Loading>
          <Skeleton height={48} />
        </Loading>
      ) : gmail?.isActive ? (
        <>
          <View>
            <Text size="label" tone="dim">
              {t('settings.connectedEmail')}
            </Text>
            <Text weight="medium">{gmail.email}</Text>
          </View>
          <Text size="label" tone="dim">
            {t('settings.emailHelp')}
          </Text>
          <Button
            kind="danger"
            label={t('settings.disconnect')}
            busy={disconnect.isPending}
            onPress={() =>
              confirmDestructive(t('settings.disconnectConfirm'), t('settings.disconnect'), t('common.cancel'), () => disconnect.mutate())
            }
          />
          <Failed error={disconnect.error} />
        </>
      ) : (
        <>
          <Text tone="dim">{t(isGmailBroken(gmail) ? 'gmail.brokenBody' : 'gmail.body')}</Text>
          <ConnectGmail label={isGmailBroken(gmail) ? t('gmail.reconnect') : undefined} />
        </>
      )}
    </Card>
  );
}

/**
 * The banks whose emails are read. Without any nothing is detected, so an empty
 * list says so. Only the owner can change it.
 */
export function SendersSection() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const senders = useSenders();
  const remove = useRemoveSender();
  const list = senders.data;

  return (
    <Card title={t('senders.title')}>
      <Text size="label" tone="dim">
        {t('senders.help')}
      </Text>
      {senders.isError ? (
        <>
          <Failed error={senders.error} />
          <Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void senders.refetch()} />
        </>
      ) : !list ? (
        <Loading>
          <Skeleton height={48} />
        </Loading>
      ) : list.length === 0 ? (
        <Notice kind="warning">{t('senders.emptyWarning')}</Notice>
      ) : (
        <View style={{ marginHorizontal: -CARD_PADDING }}>
          {list.map(({ id, value, kind }, index) => (
            <ListRow
              key={id}
              title={value}
              divided={index > 0}
              end={
                <>
                  <Text size="label" tone="dim">
                    {t(kind === 'domain' ? 'senders.kindDomain' : 'senders.kindAddress')}
                  </Text>
                  {!isReadOnly && (
                    <IconButton
                      icon="trash"
                      tone="neg"
                      label={t('senders.remove', { value })}
                      disabled={remove.isPending}
                      onPress={() =>
                        confirmDestructive(t('senders.removeConfirm', { value }), t('common.delete'), t('common.cancel'), () => remove.mutate(id))
                      }
                    />
                  )}
                </>
              }
            />
          ))}
        </View>
      )}
      <Failed error={remove.error} />
      {!isReadOnly && <SenderForm />}
    </Card>
  );
}

export function AccountSection() {
  const { t } = useTranslation();
  const me = useMe().data;
  const signOut = useAppStore((s) => s.signOut);
  return (
    <Card title={t('settings.account')}>
      {me && (
        <View>
          <Text size="label" tone="dim">
            {t('settings.signedInAs')}
          </Text>
          <Text weight="medium">{me.email}</Text>
        </View>
      )}
      <Button
        kind="secondary"
        icon="signOut"
        label={t('nav.signOut')}
        onPress={() => confirmDestructive(t('settings.signOutConfirm'), t('nav.signOut'), t('common.cancel'), () => void signOut())}
      />
    </Card>
  );
}
