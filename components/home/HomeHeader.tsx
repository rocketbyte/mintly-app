import { Pressable, StyleSheet, View } from 'react-native';
import { Link, router } from 'expo-router';
import { badgeText, IconButton, Text } from '@/components/primitives';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { radius, space, TOUCH } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useMe } from '@/hooks/use-me';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

/** Home's top bar: whose wallet, what is waiting, and the way to Settings. */
export function HomeHeader() {
  const theme = useTheme();
  const { t } = useTranslation();
  const me = useMe().data;
  const name = initials(me?.displayName || me?.email || '');
  const unread = useUnreadAlerts();
  return (
    <View style={styles.bar}>
      <View style={styles.wallet}>
        <WalletSwitcher />
      </View>
      <IconButton
        icon="bell"
        badge={unread}
        label={unread > 0 ? t('nav.alertsUnread', { count: badgeText(unread) }) : t('nav.alerts')}
        onPress={() => router.push('/alerts')}
      />
      <Link href="/settings" push asChild aria-label={[t('settings.openSettings'), name].filter(Boolean).join(': ')} style={styles.avatarArea}>
        <Pressable>
          <View style={[styles.avatar, { backgroundColor: theme.accentFill }]}>
            <Text size="label" weight="bold" tone="onAccent">
              {name}
            </Text>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 56, paddingLeft: space.lg, paddingRight: space.sm },
  wallet: { flex: 1, minWidth: 0, flexDirection: 'row' },
  avatarArea: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  avatar: { minWidth: 36, minHeight: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
