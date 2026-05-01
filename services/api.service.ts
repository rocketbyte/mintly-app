import { apiClient } from '../lib/api-client';
import { Transaction, Budget, Alert, PendingTransaction, UserProfile } from '../types';

// ── Tenant ────────────────────────────────────────────────────────────────────

export async function getTenant(): Promise<UserProfile> {
  const { tenant } = await apiClient.get<{ tenant: UserProfile }>('/tenants/me');
  return tenant;
}

export async function upsertTenant(profile: Omit<UserProfile, 'id'>): Promise<UserProfile> {
  const { tenant } = await apiClient.post<{ tenant: UserProfile }>('/tenants', profile);
  return tenant;
}

export async function updateTenant(updates: Partial<UserProfile>): Promise<UserProfile> {
  const { tenant } = await apiClient.patch<{ tenant: UserProfile }>('/tenants/me', updates);
  return tenant;
}

// ── Transactions ──────────────────────────────────────────────────────────────

export interface TransactionQuery {
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export async function getTransactions(params?: TransactionQuery): Promise<{ transactions: Transaction[]; total: number }> {
  const q = new URLSearchParams();
  if (params?.category && params.category !== 'all') q.set('category', params.category);
  if (params?.search) q.set('search', params.search);
  if (params?.startDate) q.set('startDate', params.startDate);
  if (params?.endDate) q.set('endDate', params.endDate);
  if (params?.limit != null) q.set('limit', String(params.limit));
  if (params?.offset != null) q.set('offset', String(params.offset));

  const qs = q.toString();
  const { transactions, pagination } = await apiClient.get<{ transactions: Transaction[]; pagination: { total: number } }>(
    `/transactions${qs ? `?${qs}` : ''}`
  );
  return { transactions, total: pagination.total };
}

export async function createTransaction(tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>): Promise<Transaction> {
  const { transaction } = await apiClient.post<{ transaction: Transaction }>('/transactions', tx);
  return transaction;
}

export async function updateTransaction(id: string, updates: Partial<Omit<Transaction, 'id' | 'user_id' | 'created_at'>>): Promise<Transaction> {
  const { transaction } = await apiClient.patch<{ transaction: Transaction }>(`/transactions/${id}`, updates);
  return transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  await apiClient.del<void>(`/transactions/${id}`);
}

// ── Budget ────────────────────────────────────────────────────────────────────

export async function getCurrentBudget(): Promise<Budget | null> {
  const { budget } = await apiClient.get<{ budget: Budget | null }>('/budgets/current');
  return budget;
}

export async function upsertBudget(budget: Omit<Budget, 'id' | 'user_id'>): Promise<Budget> {
  const { budget: saved } = await apiClient.post<{ budget: Budget }>('/budgets', budget);
  return saved;
}

export async function updateBudget(id: string, updates: Partial<Omit<Budget, 'id' | 'user_id'>>): Promise<Budget> {
  const { budget } = await apiClient.patch<{ budget: Budget }>(`/budgets/${id}`, updates);
  return budget;
}

// ── Alerts ────────────────────────────────────────────────────────────────────

export async function getAlerts(): Promise<Alert[]> {
  const { alerts } = await apiClient.get<{ alerts: Alert[] }>('/alerts');
  return alerts;
}

export async function markAlertRead(id: string): Promise<Alert> {
  const { alert } = await apiClient.patch<{ alert: Alert }>(`/alerts/${id}/read`, {});
  return alert;
}

// ── Pending ───────────────────────────────────────────────────────────────────

export async function getPending(): Promise<PendingTransaction[]> {
  const { pending } = await apiClient.get<{ pending: PendingTransaction[] }>('/pending');
  return pending;
}

export async function approvePending(id: string): Promise<Transaction> {
  const { transaction } = await apiClient.post<{ transaction: Transaction }>(`/pending/${id}/approve`, {});
  return transaction;
}

export async function rejectPending(id: string): Promise<void> {
  await apiClient.del<void>(`/pending/${id}`);
}
