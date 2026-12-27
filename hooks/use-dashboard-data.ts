import { useMemo } from 'react';
import { selectTotalSpent, useAppStore } from '@/store';
import { useCurrentBudget } from '@/hooks/useBudget';
import { useBalance, useDashboardTransactions, useFixedExpensesSummary, useSpendingPace } from '@/hooks/use-balance';
import type { SpendingPaceStatus } from '@/types';
import { resolveCategoryKey, type CategoryKey } from '@/constants/categories';
import { countsAsSpending } from '@/lib/card-figures';
import { cardCostsInBalance, categoryRows, pickBalance, progressVisibility, type CategoryRow } from '@/lib/dashboard-figures';
import type { Balance, Transaction } from '@/types';
import type { DatePeriod } from '@/lib/period';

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
  /** Top categories with the limits that apply to the period. */
  categoryRows: CategoryRow[];
  /** Per-category expense totals for the selected period, sorted desc. */
  categoryBreakdown: CategorySpend[];
  totalSpent: number;
  budgetLimit: number;
  /** True when budget values are masked for this member — render placeholders. */
  budgetHidden: boolean;
  /** Budget balance for the current month, else income − expenses for the period. */
  balanceAmount: number;
  /** True when `balanceAmount` started from the month's income, not the budget. */
  balanceBasedOnIncome: boolean;
  /** Estimated card interest and fees already taken off `balanceAmount`. */
  cardCosts: number;
  /** False when the period spans months, has no budget, or has no known progress. */
  showProgress: boolean;
  daysLeft: number;
  dailyAvg: number;
  /** Max daily average to stay "green" (server `expectedDailyAverage`); 0 when no budget. */
  maxDailyAverage: number;
  /** Discretionary money still available this month; null when no budget. */
  safeToSpendRemaining: number | null;
  /** Go-forward guidance: amount safe to spend per remaining day; null when no budget. */
  safeToSpendPerDay: number | null;
  /** Fixed costs still due this month, reserved before discretionary; null when no budget. */
  reservedForFixed: number | null;
  /** Projected period spend at the current daily rate (server-computed). */
  projectedExpenses: number;
  /** Pace status for colouring the daily average (server-computed). */
  paceStatus: SpendingPaceStatus;
  /** Signed budget-variance % vs expected daily average; null when no budget. */
  paceVariancePct: number | null;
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
  // Spending pace (daily avg, projection, status) — backend-computed for the period.
  const pace = useSpendingPace(period).data;

  const totalSpent = useMemo(
    () => (balance ? balance.debits : selectTotalSpent(dashboardTransactions)),
    [balance, dashboardTransactions],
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
        if (!countsAsSpending(tx)) continue;
        const key = resolveCategoryKey(tx.category);
        sums.set(key, (sums.get(key) ?? 0) + Math.abs(tx.amount));
      }
    }
    return [...sums.entries()]
      .map(([category, spent]) => ({ category, spent }))
      .sort((a, b) => b.spent - a.spent);
  }, [balance, dashboardTransactions]);

  // Budget cap and balance are server-computed (carry-forward aware).
  // No budget set ⇒ 0, never a fabricated default.
  const budgetLimit = budget?.totalBudget ?? 0;
  const budgetHidden = budget?.budgetHidden === true;
  const { amount: balanceAmount, basedOnIncome: balanceBasedOnIncome } = pickBalance(period, balance, budget);
  const visibility = progressVisibility(period, budget);

  // Day figures come from the real current-month calendar, not hardcoded values.
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysElapsed = now.getDate();
  const daysLeft = Math.max(0, daysInMonth - daysElapsed);
  // Daily average, projection, and pace status are all server-computed (variable
  // spend ÷ days elapsed, projected to month end, vs the variable budget).
  const dailyAvg = pace?.dailyAverage ?? 0;
  const maxDailyAverage = pace?.expectedDailyAverage ?? 0;
  const safeToSpendRemaining = pace?.safeToSpendRemaining ?? null;
  const safeToSpendPerDay = pace?.safeToSpendPerDay ?? null;
  const reservedForFixed = pace?.reservedForFixed ?? null;
  const projectedExpenses = pace?.projectedExpenses ?? 0;
  const paceStatus: SpendingPaceStatus = visibility.pace ? pace?.status ?? 'none' : 'none';
  const paceVariancePct = visibility.pace ? pace?.variancePct ?? null : null;
  // When the wallet hides budget values from members, the server still sends
  // the fill percentage so the progress bar renders without the number.
  const pct = budgetHidden
    ? budget?.progressPercent ?? 0
    : budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;

  return {
    isDark,
    period,
    setPeriod,
    transactions: dashboardTransactions,
    balance,
    categoryRows: categoryRows(period, budget, categoryBreakdown),
    categoryBreakdown,
    totalSpent,
    budgetLimit,
    budgetHidden,
    balanceAmount,
    balanceBasedOnIncome,
    cardCosts: cardCostsInBalance(period, budget),
    showProgress: visibility.progress,
    daysLeft,
    dailyAvg,
    maxDailyAverage,
    safeToSpendRemaining,
    safeToSpendPerDay,
    reservedForFixed,
    projectedExpenses,
    paceStatus,
    paceVariancePct,
    fixedExpenses,
    pct,
  };
}
