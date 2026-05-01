import { apiClient } from '@/lib/api-client';
import type { UserProfile, UserProfileDraft } from '@/types';

export async function getTenant(): Promise<UserProfile> {
  const { tenant } = await apiClient.get<{ tenant: UserProfile }>('/tenants/me');
  return tenant;
}

export async function upsertTenant(profile: UserProfileDraft): Promise<UserProfile> {
  const { tenant } = await apiClient.post<{ tenant: UserProfile }>('/tenants', profile);
  return tenant;
}

export async function updateTenant(updates: Partial<UserProfile>): Promise<UserProfile> {
  const { tenant } = await apiClient.patch<{ tenant: UserProfile }>('/tenants/me', updates);
  return tenant;
}
