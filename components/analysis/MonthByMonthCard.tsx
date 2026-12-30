import { Pressable, StyleSheet, View } from 'react-native';
import { Card, ErrorState, Loading, Skeleton, Text } from '@/components/primitives';
import { checkWithSpace } from '@/components/primitives/Choice';
import { pressStyle } from '@/components/primitives/press';
import { radius, space, TOUCH } from '@/constants/theme';
import { useMonthlyExpenses } from '@/hooks/use-insights';
import { useMoney } from '@/hooks/use-money';
import { isNotOffered } from '@/lib/api-error';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { formatShort } from '@/lib/money';
import { formatShortMonth } from '@/lib/period';
import { useTheme } from '@/lib/theme';
import type { MonthParts } from '@/types';

const HEIGHT = 140;
const GAP = 2;
/** Anything that is not zero can be seen. */
const LEAST = 2;

/** From the bottom up. */
const PARTS = [
  { key: 'withoutCards', color: 'chart1', name: 'month.withoutCards' },
  { key: 'onCards', color: 'chart2', name: 'month.onCards' },
  { key: 'charged', color: 'chart3', name: 'month.interest' },
] as const satisfies { key: keyof MonthParts; color: string; name: TranslationKey }[];

const totalOf = ({ withoutCards, onCards, charged }: MonthParts) => withoutCards + onCards + (charged ?? 0);

interface MonthByMonthCardProps {
  /** The last of the six months, `YYYY-MM`. */
  lastMonth: string;
  chosen: string;
  onChoose: (month: string) => void;
}

/** Six months side by side, each made of its parts. Choosing one shows it in the other blocks. */
export function MonthByMonthCard({ lastMonth, chosen, onChoose }: MonthByMonthCardProps) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const money = useMoney();
  const query = useMonthlyExpenses(lastMonth);

  if (!query.data) {
    if (isNotOffered(query.error)) return null;
    return (
      <Card title={t('month.monthByMonth')}>
        {query.isError ? (
          <ErrorState title={t('month.monthsError')} error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <Loading>
            <View style={styles.waiting}>
              {[0.55, 0.7, 0.5, 0.85, 0.65, 0.9].map((part, index) => (
                <Skeleton key={index} width={32} height={HEIGHT * part} round={6} />
              ))}
            </View>
            <Skeleton width="70%" text="label" />
          </Loading>
        )}
      </Card>
    );
  }

  const { trend } = query.data;
  const highest = Math.max(...trend.map(totalOf));
  if (highest <= 0) return null;

  const describe = (parts: MonthParts) =>
    [
      `${formatShortMonth(`${parts.month}-01`, language)} ${formatShort(totalOf(parts), language)}`,
      `${t('month.withoutCards')} ${money(parts.withoutCards)}`,
      `${t('month.onCards')} ${money(parts.onCards)}`,
      parts.charged === null ? t('month.interestNotKnown') : `${t('month.interest')} ${money(parts.charged)}`,
    ].join('. ');

  return (
    <Card title={t('month.monthByMonth')}>
      <View role="radiogroup" aria-label={t('month.chooseMonth')} style={styles.months}>
        {trend.map((parts) => {
          const isOn = parts.month === chosen;
          const choose = () => onChoose(parts.month);
          return (
            <Pressable
              key={parts.month}
              role="radio"
              aria-checked={isOn}
              aria-label={describe(parts)}
              onPress={choose}
              {...checkWithSpace(choose)}
              style={(state) => [styles.month, pressStyle(state, theme.field)]}
            >
              <View style={[styles.bar, !isOn && styles.soft]}>
                {PARTS.map(({ key, color }) => {
                  const amount = parts[key] ?? 0;
                  return (
                    amount > 0 && (
                      <View key={key} style={[styles.part, { height: Math.max(LEAST, (amount / highest) * HEIGHT), backgroundColor: theme[color] }]} />
                    )
                  );
                })}
              </View>
              {/* A picture of one size, so its words keep theirs; the chosen month has its amounts above. */}
              <Text allowFontScaling={false} weight={isOn ? 'bold' : 'medium'} tone={isOn ? 'ink' : 'dim'} style={styles.words}>
                {formatShortMonth(`${parts.month}-01`, language)}
              </Text>
              <Text allowFontScaling={false} weight={isOn ? 'bold' : 'medium'} tone={isOn ? 'ink' : 'dim'} figures style={styles.words}>
                {formatShort(totalOf(parts), language)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.legend}>
        {PARTS.filter(({ key }) => trend.some((parts) => (parts[key] ?? 0) > 0)).map(({ key, color, name }) => (
          <View key={key} style={styles.name}>
            <View style={[styles.dot, { backgroundColor: theme[color] }]} />
            <Text size="label" tone="dim">
              {t(name)}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  // Wider than the text, so that each month can be touched on the smallest phones.
  months: { flexDirection: 'row', marginHorizontal: -space.md },
  waiting: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: HEIGHT + 56, paddingBottom: 44 },
  month: { flex: 1, minWidth: 0, minHeight: TOUCH, alignItems: 'center', borderRadius: radius.tile, paddingBottom: space.xs },
  // The first part stands at the bottom, over the gaps of the others.
  bar: { height: HEIGHT + 2 * (GAP + LEAST), width: 32, flexDirection: 'column-reverse', gap: GAP, marginBottom: space.sm },
  soft: { opacity: 0.45 },
  part: { borderRadius: 3 },
  words: { fontSize: 12, lineHeight: 16 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.xs },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 12, height: 12, borderRadius: radius.full },
});
