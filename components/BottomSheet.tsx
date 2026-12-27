import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { useThemeColors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const OFFSCREEN = 900;
const SPRING = { damping: 24, stiffness: 240, mass: 0.7 };
// Past this drop distance (or a fast downward flick) the sheet dismisses instead
// of springing back.
const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 800;

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  isDark: boolean;
  children: React.ReactNode;
}

/**
 * A transient surface that, on mobile, rises from the bottom as a draggable sheet
 * (spring in, fading backdrop, drag handle, flick-to-dismiss, light haptic on
 * open) and, on web, renders as a centered fade-in dialog. It owns the overlay,
 * animation, gesture, theming surface, and keyboard avoidance so callers only
 * supply the content.
 */
export function BottomSheet({ visible, onClose, isDark, children }: BottomSheetProps) {
  const t = useThemeColors(isDark);
  const insets = useSafeAreaInsets();
  const { isDesktop } = useBreakpoint();
  const isWeb = Platform.OS === 'web';
  // Centered dialog only on desktop-width web; at mobile width (native OR a
  // narrow browser) we rise as a real bottom sheet so the experience matches the
  // mobile app rather than showing a desktop card on a phone-sized screen.
  const useDialog = isWeb && isDesktop;

  // Keep the Modal mounted through the exit animation.
  const [mounted, setMounted] = useState(visible);
  const translateY = useSharedValue(OFFSCREEN);
  const progress = useSharedValue(0); // backdrop opacity 0..1
  const sheetHeight = useRef(OFFSCREEN);

  const unmount = () => setMounted(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      if (!isWeb) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      progress.value = withTiming(1, { duration: 200 });
      translateY.value = useDialog
        ? withTiming(0, { duration: 160 })
        : isWeb
          ? withTiming(0, { duration: 240 })
          : withSpring(0, SPRING);
    } else if (mounted) {
      progress.value = withTiming(0, { duration: 180 });
      translateY.value = withTiming(sheetHeight.current, { duration: 200 }, (finished) => {
        if (finished) runOnJS(unmount)();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const pan = Gesture.Pan()
    // Drag-to-dismiss only on native; mobile-web dismisses via the backdrop.
    .enabled(!isWeb)
    .onUpdate((e) => {
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > DISMISS_DISTANCE || e.velocityY > DISMISS_VELOCITY) {
        progress.value = withTiming(0, { duration: 180 });
        translateY.value = withTiming(sheetHeight.current, { duration: 200 }, (finished) => {
          if (finished) runOnJS(onClose)();
        });
      } else {
        translateY.value = withSpring(0, SPRING);
      }
    });

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  if (!mounted) return null;

  return (
    <Modal visible transparent statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.fill, useDialog && styles.webCenter]}>
          <AnimatedPressable style={[styles.backdrop, backdropStyle]} onPress={onClose} />

          {useDialog ? (
            <View style={[styles.webCard, { backgroundColor: t.card, borderColor: t.hair }]}>
              {children}
            </View>
          ) : (
            // Ends at the keyboard and below the status bar; a taller sheet shrinks its scroll area.
            <View style={[styles.sheetArea, { top: insets.top }]} pointerEvents="box-none">
              <Animated.View
                onLayout={(e) => {
                  sheetHeight.current = e.nativeEvent.layout.height + insets.bottom + 24;
                }}
                style={[
                  styles.sheet,
                  sheetStyle,
                  { backgroundColor: t.card, borderColor: t.hair, paddingBottom: insets.bottom + 8 },
                ]}
              >
                {/* Drag lives on the handle area only, so an inner ScrollView/TextInput
                    keeps its own gestures. */}
                <GestureDetector gesture={pan}>
                  <View style={styles.handleArea}>
                    <View style={[styles.handle, { backgroundColor: t.hair }]} />
                  </View>
                </GestureDetector>
                {children}
              </Animated.View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  webCenter: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 28 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheetArea: { position: 'absolute', left: 0, right: 0, bottom: 0, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '100%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
  },
  handleArea: { paddingTop: 10, paddingBottom: 6, alignItems: 'center' },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    opacity: 0.9,
  },
  webCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },
});
