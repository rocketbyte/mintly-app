import { Screen } from '@/components/primitives';
import { useTranslation } from '@/lib/i18n';
import {
  AccountSection,
  AppearanceSection,
  EmailSection,
  LanguageSection,
  SendersSection,
  WalletSection,
} from './sections';

export function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t('nav.settings')} parent="/(tabs)">
      <EmailSection />
      <SendersSection />
      <WalletSection />
      <AppearanceSection />
      <LanguageSection />
      <AccountSection />
    </Screen>
  );
}
