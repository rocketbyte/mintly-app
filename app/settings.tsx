import { Screen } from '@/components/primitives';
import {
  AccountSection,
  AppearanceSection,
  EmailSection,
  LanguageSection,
  SendersSection,
  WalletSection,
} from '@/components/settings/sections';
import { useTranslation } from '@/lib/i18n';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default function SettingsPage() {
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
