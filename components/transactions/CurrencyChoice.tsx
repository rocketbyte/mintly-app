import { View } from 'react-native';
import { Chip, ChipGroup, Text } from '@/components/primitives';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useTranslation } from '@/lib/i18n';

/** The currencies this wallet has used this year; without a second one there is nothing to choose. */
export function CurrencyChoice({ value, onChange }: { value: string | null; onChange: (code: string | null) => void }) {
  const { t } = useTranslation();
  const summary = useInsights(usePeriod('thisYear')).data;
  const codes = [...new Set([summary?.currency, ...(summary?.otherCurrencies ?? []).map((row) => row.currency), value])];
  const known = codes.filter((code): code is string => !!code);
  if (known.length < 2) return null;
  return (
    <View>
      <Text size="label" weight="medium" tone="dim">
        {t('filters.currency')}
      </Text>
      <ChipGroup>
        <Chip label={t('filters.any')} selected={value === null} onPress={() => onChange(null)} />
        {known.map((code) => (
          <Chip key={code} label={code} selected={value === code} onPress={() => onChange(code)} />
        ))}
      </ChipGroup>
    </View>
  );
}
