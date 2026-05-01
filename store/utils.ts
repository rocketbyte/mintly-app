import { apiClient } from '@/lib/api-client';

export function hasApiAccess(): boolean {
  return apiClient.hasAuth();
}
