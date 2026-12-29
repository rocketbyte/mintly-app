import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { radius, space, TOUCH } from '@/constants/theme';
import { Icon } from '@/components/icons';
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
            { backgroundColor: isOn ? theme.accentTint : theme.card, borderColor: isOn ? theme.accentTint : theme.hair },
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
});
