import { EXPENSE_CATEGORY_KEYS, resolveCategoryKey, type CategoryKey } from '@/constants/categories';
import { addDays, addMonths, monthOf, type DatePeriod, type Day } from '@/lib/period';
import type { Budget, BudgetDraft, InsightsSummary } from '@/types';

/** An amount being typed: null when empty, undefined while it is not a number. */
export type TypedAmount = number | null | undefined;

export interface BudgetForm {
  total: TypedAmount;
  limits: Partial<Record<CategoryKey, TypedAmount>>;
}

export const budgetForm = (budget: Budget | null): BudgetForm => ({
  total: budget?.totalBudget || null,
  limits: Object.fromEntries((budget?.categories ?? []).map((row) => [resolveCategoryKey(row.category), row.budget || null])),
});

const cents = (amount: number) => Math.round(amount * 100);

/** What the category limits add up to. */
export const allocated = ({ limits }: BudgetForm): number =>
  Object.values(limits).reduce<number>((sum, limit) => sum + cents(limit ?? 0), 0) / 100;

/** What the limits leave of the budget; below zero when they pass it. */
export const unshared = (form: BudgetForm): number => (cents(form.total ?? 0) - cents(allocated(form))) / 100;

const isTyping = ({ total, limits }: BudgetForm) => total === undefined || Object.values(limits).some((limit) => limit === undefined);

/** Whether saving one would leave the other. */
export function isSameBudget(a: BudgetForm, b: BudgetForm): boolean {
  if (isTyping(a) || isTyping(b)) return false;
  const keys = Object.keys({ ...a.limits, ...b.limits }) as CategoryKey[];
  return cents(a.total ?? 0) === cents(b.total ?? 0) && keys.every((key) => cents(a.limits[key] ?? 0) === cents(b.limits[key] ?? 0));
}

export function budgetProblem(form: BudgetForm): 'total' | 'limits' | 'allocated' | null {
  if (!form.total) return 'total';
  if (Object.values(form.limits).some((limit) => limit === undefined)) return 'limits';
  return allocated(form) > form.total ? 'allocated' : null;
}

export function budgetDraft(form: BudgetForm, today: Day, locked: boolean): BudgetDraft {
  const [year, month] = today.split('-').map(Number);
  return {
    year,
    month,
    limitAmount: form.total!,
    locked,
    categories: Object.entries(form.limits).flatMap(([category, budget]) => (budget ? [{ category: category as CategoryKey, budget }] : [])),
  };
}

/** The three whole months before this one. */
export const suggestionPeriod = (today: Day): DatePeriod => ({
  startDate: addMonths(today, -3),
  endDate: addDays(addMonths(today, 0), -1),
});

/** What each category took a month on average, over the months that have any spending. */
export function suggestedLimits({ categories, daily }: InsightsSummary): { months: number; limits: Partial<Record<CategoryKey, number>> } {
  const months = new Set(daily.filter((day) => day.expenses > 0).map((day) => monthOf(day.date))).size;
  if (months === 0) return { months, limits: {} };
  const limits: Partial<Record<CategoryKey, number>> = {};
  for (const { category, spent } of categories) {
    const key = resolveCategoryKey(category);
    if (spent > 0 && EXPENSE_CATEGORY_KEYS.includes(key)) limits[key] = Math.ceil(spent / months);
  }
  return { months, limits };
}
