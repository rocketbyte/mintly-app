import type { CategoryKey } from '@/constants/categories';

export interface BudgetCategory {
  category: CategoryKey;
  /** Null when the wallet hides budget values from the viewing member. */
  budget: number | null;
  spent: number;
  transactionCount?: number;
  /** Spent ÷ budget (0–100); present only when the budget value is hidden. */
  progressPercent?: number;
}

export interface Budget {
  id: string;
  userId: string;
  /** Calendar month the effective budget applies to. */
  year: number;
  month: number;
  periodStart: string;
  periodEnd: string;
  /** True when these limits were carried forward from an earlier month. */
  isCarriedForward: boolean;
  totalBudget: number | null;
  totalSpent: number;
  /** The higher of income and totalBudget, minus costs. Null when budget values are hidden. */
  balance: number | null;
  /** The month's estimated card interest and fees, already taken off `balance`. */
  cardCosts?: number;
  /** Which of the two `balance` started from; absent when budget values are hidden. */
  balanceBasis?: 'income' | 'budget';
  /** @deprecated Alias of totalBudget kept for back-compat. */
  limitAmount: number | null;
  /** When true, the cap and category limits are locked from edits. */
  locked: boolean;
  categories: BudgetCategory[];
  /** True when budget values were masked for a member of this wallet. */
  budgetHidden?: boolean;
  /** Spent ÷ budget (0–100); present only when the budget value is hidden. */
  progressPercent?: number;
}

/** Payload the client sends to create/replace a month's budget. */
export interface BudgetDraft {
  year: number;
  month: number;
  limitAmount: number;
  /** Lock state for the cap and category limits. */
  locked?: boolean;
  categories: { category: CategoryKey; budget: number }[];
}
