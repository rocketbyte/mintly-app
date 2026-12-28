import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { Budget, BudgetDraft } from '@/types';

export async function getCurrentBudget(options?: RequestOptions): Promise<Budget | null> {
  const { budget } = await apiClient.get<{ budget: Budget | null }>('/budgets/current', options);
  return budget;
}

export async function upsertBudget(draft: BudgetDraft): Promise<Budget> {
  const { budget } = await apiClient.post<{ budget: Budget }>('/budgets', draft);
  return budget;
}

export async function updateBudget(id: string, updates: Partial<BudgetDraft>): Promise<Budget> {
  const { budget } = await apiClient.patch<{ budget: Budget }>(`/budgets/${id}`, updates);
  return budget;
}
