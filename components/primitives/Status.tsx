import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { radius, space, type Tone } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { errorMessage } from '@/lib/api-error';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { Button } from './Button';
import { Text } from './Text';

const KINDS = {
  neutral: { background: 'field', tone: 'dim', icon: 'info' },
  info: { background: 'infoBg', tone: 'info', icon: 'info' },
  good: { background: 'accentTint', tone: 'accent', icon: 'success' },
  warning: { background: 'warnBg', tone: 'warn', icon: 'warning' },
  bad: { background: 'negBg', tone: 'neg', icon: 'warning' },
} as const satisfies Record<string, { background: string; tone: Tone; icon: IconName }>;

export type StatusKind = keyof typeof KINDS;

/** A word or two about a thing: needs review, owner, 50% used. */
export function Badge({ label, kind = 'neutral', icon }: { label: string; kind?: StatusKind; icon?: IconName }) {
  const theme = useTheme();
  const { background, tone } = KINDS[kind];
  return (
    <View style={[styles.badge, { backgroundColor: theme[background] }]}>
      {icon && <Icon name={icon} size={12} tone={tone} />}
      <Text size="caption" weight="semibold" tone={tone}>
        {label}
      </Text>
    </View>
  );
}

interface NoticeProps {
  kind: StatusKind;
  title?: string;
  children?: ReactNode;
  /** Buttons under the text. */
  actions?: ReactNode;
  /** Read aloud as soon as it appears. */
  live?: boolean;
}

/** A message inside a screen, beside what it is about. */
export function Notice({ kind, title, children, actions, live }: NoticeProps) {
  const theme = useTheme();
  const { background, tone, icon } = KINDS[kind];
  return (
    <View role={live ? (kind === 'bad' ? 'alert' : 'status') : undefined} style={[styles.notice, { backgroundColor: theme[background] }]}>
      <Icon name={icon} tone={tone} />
      <View style={styles.noticeText}>
        {title && <Text weight="semibold">{title}</Text>}
        {typeof children === 'string' ? <Text size="label">{children}</Text> : children}
        {actions && <View style={styles.actions}>{actions}</View>}
      </View>
    </View>
  );
}

interface ProgressBarProps {
  /** Can pass 100; the bar is then full. */
  percent: number;
  /** What it measures, for screen readers. */
  label: string;
  kind?: 'good' | 'warning' | 'bad';
  /** A category's own colour. */
  color?: string;
  height?: number;
}

export function ProgressBar({ percent, label, kind = 'good', color, height = 8 }: ProgressBarProps) {
  const theme = useTheme();
  const fill = color ?? { good: theme.posFill, warning: theme.warnFill, bad: theme.negFill }[kind];
  return (
    <View
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(100, Math.max(0, percent)))}
      {...{ 'aria-valuetext': `${Math.round(percent)}%` }}
      style={[styles.track, { height, backgroundColor: theme.track }]}
    >
      <View style={{ width: `${Math.min(100, Math.max(0, percent))}%`, height, borderRadius: radius.full, backgroundColor: fill }} />
    </View>
  );
}

const PULSE_MS = 800;

/** The place of something still loading. */
export function Skeleton({ width = '100%', height = 16 }: { width?: DimensionValue; height?: number }) {
  const theme = useTheme();
  const place = { width, height, borderRadius: radius.control, backgroundColor: theme.track };
  // Animated views are numbered as they are drawn, so an exported page cannot have them.
  return useIsHydrated() ? <Pulse style={place} /> : <View style={place} />;
}

function Pulse({ style }: { style: ViewStyle }) {
  const isStill = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (!isStill) opacity.value = withRepeat(withTiming(0.5, { duration: PULSE_MS }), -1, true);
    return () => cancelAnimation(opacity);
  }, [isStill, opacity]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[style, pulse]} />;
}

/** Says once that a screen or block is loading; its skeletons say nothing. */
export function Loading({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <View role="status" aria-label={t('common.loading')} style={styles.loading}>
      {children}
    </View>
  );
}

interface EmptyStateProps {
  icon: IconName;
  title: string;
  children?: string;
  /** What to do next. */
  actions?: ReactNode;
}

export function EmptyState({ icon, title, children, actions }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: theme.accentTint }]}>
        <Icon name={icon} size={28} tone="accent" />
      </View>
      <Text size="title" weight="semibold" heading={2} style={styles.centered}>
        {title}
      </Text>
      {children && (
        <Text tone="dim" style={styles.centered}>
          {children}
        </Text>
      )}
      {actions && <View style={styles.stateActions}>{actions}</View>}
    </View>
  );
}

/** Something could not be loaded: what, why, and a way to try again. */
export function ErrorState({ title, error, onRetry }: { title: string; error: unknown; onRetry: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View role="alert" style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: theme.negBg }]}>
        <Icon name="offline" size={28} tone="neg" />
      </View>
      <Text size="title" weight="semibold" heading={2} style={styles.centered}>
        {title}
      </Text>
      <Text tone="dim" style={styles.centered}>
        {errorMessage(error, t)}
      </Text>
      <View style={styles.stateActions}>
        <Button label={t('common.retry')} icon="refresh" onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  notice: { flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radius.control },
  noticeText: { flex: 1, minWidth: 0, gap: space.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs },
  track: { width: '100%', borderRadius: radius.full, overflow: 'hidden' },
  loading: { gap: space.lg },
  state: { alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.xxl },
  stateIcon: { width: 64, height: 64, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  centered: { textAlign: 'center', maxWidth: 420 },
  stateActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, marginTop: space.sm },
});
