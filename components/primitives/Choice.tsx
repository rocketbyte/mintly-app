import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion, radius, space, TOUCH } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { pressStyle, type PressState } from './press';
import { Text } from './Text';

/** Space checks a radio, as people expect; react-native-web answers to it only on buttons. */
export const checkWithSpace = (onCheck: () => void) => ({
  onKeyDown: (event: { nativeEvent: { key: string }; preventDefault: () => void }) => {
    if (event.nativeEvent.key !== ' ') return;
    event.preventDefault();
    onCheck();
  },
});

interface SegmentedProps<T extends string> {
  /** What is being chosen, for screen readers. */
  label: string;
  options: readonly { value: T; label: string; icon?: IconName }[];
  value: T | null;
  onChange: (value: T) => void;
}

interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What is behind the chosen part of a track. It slides to another, and is at the first one at once. */
export function Marker({ place }: { place: Place }) {
  const theme = useTheme();
  const isStill = useReducedMotion();
  const [x, y, width, height] = [useSharedValue(place.x), useSharedValue(place.y), useSharedValue(place.width), useSharedValue(place.height)];
  const isPlaced = useRef(false);
  useEffect(() => {
    const duration = isStill || !isPlaced.current ? 0 : motion.normal;
    isPlaced.current = true;
    const to = (end: number) => (duration === 0 ? end : withTiming(end, { duration }));
    x.value = to(place.x);
    y.value = to(place.y);
    width.value = to(place.width);
    height.value = to(place.height);
  }, [place.x, place.y, place.width, place.height, isStill, x, y, width, height]);
  const style = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));
  return <Animated.View pointerEvents="none" style={[styles.marker, { backgroundColor: theme.raised }, style]} />;
}

/** What each part of a track says of its place, for the marker. */
export function usePlaces<T extends string>() {
  const [places, setPlaces] = useState<Partial<Record<T, Place>>>({});
  const measure = (part: T) => ({ nativeEvent: { layout } }: { nativeEvent: { layout: Place } }) =>
    setPlaces((now) => {
      const before = now[part];
      const isSame = before && (['x', 'y', 'width', 'height'] as const).every((side) => before[side] === layout[side]);
      return isSame ? now : { ...now, [part]: { x: layout.x, y: layout.y, width: layout.width, height: layout.height } };
    });
  return { places, measure };
}

/** One of a few choices, all in view. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  const theme = useTheme();
  const { places, measure } = usePlaces<T>();
  const place = value === null ? undefined : places[value];
  return (
    <View role="radiogroup" aria-label={label} style={[styles.segments, { backgroundColor: theme.sel }]}>
      {place && <Marker place={place} />}
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={isOn}
            onPress={() => onChange(option.value)}
            {...checkWithSpace(() => onChange(option.value))}
            onLayout={measure(option.value)}
            // Until the marker knows its place.
            style={(state) => [styles.segment, isOn && !place && { backgroundColor: theme.raised }, pressStyle(state)]}
          >
            {option.icon && <Icon name={option.icon} size={16} tone={isOn ? 'onRaised' : 'dim'} />}
            <Text size="label" weight={isOn ? 'bold' : 'semibold'} tone={isOn ? 'onRaised' : 'dim'} style={styles.segmentText}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface SwitchRowProps {
  title: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

export function SwitchRow({ title, detail, value, onChange, disabled }: SwitchRowProps) {
  const theme = useTheme();
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchText}>
        <Text weight="semibold">{title}</Text>
        {detail && (
          <Text size="label" tone="dim">
            {detail}
          </Text>
        )}
      </View>
      <View style={styles.switchArea}>
        <Switch
          value={value}
          onValueChange={onChange}
          disabled={disabled}
          aria-label={title}
          trackColor={{ false: theme.edge, true: theme.accentFill }}
          thumbColor={value ? theme.onAccent : theme.card}
          {...({ activeThumbColor: theme.onAccent } as object)}
        />
      </View>
    </View>
  );
}

interface ChoiceRowProps {
  title: string;
  detail?: string;
  /** A tile or an icon before the title. */
  start?: ReactNode;
  /** What stands before the mark: an amount. */
  end?: string;
  checked: boolean;
  onPress: () => void;
  /** Can be combined with others, so it has a box. Otherwise it is one of a group of radios. */
  several?: boolean;
}

/** One line of a list to choose from. */
export function ChoiceRow({ title, detail, start, end, checked, onPress, several = false }: ChoiceRowProps) {
  const theme = useTheme();
  const isOn = checked && !several;
  return (
    <Pressable
      role={several ? 'checkbox' : 'radio'}
      aria-checked={checked}
      onPress={onPress}
      {...checkWithSpace(onPress)}
      style={(state) => [styles.choice, (isOn || (state as PressState).hovered) && { backgroundColor: isOn ? theme.sel : theme.field }, pressStyle(state)]}
    >
      {start}
      <View style={styles.choiceText}>
        <Text weight={isOn ? 'bold' : 'semibold'} tone="ink">
          {title}
        </Text>
        {detail && (
          <Text size="label" tone="dim">
            {detail}
          </Text>
        )}
      </View>
      <View style={styles.choiceEnd}>
        {end && (
          <Text size="label" tone="dim" figures>
            {end}
          </Text>
        )}
        {several ? (
          <View style={[styles.box, checked ? { backgroundColor: theme.accentFill, borderColor: theme.accentFill } : { borderColor: theme.edge }]}>
            {checked && <Icon name="check" size={16} tone="onAccent" />}
          </View>
        ) : (
          checked && <Icon name="check" tone="accentFill" />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: space.md,
    minHeight: 48,
    marginHorizontal: -space.sm,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.tile,
  },
  // Wide enough for a word; a longer amount moves below.
  choiceText: { flexGrow: 1, flexShrink: 1, flexBasis: 110, minWidth: 0 },
  choiceEnd: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', flexWrap: 'wrap', padding: 4, borderRadius: radius.control },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexGrow: 1,
    flexBasis: 'auto',
    minWidth: TOUCH,
    minHeight: TOUCH,
    paddingHorizontal: space.sm,
    borderRadius: 12,
  },
  marker: { position: 'absolute', top: 0, left: 0, borderRadius: 12, boxShadow: '0 1px 3px rgba(16,24,40,0.14)' },
  segmentText: { textAlign: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56 },
  switchText: { flex: 1, minWidth: 0, gap: 2 },
  switchArea: { minWidth: TOUCH, minHeight: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
