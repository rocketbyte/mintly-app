import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import Animated, { runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CARD_PADDING, motion, radius, space } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { confirmDestructive } from '@/lib/confirm';
import { enterSheet } from '@/lib/sheet-history';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { IconButton } from './Button';
import { Text } from './Text';

const isWeb = Platform.OS === 'web';
const OFFSCREEN = 900;
const PANEL_WIDTH = 440;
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
  /** On desktop it is a menu under this control instead of a panel at the side. */
  anchor?: RefObject<View | null>;
  /** A question in the middle of the screen, answered with the buttons of its footer. */
  isQuestion?: boolean;
  /** Something was typed and not saved: closing it asks first. */
  isUnsaved?: boolean;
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

/** The open sheets, and how to tell each that another one covers it. */
const open: ((isCovered: boolean) => void)[] = [];
/** The focus has moved to the new sheet by then: a browser refuses to hide what has it. */
const COVER_MS = 100;

/** A sheet under another one is not there for a screen reader. */
function useIsCovered(visible: boolean): boolean {
  const [isCovered, setCovered] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const under = open.at(-1);
    const timer = setTimeout(() => under?.(true), COVER_MS);
    open.push(setCovered);
    return () => {
      clearTimeout(timer);
      open.splice(open.indexOf(setCovered), 1);
      under?.(false);
    };
  }, [visible]);
  return isCovered;
}

/**
 * A surface over the screen for one task. On phones it rises from the bottom; on desktop
 * it enters at the side of the page, or is a menu under its control. A question is in the
 * middle on both. Focus stays inside and goes back to where it was; the backdrop, the
 * close button, Escape and Back close it.
 */
export function Sheet(props: SheetProps) {
  // It stays until it has left the screen.
  const [isMounted, setMounted] = useState(props.visible);
  if (props.visible && !isMounted) setMounted(true);
  if (!isMounted) return null;
  return (
    <ThemeProvider>
      <Surface {...props} onGone={() => setMounted(false)} />
    </ThemeProvider>
  );
}

