import { memo, useRef, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Icon } from '@/components/icons';
import { Button, Chip, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { radius, space, TOUCH } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { cleared, isChanged, isInUse, MAIN_FILTERS, OTHER_FILTERS, type FilterName, type TransactionFilters } from '@/lib/transaction-filters';
import { FILTER_NAMES, useFilterText } from './filter-text';
import type { Question } from './FilterSheet';

export type Anchor = RefObject<View | null>;

interface FilterChipsProps {
  filters: TransactionFilters;
  onChange: (change: Partial<TransactionFilters>) => void;
  /** The question that is open now, or was last. */
  asked: Question | null;
  isOpen: boolean;
  onOpen: (question: Question, anchor: Anchor) => void;
  onClear: () => void;
}

/** The four filters that always keep their place, each with its choice in words, then the others in use. */
export const FilterChips = memo(function FilterChips(props: FilterChipsProps) {
  return useBreakpoint().isDesktop ? <Chips {...props} /> : <ScrollingChips {...props} />;
});

type Placed = (name: FilterName, event: LayoutChangeEvent) => void;

function Chips({ filters, onChange, asked, isOpen, onOpen, onClear, onPlaced }: FilterChipsProps & { onPlaced?: Placed }) {
  const { t } = useTranslation();
  const describe = useFilterText(filters);
  return (
    <>
      {MAIN_FILTERS.map((name) => (
        <FilterChip
          key={name}
          name={t(FILTER_NAMES[name])}
          choice={describe(name)}
          isOn={isInUse(filters, name)}
          isOpen={isOpen && asked === name}
          onPress={(anchor) => onOpen(name, anchor)}
          onLayout={(event) => onPlaced?.(name, event)}
        />
      ))}
      {OTHER_FILTERS.filter((name) => isInUse(filters, name)).map((name) => {
        const label = describe(name)!;
        return (
          <View key={name} onLayout={(event) => onPlaced?.(name, event)}>
            <Chip removable label={label} description={t('filters.remove', { filter: label })} onPress={() => onChange(cleared(name))} />
          </View>
        );
      })}
      {isChanged(filters) && <Button kind="quiet" label={t('filters.clear')} onPress={onClear} style={styles.clear} />}
    </>
  );
}

/** One line that scrolls sideways; the filter that was just used is brought into view. */
function ScrollingChips(props: FilterChipsProps) {
  const row = useRef<ScrollView>(null);
  const seen = useRef({ from: 0, width: 0 });

  const showUsed: Placed = (name, { nativeEvent: { layout } }) => {
    if (!isInUse(props.filters, name) || (props.asked !== name && props.asked !== 'all')) return;
    const { from, width } = seen.current;
    if (layout.x < from || layout.x + layout.width > from + width) row.current?.scrollTo({ x: Math.max(0, layout.x - space.lg), animated: true });
  };
  return (
    <ScrollView
      ref={row}
      horizontal
      showsHorizontalScrollIndicator={false}
      scrollEventThrottle={50}
      onScroll={(event) => {
        seen.current.from = event.nativeEvent.contentOffset.x;
      }}
      onLayout={(event) => {
        seen.current.width = event.nativeEvent.layout.width;
      }}
      style={styles.row}
      contentContainerStyle={styles.rowContent}
    >
      <Chips {...props} onPlaced={showUsed} />
    </ScrollView>
  );
}

interface FilterChipProps {
  name: string;
  choice: string | null;
  isOn: boolean;
  isOpen: boolean;
  onPress: (anchor: Anchor) => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

/** Its words and its colour change with the choice, and never its place. */
function FilterChip({ name, choice, isOn, isOpen, onPress, onLayout }: FilterChipProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const ref = useRef<View>(null);
  return (
    <Pressable
      ref={ref}
      role="button"
      aria-label={choice ? t('filters.choice', { filter: name, choice }) : undefined}
      aria-expanded={isOpen}
      onPress={() => onPress(ref)}
      onLayout={onLayout}
      style={styles.area}
    >
      {(state) => (
        <View
          style={[
            styles.chip,
            isOn ? { backgroundColor: theme.ink, borderColor: theme.ink } : { backgroundColor: theme.card, borderColor: theme.hair },
            pressStyle(state, isOn ? undefined : theme.field),
          ]}
        >
          <Text size="label" weight="semibold" style={isOn && { color: theme.bg }}>
            {choice ?? name}
          </Text>
          <Icon name="down" size={16} color={isOn ? theme.bg : theme.dim} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexGrow: 0, marginHorizontal: -space.lg },
  rowContent: { alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg },
  clear: { alignSelf: 'center', marginHorizontal: 0 },
  // The tap area is taller than what is drawn.
  area: { minHeight: TOUCH, maxWidth: '100%', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 36,
    paddingLeft: 14,
    paddingRight: 10,
    paddingVertical: space.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
});
