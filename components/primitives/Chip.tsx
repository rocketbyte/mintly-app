import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { radius, space, TOUCH } from '@/constants/theme';
import { Icon } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { pressStyle } from './press';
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
      {(state) => (
        <View
          style={[
            styles.chip,
            { backgroundColor: isOn ? theme.ink : theme.field },
            pressStyle(state, isOn ? undefined : theme.sel),
          ]}
        >
          {selected && <Icon name="check" size={16} color={theme.bg} />}
          {icon}
          <Text size="label" weight="semibold" style={[styles.chipText, isOn && { color: theme.bg }]}>
            {label}
          </Text>
          {removable && <Icon name="close" size={16} color={theme.bg} />}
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
    paddingHorizontal: 14,
    paddingVertical: space.xs,
    borderRadius: radius.full,
  },
  chipText: { flexShrink: 1 },
  row: { flexGrow: 0 },
  rowContent: { gap: space.sm, paddingRight: space.lg },
  group: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.sm },
});
