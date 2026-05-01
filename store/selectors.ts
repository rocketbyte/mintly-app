import type { Alert, Transaction } from '@/types';

export const selectTotalSpent = (transactions: Transaction[]): number =>
  transactions.filter((tx) => !tx.is_income).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

export const selectByCategory = (transactions: Transaction[]): Record<string, number> =>
  transactions
    .filter((tx) => !tx.is_income)
    .reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] ?? 0) + Math.abs(tx.amount);
      return acc;
    }, {});

export const selectUnreadAlerts = (alerts: Alert[]): number =>
  alerts.filter((alert) => !alert.read).length;
