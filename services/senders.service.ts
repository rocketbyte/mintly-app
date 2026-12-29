import { apiClient, type RequestOptions } from '@/lib/api-client';

/**
 * One watched bank sender. Only email from watched senders is analyzed for
 * transactions by the backend; an empty list means nothing is analyzed.
 */
export interface WatchedSender {
  id: string;
  value: string;
  kind: 'address' | 'domain';
  source: 'manual' | 'backfill' | 'onboarding';
  createdAt: string;
}

export async function getSenders(options?: RequestOptions): Promise<WatchedSender[]> {
  const { senders } = await apiClient.get<{ senders: WatchedSender[] }>('/senders', options);
  return senders;
}

/**
 * Adds a sender (full address or domain). The server normalizes the value and
 * re-adding an existing one is idempotent. Rejects with status 400 when the
 * value is neither an address nor a domain.
 */
export async function addSender(
  value: string,
  source?: 'manual' | 'onboarding',
): Promise<WatchedSender> {
  const { sender } = await apiClient.post<{ sender: WatchedSender }>(
    '/senders',
    source ? { value, source } : { value },
  );
  return sender;
}

export async function removeSender(id: string): Promise<void> {
  await apiClient.del<{ message: string }>(`/senders/${id}`);
}
