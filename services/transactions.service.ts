import { apiClient } from '@/lib/api-client';
import type {
  Balance,
  FixedExpensesSummary,
  SpendingPace,
  SupportedCategory,
  Transaction,
  TransactionDraft,
  TransactionUpdate,
} from '@/types';
import type { DatePeriod } from '@/lib/period';

export interface TransactionQuery {
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  isFixedExpense?: boolean;
  isRecurrent?: boolean;
  limit?: number;
  offset?: number;
}

export interface TransactionPage {
  transactions: Transaction[];
  total: number;
}

export async function getTransactions(params?: TransactionQuery): Promise<TransactionPage> {
  const search = new URLSearchParams();
  if (params?.category && params.category !== 'all') search.set('category', params.category);
  if (params?.search) search.set('search', params.search);
  if (params?.startDate) search.set('startDate', params.startDate);
  if (params?.endDate) search.set('endDate', params.endDate);
  if (params?.isFixedExpense != null) search.set('isFixedExpense', String(params.isFixedExpense));
  if (params?.isRecurrent != null) search.set('isRecurrent', String(params.isRecurrent));
  if (params?.limit != null) search.set('limit', String(params.limit));
  if (params?.offset != null) search.set('offset', String(params.offset));

  const qs = search.toString();
  const { transactions, pagination } = await apiClient.get<{
    transactions: Transaction[];
    pagination: { total: number };
  }>(`/transactions${qs ? `?${qs}` : ''}`);

  return { transactions, total: pagination.total };
}

export async function createTransaction(draft: TransactionDraft): Promise<Transaction> {
  const { transaction } = await apiClient.post<{ transaction: Transaction }>('/transactions', draft);
  return transaction;
}

export async function updateTransaction(
  id: string,
  updates: TransactionUpdate
): Promise<Transaction> {
  const { transaction } = await apiClient.patch<{ transaction: Transaction }>(
    `/transactions/${id}`,
    updates
  );
  return transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  await apiClient.del<void>(`/transactions/${id}`);
}

export async function getSupportedCategories(): Promise<SupportedCategory[]> {
  const { categories } = await apiClient.get<{ categories: SupportedCategory[] }>(
    '/transactions/categories'
  );
  return categories;
}

/** Recurring fixed-expense summary — rolling previous+current month total. */
export async function getFixedExpensesSummary(): Promise<FixedExpensesSummary> {
  return apiClient.get<FixedExpensesSummary>('/transactions/fixed-expenses');
}

/** Spending pace (projected spend + status) for a period. */
export async function getSpendingPace(period?: Partial<DatePeriod>): Promise<SpendingPace> {
  const search = new URLSearchParams();
  if (period?.startDate) search.set('startDate', period.startDate);
  if (period?.endDate) search.set('endDate', period.endDate);
  const qs = search.toString();
  return apiClient.get<SpendingPace>(`/transactions/spending-pace${qs ? `?${qs}` : ''}`);
}

export async function getBalance(period?: Partial<DatePeriod>): Promise<Balance> {
  const search = new URLSearchParams();
  if (period?.startDate) search.set('startDate', period.startDate);
  if (period?.endDate) search.set('endDate', period.endDate);
  const qs = search.toString();
  return apiClient.get<Balance>(`/transactions/balance${qs ? `?${qs}` : ''}`);
}
