import type { CategoryKey } from '@/constants/categories';

export interface BudgetCategory {
  category: CategoryKey;
  budget: number;
  spent: number;
}

export interface Budget {
  id: string;
  userId: string;
  periodStart: string;
  periodEnd: string;
  limitAmount: number;
  categories: BudgetCategory[];
}

export type BudgetDraft = Omit<Budget, 'id' | 'userId'>;
