import { StyleSheet, View } from 'react-native';
import { Button, ErrorState } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useMe } from '@/hooks/use-me';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';
import { AuthStatus } from '@/types';

/** Without knowing who the user is no page can load, so this stands over all of them until it is known. */
export function LaunchError() {
  const theme = useTheme();
  const { t } = useTranslation();
  const me = useMe();
  const authStatus = useAppStore((s) => s.authStatus);
  const signOut = useAppStore((s) => s.signOut);
  if (authStatus !== AuthStatus.Authenticated || me.data || !me.isError) return null;
  return (
    <View role="main" style={[styles.fill, { backgroundColor: theme.bg }]}>
      <View>
      <ErrorState title={t('bootstrap.error')} error={me.error} onRetry={() => void me.refetch()} />
      <Button kind="quiet" label={t('nav.signOut')} onPress={() => void signOut()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', padding: space.xl },
});
