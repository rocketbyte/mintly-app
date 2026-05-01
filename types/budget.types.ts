import type { CategoryKey } from '@/constants/categories';

export interface BudgetCategory {
  category: CategoryKey;
  budget: number;
  spent: number;
}

export interface Budget {
  id: string;
  user_id: string;
  period_start: string;
  period_end: string;
  limit_amount: number;
  categories: BudgetCategory[];
}

export type BudgetDraft = Omit<Budget, 'id' | 'user_id'>;
