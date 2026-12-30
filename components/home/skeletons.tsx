import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Card, Skeleton } from '@/components/primitives';
import { radius, space, TOUCH } from '@/constants/theme';
import { useIsHydrated } from '@/hooks/use-is-hydrated';
import { useTheme } from '@/lib/theme';

export const DONUT_RING = 18;
/** The narrowest screen with room for the legend beside the ring. */
export const BESIDE = 390;
/** From here on both have their usual size. */
const ROOMY = 410;
export const isTight = (width: number) => width >= BESIDE && width < ROOMY;
export const donutSize = (width: number) => (isTight(width) ? 126 : 148);

/** The place of the ring and its legend. */
export function DonutSkeleton() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isHydrated = useIsHydrated();
  const size = donutSize(width);
  const isBeside = width >= BESIDE || (!isHydrated && Platform.OS === 'web');
  return (
    <View style={[styles.chart, isBeside && styles.beside]}>
      <View style={[styles.ring, { width: size, height: size, borderColor: theme.track }]} />
      <View style={[styles.legend, isBeside && styles.legendBeside]}>
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <View key={row} style={styles.row}>
            <Skeleton width={30} height={30} round={10} />
            <View style={styles.name}>
              <Skeleton width="80%" text="label" />
            </View>
            <Skeleton width={30} text="label" />
          </View>
        ))}
      </View>
    </View>
  );
}

/** What the spending went on. Its code comes later than this. */
export function WhereSkeleton() {
  return (
    <Card>
      <Skeleton width="45%" text="title" />
      <DonutSkeleton />
    </Card>
  );
}

const styles = StyleSheet.create({
  chart: { alignItems: 'center', gap: space.lg },
  beside: { flexDirection: 'row', gap: space.md },
  ring: { borderRadius: radius.full, borderWidth: DONUT_RING },
  legend: { alignSelf: 'stretch' },
  legendBeside: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: TOUCH },
  name: { flex: 1, minWidth: 0 },
});
