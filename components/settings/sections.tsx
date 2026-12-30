import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ConnectGmail } from '@/components/ConnectGmail';
import { Icon } from '@/components/icons';
import { Button, Card, IconButton, ListRow, Loading, Notice, Sheet, Skeleton, SkeletonRows, Text } from '@/components/primitives';
import { ChoiceRow } from '@/components/primitives/Choice';
import { CARD_PADDING } from '@/constants/theme';
import { useAgentKeys } from '@/hooks/use-agent-keys';
import { useDisconnectGmail } from '@/hooks/use-connect-gmail';
import { isGmailBroken, useGmailStatus } from '@/hooks/use-gmail-status';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useUpdateLanguage } from '@/hooks/use-language';
import { useMe, useWalletSettings } from '@/hooks/use-me';
import { useRemoveSender, useSenders } from '@/hooks/use-senders';
import { useUpdateTheme } from '@/hooks/use-theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { errorMessage, isNotOffered } from '@/lib/api-error';
import { confirmDestructive } from '@/lib/confirm';
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { askToSignOut } from '@/lib/unsaved';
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

/** Account and how to leave it. */
export function AccountSection() {
  const { t } = useTranslation();
  const me = useMe().data;
  const signOut = useAppStore((s) => s.signOut);
  return (
    <Card title={t('settings.account')} flush>
      <ListRow title={t('settings.signedInAs')} start={<Icon name="person" tone="dim" />} value={me?.email} end={!me && <Skeleton width={110} text="label" />} />
      <ListRow
        title={t('nav.signOut')}
        start={<Icon name="signOut" tone="dim" />}
        onPress={() => askToSignOut(t, signOut)}
        divided
      />
    </Card>
  );
}

/** What amounts and days are counted in. */
export function WalletSection() {
  const { t } = useTranslation();
  const { currency, timezone } = useWalletSettings();
  return (
    <Card title={t('settings.wallet')} flush>
      <ListRow title={t('settings.currency')} start={<Icon name="currency" tone="dim" />} value={currency} />
      <ListRow title={t('settings.timezone')} start={<Icon name="clock" tone="dim" />} value={timezone.replace(/_/g, ' ')} divided />
    </Card>
  );
}

/** The mail that is read for transactions, and the banks in it. Members have no part in the owner's mail. */
export function EmailSection() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const gmailQuery = useGmailStatus();
  const gmail = gmailQuery.data;
  const { data: senders, isError: sendersFailed } = useSenders();
  const [open, setOpen] = useState<'email' | 'banks' | null>(null);
  const close = () => setOpen(null);
  return (
    <Card title={t('settings.emailAndBanks')} flush>
      {!isReadOnly && (
        <ListRow
          title={t('settings.email')}
          start={<Icon name="mail" tone="dim" />}
          value={
            gmail === undefined
              ? undefined
              : gmail?.isActive
                ? gmail.email
                : t(isGmailBroken(gmail) ? 'settings.notReading' : 'settings.notLinked')
          }
          end={gmail === undefined && !gmailQuery.isError && <Skeleton width={110} text="label" />}
          onPress={() => setOpen('email')}
        />
      )}
      <ListRow
        title={t('senders.title')}
        start={<Icon name="bank" tone="dim" />}
        value={senders && String(senders.length)}
        end={!senders && !sendersFailed && <Skeleton width={24} text="label" />}
        onPress={() => setOpen('banks')}
        divided={!isReadOnly}
      />
      <Sheet visible={open === 'email'} onClose={close} title={t('settings.email')}>
        <LinkedEmail />
      </Sheet>
      <Sheet visible={open === 'banks'} onClose={close} title={t('senders.title')}>
        <Senders />
      </Sheet>
    </Card>
  );
}

export function AlertsSection() {
  const { t } = useTranslation();
  const unread = useUnreadAlerts();
  return (
    <Card title={t('nav.alerts')} flush>
      <ListRow
        title={t('settings.seeAlerts')}
        start={<Icon name="bell" tone="dim" />}
        value={unread > 0 ? t('nav.unread', { count: unread }) : undefined}
        href="/alerts"
      />
    </Card>
  );
}

