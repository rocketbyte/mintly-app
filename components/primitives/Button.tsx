import type { ReactNode, Ref } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space, TOUCH } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { pressStyle, type PressState } from './press';
import { Text } from './Text';

const KINDS = {
  primary: { fill: 'accentFill', tone: 'onAccent' },
  /** A soft fill, as wide as its words. */
  secondary: { fill: 'sel', tone: 'ink' },
  /** Raised over the page, for what a page is about. */
  raised: { fill: 'card', tone: 'ink' },
  /** Text alone, for what matters less than what is beside it. */
  quiet: { fill: null, tone: 'ink' },
  /** Softly filled, for what takes something away. */
  danger: { fill: 'sel', tone: 'neg' },
  /** In the question that comes before it is done. */
  dangerNow: { fill: 'dangerFill', tone: 'onDanger' },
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
  /** Leads to another page, so it ends in an arrow. */
  leads?: boolean;
  /** Beside another that matters less: its words are of the same size. */
  isPaired?: boolean;
  /** Opens a list to choose from. */
  opens?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, kind = 'primary', icon, start, busy = false, disabled = false, leads, isPaired, opens, style }: ButtonProps) {
  const theme = useTheme();
  const { fill, tone } = KINDS[kind];
  const isText = kind === 'quiet';
  const isWide = kind === 'primary' || kind === 'dangerNow';
  return (
    <Pressable
      role="button"
      onPress={busy ? undefined : onPress}
      disabled={disabled}
      aria-busy={busy}
      aria-disabled={disabled || busy}
      style={(state) => [
        styles.button,
        !isWide && styles.narrow,
        isText && styles.quiet,
        kind === 'raised' && [{ boxShadow: theme.shadow }, theme.dark && { borderWidth: 1, borderColor: theme.hair }],
        { backgroundColor: fill ? theme[fill] : 'transparent' },
        !disabled && !busy && [pressStyle(state, isText ? theme.sel : undefined), !isText && (state as PressState).hovered && styles.hovered],
        disabled && styles.dimmed,
        style,
      ]}
    >
      {busy ? <ActivityIndicator size="small" color={theme[tone]} /> : icon ? <Icon name={icon} size={18} tone={tone} /> : start}
      <Text size={isWide && !isPaired ? 'body' : 'label'} weight="bold" tone={tone} style={styles.label}>
        {label}
      </Text>
      {(leads || opens) && <Icon name={opens ? 'down' : 'next'} size={16} tone="dim" />}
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
  tone?: 'ink' | 'dim' | 'ai' | 'neg';
  /** Filled with the brand, with a soft grey, or raised over the page. */
  fill?: 'accentFill' | 'sel' | 'card';
  /** A number over its corner; it belongs in the label too. */
  badge?: number;
  disabled?: boolean;
  expanded?: boolean;
  ref?: Ref<View>;
}

export function IconButton({ icon, label, onPress, tone = 'ink', fill, badge = 0, disabled = false, expanded, ref }: IconButtonProps) {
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
      style={(state) => [
        styles.icon,
        fill && { backgroundColor: theme[fill] },
        fill === 'card' && { boxShadow: theme.shadow },
        !disabled && pressStyle(state, fill ? undefined : theme.sel),
        disabled && styles.dimmed,
      ]}
    >
      <Icon name={icon} size={22} tone={fill === 'accentFill' ? 'onAccent' : tone} />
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
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: space.sm,
    borderRadius: radius.control,
  },
  narrow: { alignSelf: 'flex-start', minHeight: TOUCH, paddingHorizontal: space.lg },
  // Its words line up with the text above them.
  quiet: { paddingHorizontal: space.sm, marginHorizontal: -space.sm },
  label: { flexShrink: 1, textAlign: 'center' },
  hovered: { opacity: 0.92 },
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
