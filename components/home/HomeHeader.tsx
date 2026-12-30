import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Avatar, useInitials } from '@/components/Avatar';
import { badgeText, IconButton } from '@/components/primitives';
import { Menu } from '@/components/navigation/Menu';
import { WalletSwitcher } from '@/components/WalletSwitcher';
import { pressStyle } from '@/components/primitives/press';
import { radius, space, TOUCH } from '@/constants/theme';
import { useUnreadAlerts } from '@/hooks/use-insights';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTranslation } from '@/lib/i18n';

/** Home's top bar: the menu, whose wallet and which period, and what is waiting. */
export function HomeHeader({ children }: { children?: ReactNode }) {
  const { t } = useTranslation();
  const name = useInitials();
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
        style={(state) => [styles.avatarArea, pressStyle(state)]}
      >
        <Avatar size={42} />
      </Pressable>
      <View style={styles.wallet}>
        <WalletSwitcher plain />
        {/* Taller than its words, to be touched. It comes closer to a name that is not a button. */}
        <View style={!canSwitch && styles.close}>{children}</View>
      </View>
      <IconButton
        icon="bell"
        fill="card"
        badge={unread}
        label={unread > 0 ? t('nav.alertsUnread', { count: badgeText(unread) }) : t('nav.alerts')}
        onPress={() => router.push('/alerts')}
      />
      <Menu visible={isMenuOpen} onClose={closeMenu} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 68, paddingLeft: space.lg - 1, paddingRight: space.lg },
  wallet: { flex: 1, minWidth: 0, alignItems: 'flex-start' },
  close: { marginTop: -10 },
  avatarArea: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
});
