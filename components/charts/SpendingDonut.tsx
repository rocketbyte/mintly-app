import { useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Tile } from '@/components/CategoryBadge';
import { Button, Text } from '@/components/primitives';
import { categoryColor, resolveCategory } from '@/constants/categories';
import { radius, space, TOUCH } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { useCategoryLabel, useTranslation } from '@/lib/i18n';
import { percentText, spendingSlices, type Slice } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import type { InsightsSummary } from '@/types';
import { Donut, DONUT_HOLE } from './Donut';

interface SpendingDonutProps {
  summary: InsightsSummary;
  /** Opens the transactions of a slice. */
  onOpen: (categories: string[]) => void;
  /** More about a slice under its name. */
  detail?: (slice: Slice) => string | null;
}

/** The narrowest screen with room for the legend beside the ring. */
const BESIDE = 390;
/** From here on the legend beside the ring has the usual text size. */
const ROOMY = 410;
/** An amount longer than this is shortened in the middle of the ring; the legend has it whole. */
const MAX_CHARACTERS = 10;

/** The reader's text size against the usual one. */
const textScale = (fontScale: number) =>
  Platform.OS === 'web' && typeof document !== 'undefined'
    ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
    : fontScale;

/** Where the money of a period went: the ring, and a legend that does the same for every way of using the app. */
export function SpendingDonut({ summary, onOpen, detail }: SpendingDonutProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const { width, fontScale } = useWindowDimensions();
  const [picked, setPicked] = useState<string | null>(null);

  const total = summary.cashFlow.expenses;
  const slices = spendingSlices(summary.categories, total);
  if (slices.length === 0) return <Text tone="dim">{t('dashboard.nothingSpent')}</Text>;

  const nameOf = ({ key }: Slice) => (key === 'rest' ? t('dashboard.rest') : categoryLabel(key));
  const colorOf = ({ key }: Slice) => (key === 'rest' ? theme.rest : categoryColor(key, theme));
  // Another period can be without the chosen category.
  const selected = slices.find(({ key }) => key === picked) ?? null;
  const toggle = (key: string) => setPicked(selected?.key === key ? null : key);
  const isStacked = width < BESIDE || textScale(fontScale) > 1.3;

  const legendSize = !isStacked && width < ROOMY ? 'caption' : 'label';

  const amount = selected?.amount ?? total;
  const whole = money(amount, { whole: true });

  return (
    <View style={[styles.chart, !isStacked && styles.beside]}>
      <Donut parts={slices.map((slice) => ({ key: slice.key, amount: slice.amount, color: colorOf(slice) }))} selected={selected?.key ?? null} onSelect={toggle}>
        <Text allowFontScaling={false} numberOfLines={2} tone="dim" style={styles.caption}>
          {selected ? nameOf(selected) : t('dashboard.total')}
        </Text>
        <Text allowFontScaling={false} numberOfLines={1} weight="bold" figures style={styles.amount}>
          {whole.length > MAX_CHARACTERS ? money(amount, { short: true }) : whole}
        </Text>
        {selected && (
          <Text allowFontScaling={false} tone="dim" figures style={styles.caption}>
            {percentText(selected.percent)}
          </Text>
        )}
      </Donut>
      <View role="group" aria-label={t('dashboard.whereItWent')} style={[styles.legend, !isStacked && styles.legendBeside]}>
        {slices.map((slice) => {
          const isOn = selected?.key === slice.key;
          const more = detail?.(slice);
          return (
            <View key={slice.key}>
              <Pressable
                role="button"
                aria-pressed={isOn}
                // The amount is read also where only the percent is seen; a detail already has it.
                aria-label={more ? undefined : `${nameOf(slice)} ${percentText(slice.percent)}, ${money(slice.amount)}`}
                onPress={() => toggle(slice.key)}
                style={({ pressed }) => [styles.row, (isOn || pressed) && { backgroundColor: theme.field }]}
              >
                <Tile icon={slice.key === 'rest' ? 'other' : resolveCategory(slice.key).icon} color={colorOf(slice)} size={28} />
                <View style={styles.name}>
                  <Text size={legendSize} weight="medium">
                    {/* The space keeps it apart from the percent when both are read as one text. */}
                    {`${nameOf(slice)} `}
                  </Text>
                  {!!more && (
                    <Text size="label" tone="dim" figures>
                      {more}
                    </Text>
                  )}
                </View>
                <Text size={legendSize} weight="semibold" figures>
                  {percentText(slice.percent)}
                </Text>
              </Pressable>
              {isOn && <Button kind="quiet" label={t('analysis.seeTransactions')} onPress={() => onOpen(slice.categories)} style={styles.open} />}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { alignItems: 'center', gap: space.lg },
  beside: { flexDirection: 'row', gap: space.md },
  legend: { alignSelf: 'stretch' },
  legendBeside: { flex: 1, marginRight: -space.sm, minWidth: 0, justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: TOUCH,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.tile,
  },
  name: { flex: 1, minWidth: 0 },
  open: { marginLeft: 28 },
  // A picture of one size, so its words keep theirs.
  caption: { fontSize: 12, lineHeight: 15, maxWidth: DONUT_HOLE - space.lg, textAlign: 'center' },
  amount: { fontSize: 16, lineHeight: 22, maxWidth: DONUT_HOLE },
});
