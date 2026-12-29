import type { ReactNode, Ref } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space, TOUCH } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { Text } from './Text';

const KINDS = {
  primary: { fill: 'accentFill', tone: 'onAccent' },
  /** A soft fill, as wide as its words. */
  secondary: { fill: 'accentTint', tone: 'accent' },
  /** Text alone, for what matters less than what is beside it. */
  quiet: { fill: null, tone: 'accent' },
  danger: { fill: null, tone: 'neg' },
} as const;

interface ButtonProps {
  label: string;
  onPress: () => void;
  kind?: keyof typeof KINDS;
  icon?: IconName;
  /** A picture instead of an icon of the set, such as a brand's. */
  start?: ReactNode;
  /** Working on it: it shows so and ignores further taps. */
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, kind = 'primary', icon, start, busy = false, disabled = false, style }: ButtonProps) {
  const theme = useTheme();
  const { fill, tone } = KINDS[kind];
  const isText = kind === 'quiet' || kind === 'danger';
  return (
    <Pressable
      role="button"
      onPress={busy ? undefined : onPress}
      disabled={disabled}
      aria-busy={busy}
      aria-disabled={disabled || busy}
      style={({ pressed }) => [
        styles.button,
        kind !== 'primary' && styles.narrow,
        isText && styles.quiet,
        { backgroundColor: fill ? theme[fill] : 'transparent' },
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      {busy ? <ActivityIndicator size="small" color={theme[tone]} /> : icon ? <Icon name={icon} size={18} tone={tone} /> : start}
      <Text size={kind === 'primary' ? 'body' : 'label'} weight="semibold" tone={tone} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

/** How a badge writes a number; the label has to say the same. */
export const badgeText = (count: number): string => (count > 99 ? '99+' : String(count));

interface IconButtonProps {
  icon: IconName;
  /** What it does, for screen readers. */
  label: string;
  onPress: () => void;
  tone?: 'ink' | 'dim' | 'accent' | 'neg';
  /** Filled with the accent colour. */
  filled?: boolean;
  /** A number over its corner; it belongs in the label too. */
  badge?: number;
  disabled?: boolean;
  expanded?: boolean;
  ref?: Ref<View>;
}

export function IconButton({ icon, label, onPress, tone = 'ink', filled, badge = 0, disabled = false, expanded, ref }: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      ref={ref}
      role="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        filled && { backgroundColor: theme.accentFill },
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <Icon name={icon} size={22} tone={filled ? 'onAccent' : tone} />
      {badge > 0 && (
        <View style={[styles.badge, { backgroundColor: theme.dangerFill, borderColor: theme.bg }]}>
          <Text size="caption" weight="bold" tone="onDanger" figures>
            {badgeText(badge)}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    minHeight: 48,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.control,
  },
  narrow: { alignSelf: 'flex-start', minHeight: TOUCH },
  // Its words line up with the text above them.
  quiet: { paddingHorizontal: space.sm, marginHorizontal: -space.sm },
  label: { flexShrink: 1, textAlign: 'center' },
  dimmed: { opacity: 0.6 },
  icon: { width: TOUCH, height: TOUCH, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    paddingHorizontal: space.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
  },
});
