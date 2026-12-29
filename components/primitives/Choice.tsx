import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { radius, space, TOUCH } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/lib/theme';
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

/** One of a few choices, all in view. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  const theme = useTheme();
  return (
    <View role="radiogroup" aria-label={label} style={[styles.segments, { backgroundColor: theme.field }]}>
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={isOn}
            onPress={() => onChange(option.value)}
            {...checkWithSpace(() => onChange(option.value))}
            style={[styles.segment, isOn && { backgroundColor: theme.card, borderColor: theme.accent }]}
          >
            {option.icon && <Icon name={option.icon} size={16} tone={isOn ? 'accent' : 'dim'} />}
            <Text size="label" weight={isOn ? 'semibold' : 'medium'} tone={isOn ? 'accent' : 'dim'} style={styles.segmentText}>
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
        <Text weight="medium">{title}</Text>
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
          thumbColor={theme.onAccent}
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
      style={({ pressed }) => [styles.choice, isOn && { backgroundColor: theme.accentTint }, pressed && styles.pressed]}
    >
      {start}
      <View style={styles.choiceText}>
        <Text weight={isOn ? 'semibold' : 'medium'} tone={isOn ? 'accent' : 'ink'}>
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
          checked && <Icon name="check" tone="accent" />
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
  pressed: { opacity: 0.6 },
  segments: { flexDirection: 'row', flexWrap: 'wrap', padding: 2, borderRadius: radius.control },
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
    borderRadius: radius.control - 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  segmentText: { textAlign: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56 },
  switchText: { flex: 1, minWidth: 0, gap: 2 },
  switchArea: { minWidth: TOUCH, minHeight: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
