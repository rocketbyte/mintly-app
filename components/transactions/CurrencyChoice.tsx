import {  } from '@/components/primitives';
import { ChoiceRow } from '@/components/primitives/Choice';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useTranslation } from '@/lib/i18n';

/** The currencies this wallet has used this year; without a second one there is nothing to choose. */
export function useCurrencies(value: string | null, enabled: boolean): string[] {
  const summary = useInsights(usePeriod('thisYear'), enabled).data;
  const codes = [...new Set([summary?.currency, ...(summary?.otherCurrencies ?? []).map((row) => row.currency), value])];
  const known = codes.filter((code): code is string => !!code);
  return known.length < 2 ? [] : known;
}

export function CurrencyChoice({ value, onChange }: { value: string | null; onChange: (code: string | null) => void }) {
  const { t } = useTranslation();
  const codes = useCurrencies(value, true);
  return (
    <>
      <ChoiceRow title={t('filters.any')} checked={value === null} onPress={() => onChange(null)} />
      {codes.map((code) => (
        <ChoiceRow key={code} title={code} checked={value === code} onPress={() => onChange(code)} />
      ))}
    </>
  );
}
