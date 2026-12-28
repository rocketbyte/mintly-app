import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { radius, space, TOUCH } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { Text } from './Text';

interface ChipProps {
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** Tapping it takes it away. */
  removable?: boolean;
  icon?: ReactNode;
  /** Read instead of the text. */
  description?: string;
}

/** A choice that can be combined with others, or one that is active and can be removed. */
export function Chip({ label, onPress, selected = false, removable = false, icon, description }: ChipProps) {
  const theme = useTheme();
  const isOn = selected || removable;
  return (
    <Pressable role="button" aria-label={description} aria-pressed={removable ? undefined : selected} onPress={onPress} style={styles.chipArea}>
      {({ pressed }) => (
        <View
          style={[
            styles.chip,
            { backgroundColor: isOn ? theme.accentTint : theme.card, borderColor: isOn ? theme.accent : theme.edge },
            pressed && styles.pressed,
          ]}
        >
          {selected ? <Icon name="check" size={16} tone="accent" /> : icon}
          <Text size="label" weight="medium" tone={isOn ? 'accent' : 'ink'} style={styles.chipText}>
            {label}
          </Text>
          {removable && <Icon name="close" size={16} tone="accent" />}
        </View>
      )}
    </Pressable>
  );
}

/** Chips side by side; the only thing that may scroll sideways. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row} contentContainerStyle={styles.rowContent}>
      {children}
    </ScrollView>
  );
}

/** Chips on as many lines as they need. */
export const ChipGroup = ({ children }: { children: ReactNode }) => <View style={styles.group}>{children}</View>;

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

const styles = StyleSheet.create({
  // The tap area is taller than what is drawn.
  chipArea: { minHeight: TOUCH, maxWidth: '100%', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipText: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
  row: { flexGrow: 0 },
  rowContent: { gap: space.sm, paddingRight: space.lg },
  group: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.sm },
  segments: { flexDirection: 'row', flexWrap: 'wrap', padding: 2, borderRadius: radius.control },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexGrow: 1,
    flexBasis: 'auto',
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
