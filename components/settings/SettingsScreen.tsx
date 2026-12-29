import { Screen } from '@/components/primitives';
import { useTranslation } from '@/lib/i18n';
import { AccountSection, AlertsSection, EmailSection, HelpSection, LookSection, WalletSection } from './sections';

export function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t('nav.settings')} parent="/(tabs)">
      <AccountSection />
      <WalletSection />
      <EmailSection />
      <AlertsSection />
      <LookSection />
      <HelpSection />
    </Screen>
  );
}
