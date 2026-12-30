import { Screen } from '@/components/primitives';
import { useTranslation } from '@/lib/i18n';
import { AccountSection, AgentsSection, AlertsSection, EmailSection, HelpSection, LookSection, WalletSection } from './sections';

export function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t('nav.settings')} parent="/(tabs)">
      <AccountSection />
      <WalletSection />
      <EmailSection />
      <AlertsSection />
      <LookSection />
      <AgentsSection />
      <HelpSection />
    </Screen>
  );
}
