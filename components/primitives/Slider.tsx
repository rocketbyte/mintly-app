import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  PanResponder,
  StyleSheet,
  type LayoutChangeEvent,
  type GestureResponderEvent,
  type PanResponderGestureState,
} from 'react-native';
import { Colors } from '@/constants/colors';

export interface SliderProps {
  value: number;
  max: number;
  min?: number;
  step?: number;
  onChange: (value: number) => void;
  /** Fired once when the gesture ends — good for persisting/throttling. */
  onSlidingComplete?: (value: number) => void;
  fillColor?: string;
  trackColor?: string;
  thumbColor?: string;
  disabled?: boolean;
}

const THUMB = 22;
const TRACK_HEIGHT = 6;

/**
 * Dependency-free, cross-platform (web + iOS + Android) slider built on
 * PanResponder. Layout is percentage-based so rendering doesn't depend on a
 * measured width; the measured width is only used to translate drag distance
 * into value deltas. Tapping the track jumps to that position.
 */
export function Slider({
  value,
  max,
  min = 0,
  step = 1,
  onChange,
  onSlidingComplete,
  fillColor = Colors.accent,
  trackColor = '#E5DDD0',
  thumbColor = Colors.accent,
  disabled = false,
}: SliderProps) {
  const widthRef = useRef(0);
  const [, setMeasured] = useState(0);
  // Keep the latest value/handlers reachable from the (once-created) responder.
  const valueRef = useRef(value);
  valueRef.current = value;
  const startValueRef = useRef(value);

  const clampToStep = useCallback(
    (raw: number) => {
      const clamped = Math.max(min, Math.min(max, raw));
      const stepped = Math.round((clamped - min) / step) * step + min;
      return Math.max(min, Math.min(max, stepped));
    },
    [min, max, step],
  );
  const clampRef = useRef(clampToStep);
  clampRef.current = clampToStep;

  const valueFromLocationX = (x: number): number => {
    const w = widthRef.current;
    if (w <= 0) return valueRef.current;
    const ratio = Math.max(0, Math.min(1, x / w));
    return clampRef.current(min + ratio * (max - min));
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        const next = valueFromLocationX(e.nativeEvent.locationX);
        startValueRef.current = next;
        onChange(next);
      },
      onPanResponderMove: (_e: GestureResponderEvent, gesture: PanResponderGestureState) => {
        const w = widthRef.current;
        if (w <= 0) return;
        const delta = (gesture.dx / w) * (max - min);
        onChange(clampRef.current(startValueRef.current + delta));
      },
      onPanResponderRelease: () => {
        onSlidingComplete?.(valueRef.current);
      },
      onPanResponderTerminate: () => {
        onSlidingComplete?.(valueRef.current);
      },
    }),
  ).current;

  const onLayout = (e: LayoutChangeEvent) => {
    widthRef.current = e.nativeEvent.layout.width;
    setMeasured(e.nativeEvent.layout.width);
  };

  const ratio = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
  const pct = `${ratio * 100}%`;

  return (
    <View
      onLayout={onLayout}
      style={[styles.container, disabled && styles.disabled]}
      accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: value }}
      {...responder.panHandlers}
    >
      <View style={[styles.track, { backgroundColor: trackColor }]} />
      <View style={[styles.fill, { backgroundColor: fillColor, width: pct as never }]} />
      <View
        style={[
          styles.thumb,
          { backgroundColor: thumbColor, left: pct as never, marginLeft: -THUMB / 2 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: THUMB + 8,
    justifyContent: 'center',
    // Web cursor affordance; ignored on native.
    ...(({ cursor: 'pointer' } as unknown) as object),
  },
  disabled: { opacity: 0.5 },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});
