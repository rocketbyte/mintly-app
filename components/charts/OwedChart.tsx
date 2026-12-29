import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

const PLOT = 140;
/** Room over the highest point for the name of its line. */
const TOP = 26;
const SIDE = 7;
const LABEL_HEIGHT = 16;
/** Between a line and its name. */
const LABEL_GAP = 8;
/** What the longest name takes of the width. */
const LABEL_WIDTH = 120;

interface OwedChartProps {
  /** What is owed at each step, both lines with as many. */
  none: number[];
  minimum: number[];
  noneName: string;
  minimumName: string;
  /** Under the start and the end. */
  from: string;
  to: string;
}

/** Two ways of paying as lines from zero up. The table beside it says the same in words. */
export function OwedChart({ none, minimum, noneName, minimumName, from, to }: OwedChartProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const highest = Math.max(...none, ...minimum) || 1;
  const base = TOP + PLOT;
  const x = (index: number) => SIDE + (index / Math.max(1, none.length - 1)) * (width - 2 * SIDE);
  const y = (amount: number) => base - (amount / highest) * PLOT;
  const path = (amounts: number[]) => amounts.map((amount, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(amount).toFixed(1)}`).join('');

  const above = (amounts: number[]) =>
    Math.min(...amounts.filter((_, index) => x(index) >= width - LABEL_WIDTH).map(y)) - LABEL_GAP - LABEL_HEIGHT;
  const endOfMinimum = y(minimum[minimum.length - 1]);
  // Under its line, which goes down, unless that would reach the axis.
  const isRoomUnder = endOfMinimum + LABEL_GAP + LABEL_HEIGHT < base;

  const lines = [
    { name: noneName, amounts: none, color: theme.chart3, top: above(none) },
    { name: minimumName, amounts: minimum, color: theme.chart1, top: isRoomUnder ? endOfMinimum + LABEL_GAP : above(minimum) },
  ];

  return (
    <View aria-hidden onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={[styles.plot, { borderBottomColor: theme.hair }]}>
        {width > 0 && (
          <>
            <Svg width={width} height={base + SIDE} style={styles.drawing}>
              {lines.map(({ name, amounts, color }) => (
                <Path key={name} d={path(amounts)} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
              ))}
              {lines.map(({ name, amounts, color }) => (
                <Circle key={name} cx={x(amounts.length - 1)} cy={y(amounts[amounts.length - 1])} r={5.5} fill={color} stroke={theme.card} strokeWidth={2} />
              ))}
            </Svg>
            {/* A picture of one size, so its words keep theirs. */}
            {lines.map(({ name, top }) => (
              <Text key={name} allowFontScaling={false} weight="semibold" style={[styles.words, styles.name, { top }]}>
                {name}
              </Text>
            ))}
          </>
        )}
      </View>
      <View style={styles.ends}>
        <Text size="caption" tone="dim">
          {from}
        </Text>
        <Text size="caption" tone="dim">
          {to}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { height: TOP + PLOT + 1, borderBottomWidth: 1 },
  drawing: { position: 'absolute', left: 0, top: 0 },
  words: { fontSize: 12, lineHeight: LABEL_HEIGHT },
  name: { position: 'absolute', right: 0 },
  ends: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: space.sm },
});
