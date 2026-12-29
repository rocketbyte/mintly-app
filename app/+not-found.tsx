import { router } from 'expo-router';
import { Button, EmptyState, Screen } from '@/components/primitives';
import { useTranslation } from '@/lib/i18n';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default function NotFoundScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t('notFound.title')}>
      <EmptyState
        icon="search"
        title={t('notFound.heading')}
        // `/` is the sign-in page too, so it is right for anyone.
        actions={<Button label={t('common.goHome')} icon="home" onPress={() => router.replace('/')} />}
      >
        {t('notFound.body')}
      </EmptyState>
    </Screen>
  );
}
