import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import { CARD_PADDING, space } from '@/constants/theme';
import { Icon } from '@/components/icons';
import { useTheme } from '@/lib/theme';
import { pressStyle } from './press';
import { Text } from './Text';

interface ListRowProps {
  title: string;
  /** One line under the title, or anything else that explains it. */
  detail?: ReactNode;
  /** An icon or picture before the text. */
  start?: ReactNode;
  /** A dot of a legend, right before the text. */
  mark?: ReactNode;
  /** What stands at the end: an amount, a switch, a badge. */
  end?: ReactNode;
  /** What it is set to now, before the arrow of a row that opens something. */
  value?: string;
  /** The value is one that the user chose. */
  isChosen?: boolean;
  /** Opens a page. */
  href?: Href;
  onPress?: () => void;
  selected?: boolean;
  tone?: 'ink' | 'neg';
  /** A line above, for every row but the first. */
  divided?: boolean;
}

/** A card cuts what is out of it, so the ring of a row is drawn inside. */
export const INSIDE = { dataSet: { inside: '' } } as object;

/** Width of a category tile, which everything at the start of a row shares. */
const START = 44;

/** The line above a row. It starts where the text does. */
export function RowLine({ hasStart, inset = CARD_PADDING }: { hasStart: boolean; /** The padding of its row. */ inset?: number }) {
  const theme = useTheme();
  return <View style={[styles.line, { left: inset + (hasStart ? START + space.md : 0), right: inset, backgroundColor: theme.hair }]} />;
}

/** One line of a list: what it is at the start, its value at the end. */
export function ListRow({ title, detail, start, mark, end, value, isChosen, href, onPress, selected, tone = 'ink', divided }: ListRowProps) {
  const theme = useTheme();
  const content = (
    <>
      {divided && <RowLine hasStart={!!start} />}
      {start && <View style={styles.start}>{start}</View>}
      {mark}
      <View style={[styles.text, !!value && styles.shortText, !!mark && styles.longText]}>
        <Text size="body" weight="semibold" tone={tone} style={styles.wrap}>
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
      {(end || value || selected || href) && (
        <View style={styles.end}>
          {end}
          {value && (
            <Text size="label" weight={isChosen ? 'semibold' : 'medium'} tone={isChosen ? 'ink' : 'dim'} style={[styles.wrap, styles.value]}>
              {value}
            </Text>
          )}
          {selected && <Icon name="check" tone="accentFill" />}
          {(href || (value && onPress)) && <Icon name="next" size={18} tone="dim" />}
        </View>
      )}
    </>
  );
  if (href) {
    // The style belongs to the link: an array on the child breaks when `asChild` merges it.
    return (
      <Link href={href} push asChild style={styles.row}>
        <Pressable {...INSIDE}>{content}</Pressable>
      </Link>
    );
  }
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      role="button"
      aria-pressed={selected}
      {...INSIDE}
      onPress={onPress}
      style={(state) => [styles.row, pressStyle(state, theme.field)]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: space.md,
    rowGap: space.xs,
    minHeight: 62,
    paddingHorizontal: CARD_PADDING,
    paddingVertical: space.md,
  },
  start: { width: START, alignItems: 'center' },
  end: { flexDirection: 'row', flexShrink: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space.sm, maxWidth: '100%' },
  line: { position: 'absolute', top: 0, height: 1 },
  // Wide enough for a word or two; what is at the end moves below when it does not fit.
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 100, minWidth: 0 },
  // A value is a word or two, so both stay on one line on the smallest phones.
  shortText: { flexBasis: 72 },
  // Its name is a few words, which read better over an amount than in a narrow column.
  longText: { flexBasis: 130 },
  value: { flexShrink: 1, textAlign: 'right' },
  wrap: { overflowWrap: 'anywhere' } as object,
});
