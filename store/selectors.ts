import type { Alert, Transaction, UserRole } from '@/types';
import type { RootState } from './types';

export const selectTotalSpent = (transactions: Transaction[]): number =>
  transactions.filter((tx) => !tx.is_income).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

export const selectUnreadAlerts = (alerts: Alert[]): number =>
  alerts.filter((alert) => !alert.read).length;

export const selectUserRole = (state: RootState): UserRole | null =>
  state.me?.role ?? null;

export const selectIsAdmin = (state: RootState): boolean =>
  state.me?.role === 'admin';

export const selectIsGuest = (state: RootState): boolean =>
  state.me?.role === 'guest';
