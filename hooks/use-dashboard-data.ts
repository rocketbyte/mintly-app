import { useMemo } from 'react';
import { selectTotalSpent, useAppStore } from '@/store';
import { useCurrentBudget } from '@/hooks/useBudget';
import { useBalance, useDashboardTransactions, useFixedExpensesSummary } from '@/hooks/use-balance';
import { resolveCategoryKey, type CategoryKey } from '@/constants/categories';
import type { Balance, Budget, BudgetCategory, Transaction } from '@/types';
import type { DatePeriod } from '@/lib/period';

const TOP_CATEGORIES_COUNT = 6;

/** Spending in one category over the selected period. */
export interface CategorySpend {
  category: CategoryKey;
  spent: number;
}

export interface DashboardData {
  isDark: boolean;
  period: DatePeriod;
  setPeriod: (period: DatePeriod) => void;
  transactions: Transaction[];
  balance: Balance | null;
  budget: Budget | null;
  topCategories: BudgetCategory[];
  /** Per-category expense totals for the selected period, sorted desc. */
  categoryBreakdown: CategorySpend[];
  totalSpent: number;
  budgetLimit: number;
  remaining: number;
  daysLeft: number;
  dailyAvg: number;
  /** Server-computed sum of the period's fixed (recurring) expenses. */
  fixedExpenses: number;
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
  // Rolling recurring-cost figure from its own endpoint (period-independent).
  const fixedExpenses = useFixedExpensesSummary().data?.total ?? 0;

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

  // Category breakdown comes from the server balance aggregation (`byCategory`),
  // the same source as the period totals — so the donut matches the "spent" card
  // exactly and isn't capped by the client's page size. While the balance loads,
  // fall back to summing the period transactions so the card and donut stay
  // consistent in that transient state too. Synonyms fold to canonical keys.
  const categoryBreakdown = useMemo<CategorySpend[]>(() => {
    const sums = new Map<CategoryKey, number>();
    if (balance?.byCategory && balance.byCategory.length > 0) {
      for (const row of balance.byCategory) {
        const key = resolveCategoryKey(row.category);
        sums.set(key, (sums.get(key) ?? 0) + row.spent);
      }
    } else {
      for (const tx of dashboardTransactions) {
        if (tx.amount >= 0) continue;
        const key = resolveCategoryKey(tx.category);
        sums.set(key, (sums.get(key) ?? 0) + Math.abs(tx.amount));
      }
    }
    return [...sums.entries()]
      .map(([category, spent]) => ({ category, spent }))
      .sort((a, b) => b.spent - a.spent);
  }, [balance, dashboardTransactions]);

  // Budget cap and remaining balance are server-computed (carry-forward aware).
  // No budget set ⇒ 0, never a fabricated default.
  const budgetLimit = budget?.totalBudget ?? 0;
  const remaining = budget ? budget.balance : budgetLimit - totalSpent;

  // Day figures come from the real current-month calendar, not hardcoded values.
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysElapsed = now.getDate();
  const daysLeft = Math.max(0, daysInMonth - daysElapsed);
  // Daily average is the period's VARIABLE (non-fixed) spend per elapsed day, so
  // committed fixed costs don't distort the real discretionary burn rate. The
  // variable total is server-computed over the selected period's filter.
  const variableExpenses = balance?.variableExpenses ?? 0;
  const dailyAvg = daysElapsed > 0 ? variableExpenses / daysElapsed : 0;
  const pct = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;

  return {
    isDark,
    period,
    setPeriod,
    transactions: dashboardTransactions,
    balance,
    budget,
    topCategories,
    categoryBreakdown,
    totalSpent,
    budgetLimit,
    remaining,
    daysLeft,
    dailyAvg,
    fixedExpenses,
    pct,
  };
}
