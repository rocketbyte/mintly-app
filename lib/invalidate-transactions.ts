import type { QueryClient } from '@tanstack/react-query';
import { balanceKeys, budgetKeys, creditCardKeys, dashboardKeys, fixedExpenseKeys, spendingPaceKeys, txKeys } from '@/lib/query-keys';

/**
 * After any transaction write, refetch everything derived from transactions:
 * the lists, balances, the dashboard, and the budget's spent totals. This is the
 * cross-screen consistency guarantee.
 */
export function invalidateTransactionDependents(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: txKeys.all });
  qc.invalidateQueries({ queryKey: balanceKeys.all });
  qc.invalidateQueries({ queryKey: dashboardKeys.all });
  qc.invalidateQueries({ queryKey: budgetKeys.current() });
  // Marking a transaction fixed/unfixed changes the recurring-cost summary.
  qc.invalidateQueries({ queryKey: fixedExpenseKeys.all });
  // Any expense change shifts the spending pace / projection.
  qc.invalidateQueries({ queryKey: spendingPaceKeys.all });
  // A card's balance follows its linked transactions.
  qc.invalidateQueries({ queryKey: creditCardKeys.all });
}
