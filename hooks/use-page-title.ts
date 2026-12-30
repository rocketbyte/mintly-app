import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useSegments } from 'expo-router';
import { APP_NAME } from '@/constants/brand';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

const TITLES: Record<string, TranslationKey> = {
  '(auth)': 'auth.signIn',
  '(tabs)/transactions': 'nav.activity',
  '(tabs)/budget': 'spending.budget',
  '(tabs)/cards': 'nav.cards',
  '(tabs)/chat': 'nav.assistant',
  '(tabs)/analysis': 'nav.spending',
  'analysis/[id]': 'analysis.report',
  alerts: 'nav.alerts',
  'cards/[id]': 'nav.card',
  settings: 'nav.settings',
  'settings/agents': 'nav.agents',
  onboarding: 'onboarding.title',
  '+not-found': 'notFound.title',
};

/** Names the browser tab after the page, in the language of the app. Home is just the app. */
export function usePageTitle(): void {
  const { t } = useTranslation();
  const title = TITLES[useSegments().join('/')];
  const text = title ? `${t(title)} · ${APP_NAME}` : APP_NAME;
  useEffect(() => {
    if (Platform.OS === 'web') document.title = text;
  }, [text]);
}
