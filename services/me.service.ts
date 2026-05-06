import { apiClient } from '@/lib/api-client';
import type { Me } from '@/types';

export async function getMe(): Promise<Me> {
  const { user } = await apiClient.get<{ user: Me }>('/me');
  return user;
}
