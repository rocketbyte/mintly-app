import { View } from 'react-native';
import { ProgressBar, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { limitUse } from '@/lib/card-figures';
import { useTranslation } from '@/lib/i18n';

/** How much of a credit limit is used, and what that means. */
export function LimitUse({ percent }: { percent: number }) {
  const { t } = useTranslation();
  const level = limitUse(percent);
  const text = t('cards.used', { percent: Math.round(percent) });
  return (
    <View style={{ gap: space.xs }}>
      <ProgressBar percent={percent} label={text} kind={level === 'high' ? 'warning' : 'good'} />
      <Text size="label" weight="medium" figures>
        {text}
      </Text>
      {level !== 'low' && (
        <Text size="label" tone={level === 'high' ? 'warn' : 'dim'}>
          {t(level === 'high' ? 'cards.usedHigh' : 'cards.usedSome')}
        </Text>
      )}
    </View>
  );
}
