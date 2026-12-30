import { useState } from 'react';
import { View } from 'react-native';
import { Chip, ChipGroup, Field, Text } from '@/components/primitives';
import { useTranslation } from '@/lib/i18n';

const COMMON = ['DOP', 'USD', 'EUR'];

interface CurrencyFieldProps {
  value: string;
  /** The wallet's own, offered first. */
  main: string;
  onChange: (code: string) => void;
  error?: string | null;
}

/** The currency of an amount: the wallet's, a common one, or any other by its three letters. */
export function CurrencyField({ value, main, onChange, error }: CurrencyFieldProps) {
  const { t } = useTranslation();
  const offered = [...new Set([main, ...COMMON])];
  const [isOther, setOther] = useState(!offered.includes(value));
  const [text, setText] = useState(offered.includes(value) ? '' : value);
  return (
    <View>
      <Text size="label" weight="semibold" tone="dim">
        {t('filters.currency')}
      </Text>
      <ChipGroup>
        {offered.map((code) => (
          <Chip
            key={code}
            label={code}
            selected={!isOther && value === code}
            onPress={() => {
              setOther(false);
              onChange(code);
            }}
          />
        ))}
        <Chip
          label={t('common.other')}
          selected={isOther}
          onPress={() => {
            setOther(true);
            onChange(text);
          }}
        />
      </ChipGroup>
      {isOther && (
        <Field
          label={t('transactions.currencyCode')}
          value={text}
          autoCapitalize="characters"
          maxLength={3}
          placeholder="GBP"
          error={error}
          onChangeText={(raw) => {
            const code = raw.toUpperCase().replace(/[^A-Z]/g, '');
            setText(code);
            onChange(code);
          }}
        />
      )}
      {error && !isOther && (
        <Text size="caption" tone="neg" role="alert">
          {error}
        </Text>
      )}
    </View>
  );
}
