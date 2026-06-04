import type { Alert, Transaction } from '@/types';

/**
 * Derivations over server data that callers pass in explicitly (the data itself
 * lives in the TanStack Query cache, not the store). Role derivations moved to
 * `hooks/use-me` since they read the `me` query.
 */

export const selectTotalSpent = (transactions: Transaction[]): number =>
  transactions.filter((tx) => tx.amount < 0).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

export const selectUnreadAlerts = (alerts: Alert[]): number =>
  alerts.filter((alert) => !alert.read).length;
