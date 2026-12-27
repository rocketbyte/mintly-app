/**
 * Which server figure the dashboard shows for the selected period. No money is
 * calculated here beyond a category's share of its own limit.
 */
import { resolveCategoryKey, type CategoryKey } from '@/constants/categories';
import { toIsoDate, type DatePeriod } from '@/lib/period';
import type { Balance, Budget } from '@/types';

const TOP_CATEGORIES_COUNT = 6;

const monthOf = (isoDate: string) => isoDate.slice(0, 7);

/**
 * Month-to-date. The end only has to fall in this month, so "This month" left
 * open past midnight still counts.
 */
function isCurrentMonth(period: DatePeriod, now: Date): boolean {
  const month = monthOf(toIsoDate(now));
  return period.startDate === `${month}-01` && monthOf(period.endDate) === month;
}

/**
 * True when the period is the current month and the budget's own figures are
 * for it too (a cached budget can outlive its month).
 */
function budgetCovers(period: DatePeriod, budget: Budget | null, now: Date): budget is Budget {
  return (
    isCurrentMonth(period, now) && budget?.year === now.getFullYear() && budget.month === now.getMonth() + 1
  );
}

function showsBudgetBalance(
  period: DatePeriod,
  budget: Budget | null,
  now: Date,
): budget is Budget & { balance: number } {
  return budgetCovers(period, budget, now) && !!budget.totalBudget && budget.balance != null;
}

/**
 * The budget balance for the current month; otherwise the period's income minus
 * expenses (also without a budget, or when its values are hidden).
 */
export function pickBalance(
  period: DatePeriod,
  totals: Balance | null,
  budget: Budget | null,
  now: Date = new Date(),
): { amount: number; basedOnIncome: boolean } {
  if (showsBudgetBalance(period, budget, now)) {
    return { amount: budget.balance, basedOnIncome: budget.balanceBasis === 'income' };
  }
  return { amount: totals?.balance ?? 0, basedOnIncome: false };
}

/** Card interest and fees inside the balance `pickBalance` shows; 0 when there are none. */
export function cardCostsInBalance(
  period: DatePeriod,
  budget: Budget | null,
  now: Date = new Date(),
): number {
  return showsBudgetBalance(period, budget, now) ? budget.cardCosts ?? 0 : 0;
}

/** Whether budget progress, and the current month's pace against it, apply to the period. */
export function progressVisibility(
  period: DatePeriod,
  budget: Budget | null,
  now: Date = new Date(),
): { progress: boolean; pace: boolean } {
  const hidden = budget?.budgetHidden === true;
  const hasBudget = hidden || !!budget?.totalBudget;
  const singleMonth = monthOf(period.startDate) === monthOf(period.endDate);
  if (!hasBudget || !singleMonth) return { progress: false, pace: false };
  return {
    // A hidden budget's fill comes from the server, for the current month only.
    progress: !hidden || budgetCovers(period, budget, now),
    pace: monthOf(period.startDate) === monthOf(toIsoDate(now)),
  };
}

export interface CategoryRow {
  category: CategoryKey;
  spent: number;
  /** Null when masked for this member; undefined when no limit applies. */
  budget: number | null | undefined;
  /** Spent as a percentage of the limit; null draws no bar. */
  percent: number | null;
}

/** Top categories with their limits, following the selected period. */
export function categoryRows(
  period: DatePeriod,
  budget: Budget | null,
  periodSpend: { category: CategoryKey; spent: number }[],
  now: Date = new Date(),
): CategoryRow[] {
  const { progress } = progressVisibility(period, budget, now);
  // The budget's own spending covers the current month; other periods use theirs.
  const source =
    budgetCovers(period, budget, now)
      ? [...budget.categories].sort((a, b) => b.spent - a.spent)
      : periodSpend;

  return source.slice(0, TOP_CATEGORIES_COUNT).map(({ category, spent }) => {
    const entry = progress
      ? budget?.categories.find((b) => resolveCategoryKey(b.category) === resolveCategoryKey(category))
      : undefined;
    if (!entry) return { category, spent, budget: undefined, percent: null };
    // Masked limits come with a server-computed fill so the bar still renders.
    const percent =
      entry.budget != null && entry.budget > 0 ? (spent / entry.budget) * 100 : entry.progressPercent ?? 0;
    return { category, spent, budget: entry.budget, percent };
  });
}
