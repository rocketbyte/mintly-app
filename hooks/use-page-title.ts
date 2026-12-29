import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useSegments } from 'expo-router';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

const TITLES: Record<string, TranslationKey> = {
  '(auth)': 'auth.signIn',
  '(tabs)/transactions': 'nav.activity',
  '(tabs)/budget': 'nav.plan',
  '(tabs)/cards': 'nav.cards',
  '(tabs)/chat': 'chat.title',
  analysis: 'nav.analysis',
  'analysis/[id]': 'analysis.report',
  alerts: 'nav.alerts',
  'cards/[id]': 'cards.card',
  settings: 'nav.settings',
  onboarding: 'onboarding.title',
  '+not-found': 'notFound.title',
};

/** Names the browser tab after the page, in the language of the app. Home is just the app. */
export function usePageTitle(): void {
  const { t } = useTranslation();
  const title = TITLES[useSegments().join('/')];
  const text = title ? `${t(title)} · Kualtico` : 'Kualtico';
  useEffect(() => {
    if (Platform.OS === 'web') document.title = text;
  }, [text]);
}
