/**
 * Plain-language explanations shown once (per session) after a user applies a
 * transaction option. Copy is intentionally non-technical and describes the
 * actual resulting behavior, and is localized — see the `txExplain.*` keys in
 * the i18n catalog.
 */
import { useMemo } from 'react';
import { useTranslation } from '@/lib/i18n';

export type ExplanationKey =
  | 'recurrent'
  | 'fixedExpense'
  | 'transactionType'
  | 'convert'
  | 'category'
  | 'cardPayment';

export interface TransactionExplanation {
  title: string;
  body: string;
}

/** Localized transaction-option explanations. Re-keys on a language switch. */
export function useTransactionExplanations(): Record<ExplanationKey, TransactionExplanation> {
  const { t } = useTranslation();
  return useMemo(
    () => ({
      recurrent: { title: t('txExplain.recurrentTitle'), body: t('txExplain.recurrentBody') },
      fixedExpense: { title: t('txExplain.fixedExpenseTitle'), body: t('txExplain.fixedExpenseBody') },
      transactionType: { title: t('txExplain.transactionTypeTitle'), body: t('txExplain.transactionTypeBody') },
      convert: { title: t('txExplain.convertTitle'), body: t('txExplain.convertBody') },
      cardPayment: { title: t('txExplain.cardPaymentTitle'), body: t('txExplain.cardPaymentBody') },
      category: { title: t('txExplain.categoryTitle'), body: t('txExplain.categoryBody') },
    }),
    [t],
  );
}
