import { apiClient } from '@/lib/api-client';
import type { PendingTransaction, Transaction } from '@/types';

export async function getPending(): Promise<PendingTransaction[]> {
  const { pending } = await apiClient.get<{ pending: PendingTransaction[] }>('/pending');
  return pending;
}

export async function approvePending(id: string): Promise<Transaction> {
  const { transaction } = await apiClient.post<{ transaction: Transaction }>(
    `/pending/${id}/approve`,
    {}
  );
  return transaction;
}

export async function rejectPending(id: string): Promise<void> {
  await apiClient.del<void>(`/pending/${id}`);
}
