import React from 'react';

import { InfoSheet } from '@/components/InfoSheet';
import {
  useTransactionExplanations,
  type ExplanationKey,
} from '@/constants/transaction-explanations';

interface TransactionOptionInfoSheetProps {
  /** The option to explain, or `null` when hidden. */
  optionKey: ExplanationKey | null;
  isDark: boolean;
  onClose: () => void;
}

/**
 * One-time explanation of a transaction option (see `transactions.tsx`). Thin
 * wrapper over the shared {@link InfoSheet}, resolving the copy by option key.
 */
export function TransactionOptionInfoSheet({
  optionKey,
  isDark,
  onClose,
}: TransactionOptionInfoSheetProps) {
  const explanations = useTransactionExplanations();
  return (
    <InfoSheet
      content={optionKey ? explanations[optionKey] : null}
      isDark={isDark}
      onClose={onClose}
    />
  );
}
