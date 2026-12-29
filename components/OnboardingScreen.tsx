import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ConnectGmail } from '@/components/ConnectGmail';
import { Icon, type IconName } from '@/components/icons';
import { Badge, Button, Notice, Screen, Text } from '@/components/primitives';
import { SenderForm } from '@/components/settings/SenderForm';
import { radius, space } from '@/constants/theme';
import { useGmailStatus } from '@/hooks/use-gmail-status';
import { useSenders } from '@/hooks/use-senders';
import { useTheme } from '@/lib/theme';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

interface Step {
  icon: IconName;
  title: TranslationKey;
  body: TranslationKey;
  Action?: () => React.ReactNode;
}

const STEPS: Step[] = [
  { icon: 'wallet', title: 'onboarding.step1Title', body: 'onboarding.step1Sub' },
  { icon: 'mail', title: 'onboarding.step2Title', body: 'onboarding.step2Sub', Action: LinkMail },
  { icon: 'housing', title: 'onboarding.sendersTitle', body: 'onboarding.sendersSub', Action: AddSenders },
  { icon: 'assistant', title: 'onboarding.step3Title', body: 'onboarding.step3Sub' },
  { icon: 'chart', title: 'onboarding.step4Title', body: 'onboarding.step4Sub' },
];

/** The first minutes with Mintly: what it does, and what it needs to start. */
export function OnboardingScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [at, setAt] = useState(0);
  const { icon, title, body, Action } = STEPS[at];
  const isLast = at === STEPS.length - 1;
  const finish = () => router.replace('/(tabs)');

  return (
    <Screen
      header={
        <View style={styles.header}>
          <Text size="label" tone="dim" figures style={styles.count}>
            {t('onboarding.stepOf', { step: at + 1, total: STEPS.length })}
          </Text>
          {!isLast && <Button kind="quiet" label={t('onboarding.skip')} onPress={finish} />}
        </View>
      }
      footer={
        <View style={styles.footer}>
          {at > 0 && <Button kind="secondary" label={t('common.back')} onPress={() => setAt(at - 1)} />}
          <Button
            label={t(isLast ? 'onboarding.getStarted' : 'onboarding.continue')}
            onPress={isLast ? finish : () => setAt(at + 1)}
            style={styles.next}
          />
        </View>
      }
    >
      <View style={[styles.icon, { backgroundColor: theme.accentTint }]}>
        <Icon name={icon} size={36} tone="accent" />
      </View>
      <Text size="figure" weight="bold" heading={1}>
        {t(title)}
      </Text>
      <Text tone="dim">{t(body)}</Text>
      {Action && <Action />}
    </Screen>
  );
}

function LinkMail() {
  const { t } = useTranslation();
  const gmail = useGmailStatus().data;
  if (gmail?.isActive) return <Notice kind="good">{t('onboarding.linked', { email: gmail.email })}</Notice>;
  return <ConnectGmail />;
}

function AddSenders() {
  const senders = useSenders().data ?? [];
  return (
    <>
      <SenderForm source="onboarding" />
      <View style={styles.senders}>
        {senders.map(({ id, value }) => (
          <Badge key={id} kind="good" icon="check" label={value} />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: space.lg },
  count: { flex: 1 },
  icon: { width: 72, height: 72, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  senders: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, padding: space.lg },
  next: { flexGrow: 1 },
});
