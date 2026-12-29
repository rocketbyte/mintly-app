import { Stack } from 'expo-router';
import { useTranslation } from '@/lib/i18n';

export { PageError as ErrorBoundary } from '@/components/PageError';

export default function AuthLayout() {
  const { t } = useTranslation();
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: t('auth.signIn') }} />
    </Stack>
  );
}