/** The colours and the language of the app. */
export function LookSection() {
  const { t, language } = useTranslation();
  const theme = useTheme();
  const updateTheme = useUpdateTheme();
  const updateLanguage = useUpdateLanguage();
  const [open, setOpen] = useState<'theme' | 'language' | null>(null);
  const close = () => setOpen(null);
  const current = theme.dark ? 'dark' : 'light';
  return (
    <Card title={t('settings.look')} flush>
      <ListRow
        title={t('settings.appearance')}
        start={<Icon name={theme.dark ? 'moon' : 'sun'} tone="dim" />}
        value={t(`settings.${current}`)}
        onPress={() => setOpen('theme')}
      />
      <ListRow
        title={t('settings.language')}
        start={<Icon name="language" tone="dim" />}
        value={LANGUAGE_LABELS[language].nativeLabel}
        onPress={() => setOpen('language')}
        divided
      />
      {(updateTheme.error || updateLanguage.error) && (
        <View style={styles.failed}>
          <Failed error={updateTheme.error ?? updateLanguage.error} />
        </View>
      )}
      <Sheet visible={open === 'theme'} onClose={close} title={t('settings.appearance')}>
        <View role="radiogroup" aria-label={t('settings.appearance')}>
          {(['light', 'dark'] as const).map((value) => (
            <ChoiceRow
              key={value}
              title={t(`settings.${value}`)}
              start={<Icon name={value === 'dark' ? 'moon' : 'sun'} tone="dim" />}
              checked={value === current}
              onPress={() => {
                updateTheme.mutate(value);
                close();
              }}
            />
          ))}
        </View>
      </Sheet>
      <Sheet visible={open === 'language'} onClose={close} title={t('settings.language')}>
        <Text size="label" tone="dim">
          {t('settings.languageHelp')}
        </Text>
        <View role="radiogroup" aria-label={t('settings.language')}>
          {SUPPORTED_LANGUAGES.map((value) => (
            <ChoiceRow
              key={value}
              title={LANGUAGE_LABELS[value].nativeLabel}
              checked={value === language}
              onPress={() => {
                updateLanguage.mutate(value);
                close();
              }}
            />
          ))}
        </View>
      </Sheet>
    </Card>
  );
}

/** Left out until the server says that it has it. */
export function AgentsSection() {
  const { t } = useTranslation();
  const { data: keys, error } = useAgentKeys();
  if (!keys && (!error || isNotOffered(error))) return null;
  return (
    <Card title={t('agents.section')} flush>
      <ListRow title={t('nav.agents')} start={<Icon name="key" tone="dim" />} value={keys && String(keys.length)} href="/settings/agents" />
    </Card>
  );
}

/** The introduction also links an email account, which members have no part in. */
export function HelpSection() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  if (isReadOnly) return null;
  return (
    <Card title={t('settings.help')} flush>
      <ListRow title={t('settings.introduction')} start={<Icon name="info" tone="dim" />} href="/onboarding" />
    </Card>
  );
}

function LinkedEmail() {
  const { t } = useTranslation();
  const status = useGmailStatus();
  const disconnect = useDisconnectGmail();
  const gmail = status.data;

  return (
    <>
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
            <Text weight="semibold">{gmail.email}</Text>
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
    </>
  );
}

/**
 * The banks whose emails are read. Without any nothing is detected, so an empty
 * list says so. Only the owner can change it.
 */
function Senders() {
  const { t } = useTranslation();
  const { isReadOnly } = useWalletContext();
  const senders = useSenders();
  const remove = useRemoveSender();
  const list = senders.data;

  return (
    <>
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
          <SkeletonRows count={2} />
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
    </>
  );
}

const styles = StyleSheet.create({
  failed: { paddingHorizontal: CARD_PADDING, paddingBottom: CARD_PADDING },
});
