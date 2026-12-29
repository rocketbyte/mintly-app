import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/icons';
import { badgeText, IconButton, Text } from '@/components/primitives';
import { Menu } from '@/components/navigation/Menu';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { radius, space, TOUCH } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useMe } from '@/hooks/use-me';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

/** Home's top bar: the menu, whose wallet and which period, and what is waiting. */
export function HomeHeader({ children }: { children?: ReactNode }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const me = useMe().data;
  const name = initials(me?.displayName || me?.email || '');
  const unread = useUnreadAlerts();
  const { canSwitch } = useWalletContext();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label={[t('nav.menu'), name].filter(Boolean).join(': ')}
        aria-expanded={isMenuOpen}
        onPress={() => setMenuOpen(true)}
        style={styles.avatarArea}
      >
        <View style={[styles.avatar, { backgroundColor: theme.accentTint }]}>
          {name ? (
            <Text size="label" weight="semibold" tone="accent">
              {name}
            </Text>
          ) : (
            <Icon name="person" size={18} tone="accent" />
          )}
        </View>
      </Pressable>
      <View style={styles.wallet}>
        <WalletSwitcher plain />
        {/* Taller than its words, to be touched. It comes closer to a name that is not a button. */}
        <View style={!canSwitch && styles.close}>{children}</View>
      </View>
      <IconButton
        icon="bell"
        badge={unread}
        label={unread > 0 ? t('nav.alertsUnread', { count: badgeText(unread) }) : t('nav.alerts')}
        onPress={() => router.push('/alerts')}
      />
      <Menu visible={isMenuOpen} onClose={closeMenu} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 64, paddingLeft: space.md, paddingRight: space.sm },
  wallet: { flex: 1, minWidth: 0, alignItems: 'flex-start' },
  close: { marginTop: -10 },
  avatarArea: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  avatar: { minWidth: 40, minHeight: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
