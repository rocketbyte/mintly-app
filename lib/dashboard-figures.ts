/**
 * Which server figure the dashboard shows for the selected period, and what it
 * is called. No money is calculated here beyond the share of a limit used.
 */
import { resolveCategoryKey, type CategoryKey } from '@/constants/categories';
import { monthOf, type DatePeriod, type Day } from '@/lib/period';
import type { Balance, Budget, InsightsSummary } from '@/types';

const TOP_CATEGORIES_COUNT = 6;

/** What the balance and the bar need to know about the month's budget. */
export type BudgetStatus = Pick<
  Budget,
  'year' | 'month' | 'totalBudget' | 'balance' | 'balanceBasis' | 'cardCosts' | 'budgetHidden' | 'progressPercent'
>;

/** The budget inside a summary; null outside the current month and without one. */
export function budgetOf({ budget, cards, period }: InsightsSummary): BudgetStatus | null {
  if (!budget) return null;
  const [year, month] = period.startDate.split('-').map(Number);
  return {
    year,
    month,
    totalBudget: budget.total,
    balance: budget.balance,
    balanceBasis: budget.balanceBasis ?? undefined,
    cardCosts: cards.monthCosts,
    budgetHidden: budget.budgetHidden,
  };
}

/**
 * Month-to-date. The end only has to fall in this month, so "This month" left
 * open past midnight still counts.
 */
function isCurrentMonth(period: DatePeriod, today: Day): boolean {
  return period.startDate === `${monthOf(today)}-01` && monthOf(period.endDate) === monthOf(today);
}

/**
 * True when the period is the current month and the budget's own figures are
 * for it too (a cached budget can outlive its month).
 */
function budgetCovers<T extends BudgetStatus>(period: DatePeriod, budget: T | null, today: Day): budget is T {
  const [year, month] = today.split('-').map(Number);
  return isCurrentMonth(period, today) && budget?.year === year && budget.month === month;
}

function showsBudgetBalance(
  period: DatePeriod,
  budget: BudgetStatus | null,
  today: Day,
): budget is BudgetStatus & { balance: number } {
  return budgetCovers(period, budget, today) && !!budget.totalBudget && budget.balance != null;
}

export interface BalanceFigure {
  /** What the amount measures; also the name of its `dashboard.*` label. */
  label: 'leftOfBudget' | 'overBudget' | 'leftOfIncome' | 'overIncome' | 'balance';
  /** Unsigned when the label already says it is over; signed for `balance`. */
  amount: number;
  isNegative: boolean;
  /** Income minus expenses, when shown beside a budget balance that differs from it. */
  net: number | null;
}

/**
 * The budget balance for the current month; otherwise the period's income minus
 * expenses (also without a budget, or when its values are hidden).
 */
export function pickBalance(
  period: DatePeriod,
  totals: Pick<Balance, 'balance'> | null,
  budget: BudgetStatus | null,
  today: Day,
): BalanceFigure {
  const net = totals?.balance ?? null;
  if (!showsBudgetBalance(period, budget, today)) {
    return { label: 'balance', amount: net ?? 0, isNegative: (net ?? 0) < 0, net: null };
  }
  const isNegative = budget.balance < 0;
  const amount = Math.abs(budget.balance);
  if (budget.balanceBasis === 'income') {
    return { label: isNegative ? 'overIncome' : 'leftOfIncome', amount, isNegative, net: null };
  }
  return {
    label: isNegative ? 'overBudget' : 'leftOfBudget',
    amount,
    isNegative,
    net: net === budget.balance ? null : net,
  };
}

/** Card interest and fees inside the balance `pickBalance` shows; 0 when there are none. */
export function cardCostsInBalance(
  period: DatePeriod,
  budget: BudgetStatus | null,
  today: Day,
): number {
  return showsBudgetBalance(period, budget, today) ? budget.cardCosts ?? 0 : 0;
}

export interface BalanceLine {
  /** The name of its `dashboard.*` label. */
  label: BalanceFigure['label'] | 'income' | 'incomeMinusExpenses';
  amount: number;
}

/**
 * What the balance block adds to the spending that stands above it, the main
 * figure first. An amount that was said there, or that another line says, is
 * left out; nothing remains when all of it was.
 */
export function balanceLines(
  { cashFlow: { income, expenses, net }, budget, forecast }: Pick<InsightsSummary, 'cashFlow' | 'budget' | 'forecast'>,
  balance: BalanceFigure,
): BalanceLine[] {
  const limit = budget?.total;
  const over = limit ? -leftOf(limit, expenses) : 0;
  // On the last day, what can be spent a day is all that is left.
  const leftToday = forecast?.daysLeft === 1 ? forecast.safeToSpendPerDay : null;

  // Without income it is what was spent, and without expenses it is the income.
  const isNetSaid = income === 0 || expenses === 0 || net === leftToday || (over > 0 && net === -over);
  const isBalanceSaid = {
    balance: isNetSaid,
    overBudget: balance.amount === over,
    overIncome: false,
    leftOfBudget: balance.amount === leftToday || (expenses === 0 && balance.amount === limit),
    leftOfIncome: balance.amount === leftToday || (expenses === 0 && balance.amount === income),
  }[balance.label];

  const earned: BalanceLine[] = income > 0 ? [{ label: 'income', amount: income }] : [];
  const flow: BalanceLine[] = isNetSaid ? [] : [{ label: 'incomeMinusExpenses', amount: net }];
  if (isBalanceSaid) return [...flow, ...earned];
  return [{ label: balance.label, amount: balance.amount }, ...earned, ...(balance.net === null ? [] : flow)];
}

/** Whether budget progress, and the current month's pace against it, apply to the period. */
export function progressVisibility(
  period: DatePeriod,
  budget: BudgetStatus | null,
  today: Day,
): { progress: boolean; pace: boolean } {
  const hidden = budget?.budgetHidden === true;
  const hasBudget = hidden || !!budget?.totalBudget;
  const singleMonth = monthOf(period.startDate) === monthOf(period.endDate);
  if (!hasBudget || !singleMonth) return { progress: false, pace: false };
  return {
    // A hidden budget's fill comes from the server, for the current month only.
    progress: !hidden || budgetCovers(period, budget, today),
    pace: monthOf(period.startDate) === monthOf(today),
  };
}

export interface BudgetFill {
  /** Budget used, as a percentage; can pass 100. */
  percent: number;
  /** True from 100%, when the bar is full and in the over-budget color. */
  isOver: boolean;
}

/** How much of the budget all of the period's spending uses; null draws no bar. */
export function budgetFill(
  period: DatePeriod,
  budget: BudgetStatus | null,
  totalSpent: number,
  today: Day,
): BudgetFill | null {
  if (!budget || !progressVisibility(period, budget, today).progress) return null;
  // A hidden budget comes with the server's percentage instead of its amount.
  const percent = budget.totalBudget ? (totalSpent / budget.totalBudget) * 100 : budget.progressPercent;
  if (percent === undefined) return null;
  return { percent, isOver: percent >= 100 };
}

/** The budget minus what was spent, in cents: below zero once it is passed. */
export const leftOf = (total: number, spent: number): number => (Math.round(total * 100) - Math.round(spent * 100)) / 100;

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
  today: Day,
): CategoryRow[] {
  const { progress } = progressVisibility(period, budget, today);
  // The budget's own spending covers the current month; other periods use theirs.
  const source =
    budgetCovers(period, budget, today)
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
