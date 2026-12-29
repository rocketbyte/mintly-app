import { Platform, View } from 'react-native';
import { router } from 'expo-router';
import { Button, EmptyState, Screen } from '@/components/primitives';
import { darkTheme, lightTheme } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';

interface ErrorBoundaryProps {
  error: Error;
  retry: () => Promise<void>;
}

/** Part of the app did not download, for example because a new version replaced it. */
const isMissingPart = (error: Error) => error.name === 'AsyncRequireError' || /Loading module .* failed/.test(error.message);

function useRetry({ error, retry }: ErrorBoundaryProps): () => void {
  return () => {
    if (Platform.OS === 'web' && isMissingPart(error)) window.location.reload();
    else void retry();
  };
}

/** Takes the place of one page that could not be drawn. The bar or menu around it keeps working. */
export function PageError(props: ErrorBoundaryProps) {
  const { t } = useTranslation();
  const tryAgain = useRetry(props);
  return (
    <Screen title={t('pageError.title')}>
      <EmptyState
        icon="warning"
        title={t('pageError.heading')}
        actions={
          <>
            <Button label={t('common.retry')} icon="refresh" onPress={tryAgain} />
            <Button kind="secondary" label={t('common.goHome')} icon="home" onPress={() => router.replace('/(tabs)')} />
          </>
        }
      >
        {t('pageError.body')}
      </EmptyState>
    </Screen>
  );
}

/** The same when nothing at all could be drawn, so not even the router can be counted on. */
export function AppError(props: ErrorBoundaryProps) {
  const { t } = useTranslation();
  const isDark = useAppStore((s) => s.isDark);
  const tryAgain = useRetry(props);
  return (
    <View style={{ flex: 1, justifyContent: 'center', backgroundColor: (isDark ? darkTheme : lightTheme).bg }}>
      <EmptyState
        icon="warning"
        title={t('pageError.heading')}
        actions={
          <>
            <Button label={t('common.retry')} icon="refresh" onPress={tryAgain} />
            {Platform.OS === 'web' && (
              <Button kind="secondary" label={t('common.goHome')} icon="home" onPress={() => window.location.assign('/')} />
            )}
          </>
        }
      >
        {t('pageError.body')}
      </EmptyState>
    </View>
  );
}
