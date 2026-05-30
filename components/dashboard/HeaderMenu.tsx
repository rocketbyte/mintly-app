import React from 'react';
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';

interface HeaderMenuProps {
  visible: boolean;
  onClose: () => void;
  isDark: boolean;
}

// Confirms before signing out. On RN, Alert.alert is the native primitive on
// iOS/Android; on react-native-web it falls through to window.confirm. The
// menu only renders on mobile surfaces, so this covers every actual call site.
function confirmSignOut(onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm('Sign out of MyWallet?')) onConfirm();
    return;
  }
  Alert.alert(
    'Sign out of MyWallet?',
    undefined,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true }
  );
}

export function HeaderMenu({ visible, onClose, isDark }: HeaderMenuProps) {
  const t = useThemeColors(isDark);
  const email = useAppStore((s) => s.me?.email ?? '');
  const toggleDark = useAppStore((s) => s.toggleDark);
  const signOut = useAppStore((s) => s.signOut);

  const handleSignOut = () => {
    confirmSignOut(() => {
      onClose();
      void signOut();
    });
  };

  const handleThemeToggle = () => {
    toggleDark();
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
            { backgroundColor: t.card, borderColor: t.hair },
          ]}
        >
          <View style={styles.headerRow}>
            <Text style={[styles.headerLabel, { color: t.dim }]}>SIGNED IN</Text>
            <Text
              style={[styles.headerEmail, { color: t.ink }]}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {email || 'Signed in'}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: t.hair }]} />

          <MenuRow
            iconName={isDark ? 'sun' : 'moon'}
            label={isDark ? 'Light mode' : 'Dark mode'}
            onPress={handleThemeToggle}
            color={t.ink}
          />

          <MenuRow
            iconName="logout"
            label="Sign out"
            onPress={handleSignOut}
            color={t.ink}
            destructive
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface MenuRowProps {
  iconName: 'sun' | 'moon' | 'logout';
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

function MenuIcon({ name, color }: { name: 'sun' | 'moon' | 'logout'; color: string }) {
  const stroke = 1.6;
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
