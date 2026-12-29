import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import Animated, { runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion, radius, space } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { enterSheet } from '@/lib/sheet-history';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { IconButton } from './Button';
import { Text } from './Text';

const isWeb = Platform.OS === 'web';
const OFFSCREEN = 900;
/** Past this distance, or this speed, letting go of the handle closes the sheet. */
const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 800;

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** The main action, always in view. */
  footer?: ReactNode;
  /** Before the title: the way back to an earlier question of the same sheet. */
  start?: ReactNode;
  /** On desktop it is a menu under this control instead of a dialog. */
  anchor?: RefObject<View | null>;
}

const MENU_WIDTH = 360;
const MENU_GAP = 6;
/** A menu gets at least this much of the height, even when its control is low in the window. */
const MENU_MIN_HEIGHT = 280;

/** Under its control, inside the window. */
function useMenuPlace(anchor: SheetProps['anchor'], isOpen: boolean): ViewStyle | null {
  const window = useWindowDimensions();
  const [place, setPlace] = useState<ViewStyle | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    anchor?.current?.measureInWindow((x, y, _, height) => {
      const top = Math.max(space.lg, Math.min(y + height + MENU_GAP, window.height - MENU_MIN_HEIGHT - space.lg));
      setPlace({
        top,
        left: Math.max(space.lg, Math.min(x, window.width - MENU_WIDTH - space.lg)),
        maxHeight: window.height - top - space.lg,
      });
    });
  }, [anchor, isOpen, window.width, window.height]);
  return place;
}

/**
 * A surface over the screen for one task: it rises from the bottom on phones and
 * is a dialog in the middle on desktop, or a menu under its control. Focus stays inside and goes back to where
 * it was; the backdrop, the close button, Escape and Back close it.
 */
export function Sheet({ visible, onClose, title, children, footer, start, anchor }: SheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isStill = useReducedMotion();
  const isDialog = useBreakpoint().isDesktop && isWeb;
  const isMenu = isDialog && !!anchor;
  const place = useMenuPlace(anchor, visible && isMenu);

  // It stays until it has left the screen.
  const [isMounted, setMounted] = useState(visible);
  if (visible && !isMounted) setMounted(true);
  const offset = useSharedValue(OFFSCREEN);
  const shade = useSharedValue(0);
  const height = useRef(OFFSCREEN);

  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => (visible ? enterSheet(() => close.current()) : undefined), [visible]);

  useEffect(() => {
    const duration = isStill ? 0 : motion.slow;
    if (visible) {
      if (!isWeb) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      shade.value = withTiming(1, { duration });
      offset.value = withTiming(0, { duration });
      return;
    }
    shade.value = withTiming(0, { duration });
    offset.value = withTiming(height.current, { duration });
    const timer = setTimeout(() => setMounted(false), duration);
    return () => clearTimeout(timer);
  }, [visible, isStill, offset, shade]);

  const drag = Gesture.Pan()
    .enabled(!isWeb)
    .onUpdate((event) => {
      offset.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      if (event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_VELOCITY) runOnJS(onClose)();
      else offset.value = withTiming(0, { duration: motion.normal });
    });

  const shadeStyle = useAnimatedStyle(() => ({ opacity: shade.value }));
  // Both always, as the width can change: what one form leaves out would stay from the other.
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: isDialog ? shade.value : 1,
    transform: [{ translateY: isDialog ? 0 : offset.value }],
  }));

  if (!isMounted) return null;
  const surface: ViewStyle = { backgroundColor: theme.dark ? theme.card : theme.bg, borderColor: theme.hair, shadowColor: theme.shadow };

  return (
    <Modal visible transparent statusBarTranslucent onRequestClose={onClose} {...{ 'aria-label': title }}>
      <KeyboardAvoidingView
        style={[styles.fill, isDialog && styles.center]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View style={[StyleSheet.absoluteFill, !isMenu && { backgroundColor: theme.backdrop }, shadeStyle]}>
          {/* A shortcut for touch and mouse; the close button is the one with a name. */}
          <Pressable style={styles.fill} onPress={onClose} tabIndex={-1} aria-hidden />
        </Animated.View>

        <Animated.View
          onLayout={(event) => {
            height.current = event.nativeEvent.layout.height;
          }}
          style={[
            styles.surface,
            surface,
            isMenu ? [styles.menu, place ?? styles.unplaced] : isDialog ? styles.dialog : [styles.sheet, { marginTop: insets.top + space.lg, paddingBottom: insets.bottom }],
            sheetStyle,
          ]}
        >
          <GestureDetector gesture={drag}>
            <View style={styles.head}>
              {!isDialog && <View style={[styles.handle, { backgroundColor: theme.track }]} />}
              {start}
              <Text size="title" weight="semibold" heading={2} style={styles.title}>
                {title}
              </Text>
              <IconButton icon="close" label={t('common.close')} onPress={onClose} />
            </View>
          </GestureDetector>
          <ScrollView style={styles.body} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer && <View style={[styles.footer, { borderTopColor: theme.hair }]}>{footer}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  center: { alignItems: 'center', justifyContent: 'center', padding: space.xl },
  surface: {
    flexShrink: 1,
    width: '100%',
    borderWidth: 1,
  },
  sheet: { maxWidth: 640, alignSelf: 'center', borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet },
  dialog: { maxWidth: 480, maxHeight: '90%', borderRadius: radius.sheet },
  menu: {
    position: 'absolute',
    width: MENU_WIDTH,
    borderRadius: radius.card,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
  },
  // Measured before it is seen.
  unplaced: { opacity: 0 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.xs,
    paddingTop: space.md,
    paddingBottom: space.xs,
  },
  handle: { position: 'absolute', top: space.xs, left: '50%', marginLeft: -20, width: 40, height: 4, borderRadius: radius.full },
  title: { flex: 1 },
  body: { flexGrow: 0, flexShrink: 1 },
  content: { gap: space.lg, paddingHorizontal: space.lg, paddingTop: space.xs, paddingBottom: space.lg },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
