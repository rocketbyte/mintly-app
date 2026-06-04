import { useMemo } from 'react';
import { selectTotalSpent, useAppStore } from '@/store';
import { useCurrentBudget } from '@/hooks/useBudget';
import { useBalance, useDashboardTransactions } from '@/hooks/use-balance';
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
  const isDark = useAppStore((s) => s.isDark);
  const period = useAppStore((s) => s.dashboardPeriod);
  const setPeriod = useAppStore((s) => s.setDashboardPeriod);

  // All server data flows from the shared Query caches: the period drives the
  // balance/transactions query keys (so changing it refetches), and the budget
  // is the same cache entry the budget screen writes — autosave updates here.
  const balance = useBalance(period).data ?? null;
  const dashboardTransactions = useDashboardTransactions(period).data ?? [];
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
    period,
    setPeriod,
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
