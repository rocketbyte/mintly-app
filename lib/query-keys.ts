import type { DatePeriod } from '@/lib/period';
import type { TransactionQuery } from '@/services/transactions.service';
import type { AnalysisListQuery } from '@/types/analysis.types';

/**
 * Single source of truth for TanStack Query keys. Every hook and mutation
 * references these factories so cache reads and invalidations target the exact
 * same keys — no stringly-typed drift. Keys are hierarchical: invalidating a
 * parent (e.g. `txKeys.all`) sweeps all children (every filtered list).
 */

export const meKeys = {
  me: ['me'] as const,
};

export const tenantKeys = {
  tenant: ['tenant'] as const,
};

export const walletKeys = {
  all: ['wallets'] as const,
  list: () => [...walletKeys.all, 'list'] as const,
  members: () => [...walletKeys.all, 'members'] as const,
};

export const txKeys = {
  all: ['transactions'] as const,
  lists: () => [...txKeys.all, 'list'] as const,
  list: (filters: TransactionQuery) => [...txKeys.all, 'list', filters] as const,
  categories: () => [...txKeys.all, 'categories'] as const,
};

export const balanceKeys = {
  all: ['balance'] as const,
  range: (period?: Partial<DatePeriod>) =>
    [...balanceKeys.all, period?.startDate ?? null, period?.endDate ?? null] as const,
};

export const fixedExpenseKeys = {
  all: ['fixed-expenses'] as const,
  summary: () => [...fixedExpenseKeys.all, 'summary'] as const,
};

export const spendingPaceKeys = {
  all: ['spending-pace'] as const,
  range: (period?: Partial<DatePeriod>) =>
    [...spendingPaceKeys.all, period?.startDate ?? null, period?.endDate ?? null] as const,
};

export const dashboardKeys = {
  all: ['dashboard'] as const,
  transactions: (period: DatePeriod) =>
    [...dashboardKeys.all, 'transactions', period.startDate, period.endDate] as const,
};

export const creditCardKeys = {
  all: ['credit-cards'] as const,
  list: () => [...creditCardKeys.all, 'list'] as const,
  preview: (id: string, amount: number) => [...creditCardKeys.all, 'preview', id, amount] as const,
};

export const alertKeys = {
  all: ['alerts'] as const,
};

export const budgetKeys = {
  all: ['budget'] as const,
  current: () => [...budgetKeys.all, 'current'] as const,
};

export const analysisKeys = {
  all: ['analyses'] as const,
  dailyLatest: () => [...analysisKeys.all, 'daily', 'latest'] as const,
  monthlyLatest: () => [...analysisKeys.all, 'monthly', 'latest'] as const,
  detail: (id: string) => [...analysisKeys.all, 'detail', id] as const,
  list: (query?: AnalysisListQuery) => [...analysisKeys.all, 'list', query ?? {}] as const,
};

export const gmailKeys = {
  all: ['gmail'] as const,
  statusMe: () => [...gmailKeys.all, 'status', 'me'] as const,
};

export const senderKeys = {
  all: ['senders'] as const,
  list: () => [...senderKeys.all, 'list'] as const,
};
