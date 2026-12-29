import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet } from 'react-native';
import { Icon } from '@/components/icons';
import { radius, space } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useWalletContext } from '@/hooks/use-wallets';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';

const SIZE = 56;
/** What a page leaves under its last row so that it can be scrolled clear of the button. */
export const ADD_SPACE = SIZE + 2 * space.lg;

/** Browsers keep the page behind the keyboard; on the phone apps the page moves above it. */
function useIsTyping(): boolean {
  const [isTyping, setTyping] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const shown = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return isTyping;
}

/** Adds a transaction, over the corner of a section. Members can only look, and the desktop has it in its header. */
export function AddButton() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isDesktop } = useBreakpoint();
  const { isReadOnly } = useWalletContext();
  const openSheet = useAppStore((s) => s.openTransactionSheet);
  const isTyping = useIsTyping();
  if (isReadOnly || isTyping || (isDesktop && Platform.OS === 'web')) return null;
  return (
    <Pressable
      role="button"
      aria-label={t('transactions.add')}
      onPress={() => openSheet({ mode: 'add' })}
      style={({ pressed }) => [styles.button, { backgroundColor: theme.accentFill, shadowColor: theme.shadow }, pressed && styles.pressed]}
    >
      <Icon name="plus" size={26} tone="onAccent" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: space.lg,
    bottom: space.lg,
    width: SIZE,
    height: SIZE,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 4,
  },
  pressed: { opacity: 0.8 },
});
