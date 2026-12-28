import type { QueryClient } from '@tanstack/react-query';
import { budgetKeys, creditCardKeys, insightsKeys, spendingPaceKeys, txKeys } from '@/lib/query-keys';

/**
 * After any transaction write, marks everything derived from transactions as
 * old: what is on screen loads again now, the rest when it is next opened. This
 * is the cross-screen consistency guarantee.
 */
export function invalidateTransactionDependents(qc: QueryClient) {
  for (const { all } of [txKeys, insightsKeys, budgetKeys, spendingPaceKeys, creditCardKeys]) {
    void qc.invalidateQueries({ queryKey: all });
  }
}
