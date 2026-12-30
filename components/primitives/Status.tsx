import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { CARD_PADDING, motion, radius, space, textSize, type TextSize, type Tone } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { errorMessage } from '@/lib/api-error';
import { gradient } from '@/lib/gradient';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';
import { Button } from './Button';
import { Text } from './Text';

const KINDS = {
  neutral: { background: 'field', tone: 'dim', icon: 'info' },
  good: { background: 'posBg', tone: 'pos', icon: 'success' },
  warning: { background: 'warnBg', tone: 'warn', icon: 'warning' },
  // The icon alone is red: bad news does not fill its place.
  bad: { background: 'field', tone: 'neg', icon: 'warning' },
} as const satisfies Record<string, { background: string; tone: Tone; icon: IconName }>;

export type StatusKind = keyof typeof KINDS;

/** A word or two about a thing: needs review, owner, 50% used. */
export function Badge({ label, kind = 'neutral', icon }: { label: string; kind?: StatusKind; icon?: IconName }) {
  const theme = useTheme();
  const { background, tone } = KINDS[kind];
  return (
    <View style={[styles.badge, { backgroundColor: theme[background] }]}>
      {icon && <Icon name={icon} size={12} tone={tone} />}
      <Text size="caption" weight="bold" tone={tone}>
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
        {title && <Text weight="bold">{title}</Text>}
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
  /** A category's own colour, or the first of a chart when it is as it should be. */
  color?: string;
  height?: number;
}

export function ProgressBar({ percent, label, kind = 'good', color, height = 8 }: ProgressBarProps) {
  const theme = useTheme();
  const fill = color ?? { good: theme.chart1, warning: theme.warnFill, bad: theme.negFill }[kind];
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
      <Grow percent={percent}>
        <View style={{ height, borderRadius: radius.full, backgroundColor: fill }} />
      </Grow>
    </View>
  );
}

/** A bar that grows to its length, or has it at once for who prefers no motion. */
export function Grow({ percent, children }: { percent: number; children: ReactNode }) {
  const isStill = useReducedMotion();
  const end = Math.min(100, Math.max(0, percent));
  const length = useSharedValue(isStill ? end : 0);
  useEffect(() => {
    length.value = isStill ? end : withTiming(end, { duration: motion.grow });
  }, [end, isStill, length]);
  const style = useAnimatedStyle(() => ({ width: `${length.value}%` as const }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const SWEEP_MS = 1600;

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  round?: number;
  /** As high as a line of text of this size, whatever text size the reader chose. */
  text?: TextSize;
}

/** The place of something still loading. */
export function Skeleton({ width = '100%', text, height = text === 'hero' ? 30 : text === 'figure' ? 22 : text === 'label' ? 12 : 16, round = Math.min(height / 2, radius.tile) }: SkeletonProps) {
  const theme = useTheme();
  // Animated views are numbered as they are drawn, so an exported page cannot have them.
  const isHydrated = useIsHydrated();
  const shape = <View style={[styles.place, { width, height, borderRadius: round, backgroundColor: theme.track }]}>{isHydrated && <Glow />}</View>;
  return text ? <View style={{ height: textSize[text].lineHeight, justifyContent: 'center' }}>{shape}</View> : shape;
}

/** A gentle light that crosses every placeholder at the same time. */
function Glow() {
  const theme = useTheme();
  const isStill = useReducedMotion();
  // All start from the same clock, whenever they were drawn.
  const [delay] = useState(() => -(Date.now() % SWEEP_MS));
  if (isStill) return null;
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        gradient(`90deg, transparent, ${theme.glow}, transparent`),
        {
          animationName: { from: { transform: [{ translateX: '-100%' }] }, to: { transform: [{ translateX: '100%' }] } },
          animationDuration: SWEEP_MS,
          animationDelay: delay,
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear',
        },
      ]}
    />
  );
}

/** Rows of a list: a tile, two lines and an amount. */
export function SkeletonRows({ count = 3, flush }: { count?: number; /** Inside a card without space of its own. */ flush?: boolean }) {
  return (
    <View style={flush && styles.flush}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.row}>
          <Skeleton width={44} height={44} />
          <View style={styles.lines}>
            <Skeleton width="60%" />
            <Skeleton width="35%" height={12} />
          </View>
          <Skeleton width={72} />
        </View>
      ))}
    </View>
  );
}

/** A quick answer shows no placeholder, only the place. */
const QUIET_MS = 200;
const LONG_MS = 10_000;
/** How many placeholders are in view, and when the last one left: one that follows another goes on where it was. */
let inView = 0;
let lastLeft = 0;

/** For the place of what only loads when it is near: it can stay for as long as the page. */
export const Reserved = createContext(false);

/** Says once that a screen or block is loading; its skeletons say nothing. */
export function Loading({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const isReserved = useContext(Reserved);
  const [isShown, setShown] = useState(() => inView > 0 || Date.now() - lastLeft < QUIET_MS);
  const [isLong, setLong] = useState(false);
  useEffect(() => {
    const quiet = setTimeout(() => setShown(true), QUIET_MS);
    const long = setTimeout(() => setLong(true), LONG_MS);
    return () => {
      clearTimeout(quiet);
      clearTimeout(long);
    };
  }, []);
  useEffect(() => {
    if (!isShown || isReserved) return;
    inView += 1;
    return () => {
      inView -= 1;
      lastLeft = Date.now();
    };
  }, [isShown, isReserved]);
  return (
    <View role="status" aria-label={isLong ? undefined : t('common.loading')} aria-busy style={styles.loading}>
      <View style={[styles.loading, !isShown && styles.unseen]}>{children}</View>
      {isLong && (
        <Text size="label" tone="dim">
          {t('common.slow')}
        </Text>
      )}
    </View>
  );
}

/** Figures of before, dimmed until the new ones arrive. */
export function Old({ isOld, fills, children }: { isOld: boolean; /** What it holds scrolls by itself. */ fills?: boolean; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <View aria-busy={isOld} style={[fills ? styles.filled : styles.former, isOld && styles.old]}>
      {children}
      <View role="status" style={styles.said}>
        {isOld && <Text>{t('common.loading')}</Text>}
      </View>
    </View>
  );
}

interface EmptyStateProps {
  title: string;
  children?: string;
  /** What to do next. */
  actions?: ReactNode;
}

/** Nothing here yet: what will be, and what to do about it. */
export function EmptyState({ title, children, actions }: EmptyStateProps) {
  return (
    <View style={styles.state}>
      <Text size="title" weight="bold" heading={2}>
        {title}
      </Text>
      {children && <Text tone="dim">{children}</Text>}
      {actions && <View style={styles.actions}>{actions}</View>}
    </View>
  );
}

/** Something could not be loaded: what, why, and a way to try again. */
export function ErrorState({ title, error, onRetry }: { title: string; error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <View role="alert" style={styles.state}>
      <Text size="title" weight="bold" heading={2}>
        {title}
      </Text>
      <Text tone="dim">{errorMessage(error, t)}</Text>
      <View style={styles.actions}>
        <Button kind="secondary" label={t('common.retry')} icon="refresh" onPress={onRetry} />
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
  loading: { gap: 14 },
  unseen: { opacity: 0 },
  place: { overflow: 'hidden' },
  flush: { paddingHorizontal: CARD_PADDING },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 62 },
  lines: { flex: 1, gap: space.sm },
  former: { gap: 14 },
  filled: { flexShrink: 1, flexGrow: 1, minHeight: 0 },
  old: { opacity: 0.5 },
  // Only for screen readers.
  said: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  state: { gap: space.sm, maxWidth: 520, paddingVertical: space.sm },
});
