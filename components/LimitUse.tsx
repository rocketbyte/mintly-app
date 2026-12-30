import { StyleSheet, View } from 'react-native';
import { ProgressBar, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { limitUse } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

/** How much of a credit limit is used, and what that means. */
export function LimitUse({ percent }: { percent: number }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const level = limitUse(percent);
  return (
    <View style={styles.use}>
      <View style={styles.head}>
        <Text weight="semibold">{t('cards.used')}</Text>
        <Text weight="bold" figures>
          {Math.round(percent)}%
        </Text>
      </View>
      <ProgressBar percent={percent} label={t('cards.used')} kind="warning" color={level === 'high' ? undefined : theme.chart2} />
      {level !== 'low' && (
        <Text size="label" tone={level === 'high' ? 'warn' : 'dim'}>
          {t(level === 'high' ? 'cards.usedHigh' : 'cards.usedSome')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  use: { gap: space.sm },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md },
});
