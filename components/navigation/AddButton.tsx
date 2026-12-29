import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet } from 'react-native';
import { Icon } from '@/components/icons';
import { Button } from '@/components/primitives/Button';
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

/** Who can add something, and whether it is done from the top of the page. Members can only look. */
function useAdding() {
  const { isDesktop } = useBreakpoint();
  return { canAdd: !useWalletContext().isReadOnly, isAtTop: isDesktop && Platform.OS === 'web' };
}

/** The round button over the corner of a place. It asks what to add. */
export function AddButton() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { canAdd, isAtTop } = useAdding();
  const setAdding = useAppStore((s) => s.setAdding);
  const isTyping = useIsTyping();
  if (!canAdd || isAtTop || isTyping) return null;
  return (
    <Pressable
      role="button"
      aria-label={t('add.open')}
      onPress={() => setAdding(true)}
      style={({ pressed }) => [styles.button, { backgroundColor: theme.accentFill, shadowColor: theme.shadow }, pressed && styles.pressed]}
    >
      <Icon name="plus" size={26} tone="onAccent" />
    </Pressable>
  );
}

/** The same at the top right of a place on desktop. */
export function AddAction() {
  const { t } = useTranslation();
  const { canAdd, isAtTop } = useAdding();
  const setAdding = useAppStore((s) => s.setAdding);
  if (!canAdd || !isAtTop) return null;
  return <Button icon="plus" label={t('add.open')} onPress={() => setAdding(true)} style={styles.action} />;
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
  action: { minHeight: 44, marginLeft: space.sm, marginRight: space.md },
});
