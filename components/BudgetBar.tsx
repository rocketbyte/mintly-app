import { StyleSheet, View } from 'react-native';
import { Grow, Text } from '@/components/primitives';
import { categoryColor } from '@/constants/categories';
import { radius } from '@/constants/theme';
import type { Slice } from '@/lib/spending-slices';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';

/** How much of the budget is used. Its length is that; the colours only say on what. Past 100% it is full. */
export function BudgetBar({ percent, slices }: { percent: number; slices: Slice[] }) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View
      role="progressbar"
      aria-label={t('dashboard.budgetUsedLabel')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(100, Math.max(0, percent)))}
      {...{ 'aria-valuetext': `${Math.round(percent)}%` }}
      style={[styles.track, { backgroundColor: theme.track }]}
    >
      <Grow percent={percent}>
        <View style={[styles.track, styles.parts]}>
          {slices.map(({ key, amount }) => (
            <View key={key} style={{ flex: amount, backgroundColor: key === 'rest' ? theme.rest : categoryColor(key, theme) }} />
          ))}
        </View>
      </Grow>
    </View>
  );
}

/** How much is used, for who may not see the amounts. The server says no more than 100%. */
export function BudgetUsed({ percent }: { percent: number }) {
  const { t } = useTranslation();
  return (
    <Text size="label" weight="semibold">
      {percent >= 100 ? t('dashboard.budgetAllUsed') : t('dashboard.budgetUsed', { percent: Math.round(percent) })}
    </Text>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', height: 10, borderRadius: radius.full, overflow: 'hidden' },
  parts: { flexDirection: 'row' },
});
