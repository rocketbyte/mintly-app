import { useCallback } from 'react';
import { useLocales } from 'expo-localization';
import { sanitizeDecimal } from '@/lib/decimal-input';

/** Cleans a typed amount or rate, reading the comma as the device's region does. */
export function useDecimalInput(decimals = 2): (raw: string) => string {
  const separator = useLocales()[0]?.decimalSeparator ?? '.';
  return useCallback((raw: string) => sanitizeDecimal(raw, separator, decimals), [separator, decimals]);
}
