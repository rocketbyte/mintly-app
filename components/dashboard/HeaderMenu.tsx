import React from 'react';
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useThemeColors } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { useMe } from '@/hooks/use-me';

interface HeaderMenuProps {
  visible: boolean;
  onClose: () => void;
  isDark: boolean;
}

interface SignOutStrings {
  title: string;
  cancel: string;
  signOut: string;
}

// Confirms before signing out. On RN, Alert.alert is the native primitive on
// iOS/Android; on react-native-web it falls through to window.confirm. The
// menu only renders on mobile surfaces, so this covers every actual call site.
function confirmSignOut(onConfirm: () => void, s: SignOutStrings) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(s.title)) onConfirm();
    return;
  }
  Alert.alert(
    s.title,
    undefined,
    [
      { text: s.cancel, style: 'cancel' },
      { text: s.signOut, style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true }
  );
}

export function HeaderMenu({ visible, onClose, isDark }: HeaderMenuProps) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const email = useMe().data?.email ?? '';
  const toggleDark = useAppStore((s) => s.toggleDark);
  const signOut = useAppStore((s) => s.signOut);

  const handleSignOut = () => {
    confirmSignOut(() => {
      onClose();
      void signOut();
    }, {
      title: t('plan.signOutConfirm'),
      cancel: t('common.cancel'),
      signOut: t('plan.signOut'),
    });
  };

  const handleThemeToggle = () => {
    toggleDark();
  };

  const handleBudgetSettings = () => {
    onClose();
    router.push('/(tabs)/budget' as never);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          // Stop propagation so taps inside the sheet don't close it.
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.sheet,
            { backgroundColor: c.card, borderColor: c.hair },
          ]}
        >
          <View style={styles.headerRow}>
            <Text style={[styles.headerLabel, { color: c.dim }]}>{t('menu.signedIn')}</Text>
            <Text
              style={[styles.headerEmail, { color: c.ink }]}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {email || t('menu.signedInFallback')}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: c.hair }]} />

          <MenuRow
            iconName="settings"
            label={t('menu.budgetSettings')}
            onPress={handleBudgetSettings}
            color={c.ink}
          />

          <MenuRow
            iconName={isDark ? 'sun' : 'moon'}
            label={isDark ? t('nav.lightMode') : t('nav.darkMode')}
            onPress={handleThemeToggle}
            color={c.ink}
          />

          <MenuRow
            iconName="logout"
            label={t('plan.signOut')}
            onPress={handleSignOut}
            color={c.ink}
            destructive
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type MenuIconName = 'sun' | 'moon' | 'logout' | 'settings';

interface MenuRowProps {
  iconName: MenuIconName;
  label: string;
  color: string;
  destructive?: boolean;
  onPress: () => void;
}

function MenuRow({ iconName, label, color, destructive, onPress }: MenuRowProps) {
  const tint = destructive ? '#9A5C5C' : color;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <MenuIcon name={iconName} color={tint} />
      <Text style={[styles.rowLabel, { color: tint }]}>{label}</Text>
    </Pressable>
  );
}

function MenuIcon({ name, color }: { name: MenuIconName; color: string }) {
  const stroke = 1.6;
  if (name === 'settings') {
    return (
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke={color} strokeWidth={stroke} fill="none" />
        <Path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  if (name === 'sun') {
    return (
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path
          d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <Path
          d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"
          stroke={color}
          strokeWidth={stroke}
          fill="none"
        />
      </Svg>
    );
  }
  if (name === 'moon') {
    return (
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path
          d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path
        d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 80,
    paddingHorizontal: 16,
  },
  sheet: {
    minWidth: 240,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
  headerRow: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  headerLabel: { fontSize: 10, fontFamily: 'InterMedium', letterSpacing: 0.6, marginBottom: 2 },
  headerEmail: { fontSize: 14, fontFamily: 'InterSemiBold' },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 14, marginVertical: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowPressed: { opacity: 0.6 },
  rowLabel: { fontSize: 14, fontFamily: 'Inter' },
});
