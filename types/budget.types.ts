import type { CategoryKey } from '@/constants/categories';

export interface BudgetCategory {
  category: CategoryKey;
  budget: number;
  spent: number;
  transactionCount?: number;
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
  totalBudget: number;
  totalSpent: number;
  /** Remaining plan = totalBudget − totalSpent. May be negative when overspent. */
  balance: number;
  /** @deprecated Alias of totalBudget kept for back-compat. */
  limitAmount: number;
  categories: BudgetCategory[];
}

/** Payload the client sends to create/replace a month's budget. */
export interface BudgetDraft {
  year: number;
  month: number;
  limitAmount: number;
  categories: { category: CategoryKey; budget: number }[];
}
