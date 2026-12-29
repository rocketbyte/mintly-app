import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import { CARD_PADDING, space } from '@/constants/theme';
import { Icon } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { Text } from './Text';

interface ListRowProps {
  title: string;
  /** One line under the title, or anything else that explains it. */
  detail?: ReactNode;
  /** An icon or picture before the text. */
  start?: ReactNode;
  /** What stands at the end: an amount, a switch, a badge. */
  end?: ReactNode;
  /** Opens a page. */
  href?: Href;
  onPress?: () => void;
  selected?: boolean;
  tone?: 'ink' | 'neg';
  /** A line above, for every row but the first. */
  divided?: boolean;
}

/** Width of a category tile, which everything at the start of a row shares. */
const START = 40;

/** The line above a row. It starts where the text does. */
export function RowLine({ hasStart }: { hasStart: boolean }) {
  const theme = useTheme();
  return <View style={[styles.line, hasStart && styles.lineAfterStart, { backgroundColor: theme.hair }]} />;
}

/** One line of a list: what it is at the start, its value at the end. */
export function ListRow({ title, detail, start, end, href, onPress, selected, tone = 'ink', divided }: ListRowProps) {
  const theme = useTheme();
  const content = (
    <>
      {divided && <RowLine hasStart={!!start} />}
      {start && <View style={styles.start}>{start}</View>}
      <View style={styles.text}>
        <Text size="body" weight="medium" tone={tone} style={styles.wrap}>
          {title}
        </Text>
        {typeof detail === 'string' ? (
          <Text size="label" tone="dim" style={styles.wrap}>
            {detail}
          </Text>
        ) : (
          detail
        )}
      </View>
      {(end || selected || href) && (
        <View style={styles.end}>
          {end}
          {selected && <Icon name="check" tone="accent" />}
          {href && <Icon name="next" size={18} tone="dim" />}
        </View>
      )}
    </>
  );
  if (href) {
    // The style belongs to the link: an array on the child breaks when `asChild` merges it.
    return (
      <Link href={href} push asChild style={styles.row}>
        <Pressable>{content}</Pressable>
      </Link>
    );
  }
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      role="button"
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.field }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: space.md,
    rowGap: space.xs,
    minHeight: 56,
    paddingHorizontal: CARD_PADDING,
    paddingVertical: space.md,
  },
  start: { width: START, alignItems: 'center' },
  end: { flexDirection: 'row', flexShrink: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space.sm, maxWidth: '100%' },
  line: { position: 'absolute', top: 0, left: CARD_PADDING, right: CARD_PADDING, height: StyleSheet.hairlineWidth },
  lineAfterStart: { left: CARD_PADDING + START + space.md },
  // Wide enough for a word or two; what is at the end moves below when it does not fit.
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 100, minWidth: 0 },
  wrap: { overflowWrap: 'anywhere' } as object,
});
