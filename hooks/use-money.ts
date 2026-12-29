import { useCallback } from 'react';
import { useWalletSettings } from '@/hooks/use-me';
import { formatMoney, type MoneyOptions } from '@/lib/money';

/** Writes an amount in its own currency, or the wallet's when it has none, in the app's language. */
export function useMoney(): (amount: number, options?: MoneyOptions & { currency?: string }) => string {
  const { currency: walletCurrency, language } = useWalletSettings();
  return useCallback(
    (amount, { currency = walletCurrency, ...options } = {}) => formatMoney(amount, currency, language, options),
    [walletCurrency, language],
  );
}
