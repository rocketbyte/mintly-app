import { useMemo } from 'react';
import { selectTotalSpent, useAppStore } from '@/store';
import type { Budget, BudgetCategory, PendingTransaction, Transaction } from '@/types';

const DEFAULT_BUDGET_LIMIT = 3800;
const DEFAULT_DAYS_ELAPSED = 18;
const DEFAULT_DAYS_LEFT = 12;
const TOP_CATEGORIES_COUNT = 6;

export interface DashboardData {
  isDark: boolean;
  transactions: Transaction[];
  pending: PendingTransaction[];
  budget: Budget | null;
  topCategories: BudgetCategory[];
  totalSpent: number;
  budgetLimit: number;
  remaining: number;
  daysLeft: number;
  dailyAvg: number;
  pct: number;
}

export function useDashboardData(): DashboardData {
  const { isDark, transactions, budget, pending } = useAppStore();

  const totalSpent = useMemo(() => selectTotalSpent(transactions), [transactions]);

  const topCategories = useMemo(
    () =>
      budget
        ? [...budget.categories].sort((a, b) => b.spent - a.spent).slice(0, TOP_CATEGORIES_COUNT)
        : [],
    [budget],
  );

  const budgetLimit = budget?.limit_amount ?? DEFAULT_BUDGET_LIMIT;
  const remaining = budgetLimit - totalSpent;
  const dailyAvg = totalSpent / DEFAULT_DAYS_ELAPSED;
  const pct = (totalSpent / budgetLimit) * 100;

  return {
    isDark,
    transactions,
    pending,
    budget,
    topCategories,
    totalSpent,
    budgetLimit,
    remaining,
    daysLeft: DEFAULT_DAYS_LEFT,
    dailyAvg,
    pct,
  };
}
