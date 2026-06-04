import { useMemo } from 'react';
import { selectTotalSpent, useAppStore } from '@/store';
import { useCurrentBudget } from '@/hooks/useBudget';
import type { Balance, Budget, BudgetCategory, Transaction } from '@/types';
import type { DatePeriod } from '@/lib/period';

const TOP_CATEGORIES_COUNT = 6;

export interface DashboardData {
  isDark: boolean;
  period: DatePeriod;
  setPeriod: (period: DatePeriod) => void;
  transactions: Transaction[];
  balance: Balance | null;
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
  const {
    isDark,
    dashboardPeriod,
    dashboardTransactions,
    balance,
    setDashboardPeriod,
  } = useAppStore();

  // Budget is shared with the budget screen via TanStack Query, so an autosave
  // there updates this glance through the same cache entry.
  const budget = useCurrentBudget().data ?? null;

  const totalSpent = useMemo(
    () => (balance ? balance.debits : selectTotalSpent(dashboardTransactions)),
    [balance, dashboardTransactions],
  );

  const topCategories = useMemo(
    () =>
      budget
        ? [...budget.categories].sort((a, b) => b.spent - a.spent).slice(0, TOP_CATEGORIES_COUNT)
        : [],
    [budget],
  );

  // Budget cap and remaining balance are server-computed (carry-forward aware).
  // No budget set ⇒ 0, never a fabricated default.
  const budgetLimit = budget?.totalBudget ?? 0;
  const remaining = budget ? budget.balance : budgetLimit - totalSpent;

  // Day figures come from the real current-month calendar, not hardcoded values.
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysElapsed = now.getDate();
  const daysLeft = Math.max(0, daysInMonth - daysElapsed);
  const dailyAvg = daysElapsed > 0 ? totalSpent / daysElapsed : 0;
  const pct = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;

  return {
    isDark,
    period: dashboardPeriod,
    setPeriod: setDashboardPeriod,
    transactions: dashboardTransactions,
    balance,
    budget,
    topCategories,
    totalSpent,
    budgetLimit,
    remaining,
    daysLeft,
    dailyAvg,
    pct,
  };
}
