import type { Alert, Transaction } from '@/types';

export const selectTotalSpent = (transactions: Transaction[]): number =>
  transactions.filter((tx) => !tx.is_income).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

export const selectUnreadAlerts = (alerts: Alert[]): number =>
  alerts.filter((alert) => !alert.read).length;
