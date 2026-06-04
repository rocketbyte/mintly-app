import { useMemo } from 'react';
import { selectTotalSpent, useAppStore } from '@/store';
import { useCurrentBudget } from '@/hooks/useBudget';
import type { Balance, Budget, BudgetCategory, Transaction } from '@/types';
import type { DatePeriod } from '@/lib/period';

const DEFAULT_BUDGET_LIMIT = 3800;
const DEFAULT_DAYS_ELAPSED = 18;
const DEFAULT_DAYS_LEFT = 12;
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
  // `balance = totalBudget − totalSpent`; fall back only when no budget is set.
  const budgetLimit = budget?.totalBudget ?? DEFAULT_BUDGET_LIMIT;
  const remaining = budget ? budget.balance : budgetLimit - totalSpent;
  const dailyAvg = totalSpent / DEFAULT_DAYS_ELAPSED;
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
    daysLeft: DEFAULT_DAYS_LEFT,
    dailyAvg,
    pct,
  };
}
