import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AmountField, Chip, ChipGroup, Text } from '@/components/primitives';

interface MoneyTextProps {
  label: string;
  help?: string;
  error?: string;
  /** The amount as the card forms keep it: plain digits, or empty. */
  value: string;
  onChangeText: (value: string) => void;
}

/** What a form keeps when the text is not an amount; no check accepts it. */
const NOT_AN_AMOUNT = '?';

/** The amount field for forms that keep their values as text. */
export function MoneyText({ value, onChangeText, ...props }: MoneyTextProps) {
  return (
    <AmountField
      {...props}
      initial={value === '' || value === NOT_AN_AMOUNT ? null : Number(value)}
      onChange={(amount) => onChangeText(amount === undefined ? NOT_AN_AMOUNT : amount === null ? '' : String(amount))}
      // Card details must not end up in a browser's saved form data.
      autoComplete="off"
    />
  );
}

interface ChoiceFieldProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string; icon?: ReactNode }[];
  value: string | null;
  onChange: (value: T) => void;
}

/** One choice out of a few that do not fit on one line. */
export function ChoiceField<T extends string>({ label, options, value, onChange }: ChoiceFieldProps<T>) {
  return (
    <View role="group" aria-label={label}>
      <Text size="label" weight="semibold" tone="dim">
        {label}
      </Text>
      <ChipGroup>
        {options.map((option) => (
          <Chip key={option.value} icon={option.icon} label={option.label} selected={option.value === value} onPress={() => onChange(option.value)} />
        ))}
      </ChipGroup>
    </View>
  );
}
