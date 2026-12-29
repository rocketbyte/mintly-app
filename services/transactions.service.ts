import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { DatePeriod } from '@/lib/period';
import type { PaidWith, TransactionSort, TransactionTypeFilter } from '@/lib/transaction-filters';
import type {
  Transaction,
  TransactionDraft,
  TransactionTotals,
  TransactionUpdate,
} from '@/types';

export interface TransactionQuery extends Partial<DatePeriod> {
  type?: TransactionTypeFilter;
  category?: string[];
  search?: string;
  minAmount?: number;
  maxAmount?: number;
  creditCardId?: string;
  paidWith?: PaidWith;
  currency?: string;
  needsReview?: boolean;
  isFixedExpense?: boolean;
  isRecurrent?: boolean;
  sort?: TransactionSort;
  limit?: number;
  offset?: number;
}

export interface TransactionPage {
  transactions: Transaction[];
  total: number;
  /** Of everything that matches, one entry per currency; null from an older server. */
  totals: TransactionTotals[] | null;
}

export async function getTransactions(query: TransactionQuery = {}, options?: RequestOptions): Promise<TransactionPage> {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) search.set(name, String(value));
  }
  const text = search.toString();
  const { transactions, pagination, totals } = await apiClient.get<{
    transactions: Transaction[];
    pagination: { total: number };
    totals?: TransactionTotals[];
  }>(`/transactions${text ? `?${text}` : ''}`, options);

  return { transactions, total: pagination.total, totals: totals ?? null };
}

export async function getTransaction(id: string, options?: RequestOptions): Promise<Transaction> {
  const { transaction } = await apiClient.get<{ transaction: Transaction }>(`/transactions/${id}`, options);
  return transaction;
}

export async function createTransaction(draft: TransactionDraft): Promise<Transaction> {
  const { transaction } = await apiClient.post<{ transaction: Transaction }>('/transactions', draft);
  return transaction;
}

export async function updateTransaction(id: string, updates: TransactionUpdate): Promise<Transaction> {
  const { transaction } = await apiClient.patch<{ transaction: Transaction }>(`/transactions/${id}`, updates);
  return transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  await apiClient.del<void>(`/transactions/${id}`);
}
