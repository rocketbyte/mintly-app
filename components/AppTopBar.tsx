import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useThemeColors } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import { useWalletContext } from '@/hooks/use-wallets';
import { useAlerts } from '@/hooks/use-alerts';
import { useMe } from '@/hooks/use-me';
import { selectUnreadAlerts, useAppStore } from '@/store';
import { WalletSwitcher, walletDisplayName } from '@/components/WalletSwitcher';
import { HeaderMenu } from '@/components/dashboard/HeaderMenu';

function BellIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M10 21a2 2 0 0 0 4 0" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

function WalletIcon({ color }: { color: string }) {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24">
      <Path
        d="M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M18 12a2 2 0 0 0 0 4h4v-4h-4z"
        stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Persistent, fixed top bar for mobile surfaces (native + mobile web). Pinned
 * inside the top safe area and rendered once by the tab layout, above `<Tabs>`,
 * so it never scrolls with screen content and is shared by every tab.
 *
 * Owns the top safe-area inset — individual tab screens therefore must NOT also
 * claim the top edge (they would double-pad).
 */
export function AppTopBar() {
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const { activeWallet, isReadOnly } = useWalletContext();
  const unread = selectUnreadAlerts(useAlerts());
  const displayName = useMe().data?.displayName ?? '';
  const [menuVisible, setMenuVisible] = useState(false);

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '·';

  const readOnlyBg = isDark ? 'rgba(139,111,71,0.18)' : '#F3EDE2';

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: c.bg }}>
      <View style={[styles.bar, { borderBottomColor: c.hair }]}>
        <View style={styles.left}>
          <View style={[styles.brandBadge, { backgroundColor: c.accent }]}>
            <Text style={styles.brandMark}>✦</Text>
          </View>
          <Text style={[styles.brandWord, { color: c.ink }]}>{t('topBar.brand')}</Text>
          <View style={styles.switcherSlot}>
            <WalletSwitcher isDark={isDark} />
          </View>
        </View>

        <View style={styles.right}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('topBar.viewAlerts')}
            onPress={() => router.push('/(tabs)/alerts' as never)}
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <BellIcon color={c.ink} />
            {unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text>
              </View>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.openAccountMenu')}
            onPress={() => setMenuVisible(true)}
            style={({ pressed }) => [styles.avatar, { backgroundColor: c.accent, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </Pressable>
        </View>
      </View>

      {isReadOnly && (
        <View style={[styles.readOnly, { backgroundColor: readOnlyBg, borderBottomColor: c.hair }]}>
          <WalletIcon color={c.accent} />
          <Text style={[styles.readOnlyText, { color: c.ink }]} numberOfLines={1}>
            {t('wallet.viewingReadOnly', { name: walletDisplayName(activeWallet, t) })}
          </Text>
        </View>
      )}

      <HeaderMenu visible={menuVisible} onClose={() => setMenuVisible(false)} isDark={isDark} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, minWidth: 0 },
  brandBadge: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  brandMark: { color: '#FFF', fontSize: 13 },
  brandWord: { fontSize: 15, fontFamily: 'InterBold', letterSpacing: -0.4, flexShrink: 0 },
  switcherSlot: { flexShrink: 1, minWidth: 0 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 0 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: '#9A5C5C', borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  badgeText: { color: '#FFF', fontSize: 9, fontFamily: 'InterBold' },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { color: '#FFF', fontSize: 12, fontFamily: 'InterBold', letterSpacing: 0.3 },
  readOnly: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  readOnlyText: { fontSize: 12, fontFamily: 'InterMedium', flexShrink: 1 },
});