function Surface({ visible, onClose, title, children, footer, start, anchor, isQuestion, isUnsaved, onGone }: SheetProps & { onGone: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isStill = useReducedMotion();
  const isBeside = useBreakpoint().isDesktop && isWeb;
  const isMenu = isBeside && !!anchor;
  const isPanel = isBeside && !isMenu && !isQuestion;
  const isSheet = !isBeside && !isQuestion;
  const place = useMenuPlace(anchor, visible && isMenu);
  const isCovered = useIsCovered(visible);

  const offset = useSharedValue(OFFSCREEN);
  const shade = useSharedValue(0);
  const height = useRef(OFFSCREEN);

  const askToClose = () => {
    if (!isUnsaved) onClose();
    else confirmDestructive(t('common.loseChanges'), t('common.discard'), t('common.keepEditing'), onClose);
  };
  const close = useRef(askToClose);
  const holds = useRef(false);
  const gone = useRef(onGone);
  useEffect(() => {
    close.current = askToClose;
    holds.current = !!isUnsaved;
    gone.current = onGone;
  });
  useEffect(() => (visible ? enterSheet(() => close.current(), () => holds.current) : undefined), [visible]);

  useEffect(() => {
    const away = isPanel ? PANEL_WIDTH + 2 * space.md : height.current;
    if (visible) {
      if (!isWeb) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      const duration = isStill ? 0 : motion.slow;
      shade.value = withTiming(1, { duration });
      offset.value = Math.min(offset.value, away);
      offset.value = withTiming(0, { duration });
      return;
    }
    const duration = isStill ? 0 : motion.normal;
    shade.value = withTiming(0, { duration });
    offset.value = withTiming(away, { duration });
    const timer = setTimeout(() => gone.current(), duration);
    return () => clearTimeout(timer);
  }, [visible, isStill, isPanel, offset, shade]);

  const drag = Gesture.Pan()
    .enabled(isSheet)
    .activeOffsetY(8)
    .onUpdate((event) => {
      offset.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      const isLetGo = event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_VELOCITY;
      if (isLetGo) runOnJS(askToClose)();
      if (!isLetGo || isUnsaved) offset.value = withTiming(0, { duration: motion.normal });
    });

  const shadeStyle = useAnimatedStyle(() => ({ opacity: shade.value }));
  // All of them always, as the width can change: what one form leaves out would stay from the other.
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: isSheet || isPanel ? 1 : shade.value,
    transform: [{ translateX: isPanel ? offset.value : 0 }, { translateY: isSheet ? offset.value : 0 }],
  }));

  const form = isMenu
    ? [styles.menu, place ?? styles.unplaced]
    : isPanel
      ? styles.panel
      : isQuestion
        ? styles.question
        : [styles.sheet, { marginTop: insets.top + space.lg, paddingBottom: insets.bottom }];

  return (
    <Modal visible transparent statusBarTranslucent onRequestClose={askToClose} {...{ 'aria-label': title, 'aria-hidden': isCovered }}>
      <KeyboardAvoidingView
        style={[styles.fill, isQuestion && styles.center]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View style={[StyleSheet.absoluteFill, !isMenu && { backgroundColor: theme.backdrop }, shadeStyle]}>
          {/* A shortcut for touch and mouse; the close button is the one with a name. */}
          <Pressable style={styles.fill} onPress={askToClose} tabIndex={-1} aria-hidden />
        </Animated.View>

        <Animated.View
          onLayout={(event) => {
            height.current = event.nativeEvent.layout.height;
          }}
          style={[
            styles.surface,
            { backgroundColor: theme.card, boxShadow: theme.float },
            theme.dark && { borderWidth: 1, borderColor: theme.hair },
            form,
            sheetStyle,
          ]}
        >
          <GestureDetector gesture={drag}>
            <View style={[styles.head, isQuestion && styles.questionHead]}>
              {isSheet && <View style={[styles.handle, { backgroundColor: theme.track }]} />}
              {start}
              <Text size="title" weight="bold" heading={2} style={styles.title}>
                {title}
              </Text>
              {!isQuestion && <IconButton icon="close" fill="sel" label={t('common.close')} onPress={askToClose} />}
            </View>
          </GestureDetector>
          <ScrollView style={[styles.body, isPanel && styles.fullBody]} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer && <View style={[styles.footer, { borderTopColor: isQuestion ? 'transparent' : theme.hair }]}>{footer}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  center: { alignItems: 'center', justifyContent: 'center', padding: space.xl },
  surface: { flexShrink: 1, width: '100%', overflow: 'hidden' },
  sheet: { maxWidth: 640, alignSelf: 'center', borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet },
  panel: { position: 'absolute', top: space.md, right: space.md, bottom: space.md, width: PANEL_WIDTH, borderRadius: radius.sheet },
  question: { maxWidth: 420, maxHeight: '90%', borderRadius: radius.sheet },
  menu: { position: 'absolute', width: MENU_WIDTH, borderRadius: radius.card },
  // Measured before it is seen.
  unplaced: { opacity: 0 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: CARD_PADDING,
    paddingRight: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.sm,
  },
  questionHead: { paddingTop: space.xl, paddingBottom: 0 },
  handle: { position: 'absolute', top: space.sm, left: '50%', marginLeft: -20, width: 40, height: 4, borderRadius: radius.full },
  title: { flex: 1, minWidth: 0, overflowWrap: 'anywhere' } as object,
  body: { flexGrow: 0, flexShrink: 1 },
  fullBody: { flexGrow: 1 },
  content: { gap: space.lg, paddingHorizontal: CARD_PADDING, paddingTop: space.xs, paddingBottom: CARD_PADDING },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    paddingHorizontal: CARD_PADDING,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
