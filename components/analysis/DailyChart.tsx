import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { Button, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useMoney } from '@/hooks/use-money';
import { useOpenActivity } from '@/hooks/use-open-activity';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/lib/i18n';
import { spendingBars, type SpendingBar } from '@/lib/daily-chart';
import { formatDay, formatRange } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { DailyTotals } from '@/types';

const HEIGHT = 140;
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };

interface DailyChartProps {
  daily: DailyTotals[];
  currency: string | null;
  /** What a usual day of this period takes, when the server says so. */
  average?: number;
}

/**
 * Spending through a period. The whole chart is one control: a finger, the mouse
 * or the arrow keys choose a bar, and its exact amount is written under it.
 */
export function DailyChart({ daily, currency, average }: DailyChartProps) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const money = useMoney();
  const openActivity = useOpenActivity();
  const today = useToday();
  const bars = useMemo(() => spendingBars(daily), [daily]);
  const highest = bars.reduce((best, bar, index) => (bar.expenses > bars[best].expenses ? index : best), 0);
  const [picked, setPicked] = useState<number | null>(null);
  const width = useRef(0);

  if (bars.length === 0 || bars[highest].expenses === 0) return <Text tone="dim">{t('analysis.noSpending')}</Text>;

  const max = bars[highest].expenses;
  const at = picked !== null && picked < bars.length ? picked : highest;
  const bar = bars[at];
  // A line for the days means nothing over bars of a week or a month.
  const isByDay = bars.every(({ startDate, endDate }) => startDate === endDate);
  const line = average && isByDay && average <= max ? (average / max) * HEIGHT : null;
  const dates = ({ startDate, endDate }: SpendingBar) =>
    startDate === endDate ? formatDay(startDate, language) : formatRange({ startDate, endDate }, language);
  const first = bars[0];
  const last = bars[bars.length - 1];

  const pickAt = (x: number) => {
    if (width.current > 0) setPicked(Math.min(bars.length - 1, Math.max(0, Math.floor((x / width.current) * bars.length))));
  };
  const step = (by: number) => setPicked(Math.min(bars.length - 1, Math.max(0, at + by)));
  const touch = (event: GestureResponderEvent) => pickAt(event.nativeEvent.locationX);

  return (
    <View style={styles.chart}>
      <View
        accessible
        role="slider"
        tabIndex={0}
        aria-label={t('analysis.chartLabel', { period: formatRange({ startDate: first.startDate, endDate: last.endDate }, language) })}
        aria-valuemin={1}
        aria-valuemax={bars.length}
        aria-valuenow={at + 1}
        aria-valuetext={`${dates(bar)}: ${money(bar.expenses)}`}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => step(nativeEvent.actionName === 'increment' ? 1 : -1)}
        onLayout={(event) => {
          width.current = event.nativeEvent.layout.width;
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={touch}
        onResponderMove={touch}
        {...{
          onMouseMove: (event: { nativeEvent: { offsetX: number } }) => pickAt(event.nativeEvent.offsetX),
          onKeyDown: (event: { nativeEvent: { key: string }; preventDefault: () => void }) => {
            const by = STEPS[event.nativeEvent.key];
            if (!by) return;
            event.preventDefault();
            step(by);
          },
        }}
        style={[styles.plot, { borderBottomColor: theme.edge }]}
      >
        {line !== null && <View pointerEvents="none" style={[styles.average, { bottom: line, borderTopColor: theme.dim }]} />}
        {bars.map(({ startDate, endDate, expenses }, index) => (
          <View key={startDate} pointerEvents="none" style={styles.slot}>
            <View
              style={[
                styles.bar,
                { height: expenses > 0 ? Math.max(3, (expenses / max) * HEIGHT) : 0, backgroundColor: theme.accentSoft },
                index !== at && endDate !== today && styles.soft,
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.ends}>
        <Text size="caption" tone="dim">
          {formatDay(first.startDate, language)}
        </Text>
        <Text size="caption" tone="dim">
          {formatDay(last.endDate, language)}
        </Text>
      </View>
      {line !== null && (
        <View style={styles.key}>
          <View style={[styles.keyLine, { borderTopColor: theme.dim }]} />
          <Text size="caption" tone="dim">
            {t('analysis.averageLine')}
          </Text>
        </View>
      )}
      <View style={styles.readout}>
        <View style={styles.readoutText}>
          <Text size="label" tone="dim">
            {at === highest ? t('analysis.mostSpent', { date: dates(bar) }) : dates(bar)}
          </Text>
          <Text weight="semibold" figures>
            {money(bar.expenses)}
          </Text>
        </View>
        {bar.expenses > 0 && (
          <Button
            kind="quiet"
            label={t('analysis.seeTransactions')}
            onPress={() => openActivity({ period: 'custom', from: bar.startDate, to: bar.endDate, type: 'expense', currency })}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { gap: space.sm, paddingTop: space.sm },
  // Moving sideways chooses a bar; up and down still scrolls the page.
  plot: { height: HEIGHT + 1, flexDirection: 'row', borderBottomWidth: 1, ...({ touchAction: 'pan-y', cursor: 'pointer' } as object) },
  slot: { flex: 1, height: HEIGHT, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 1 },
  bar: { width: '100%', maxWidth: 24, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  soft: { opacity: 0.35 },
  average: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
  key: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  keyLine: { width: 16, borderTopWidth: 1, borderStyle: 'dashed' },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  readout: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, minHeight: 48 },
  readoutText: { flexGrow: 1 },
});
