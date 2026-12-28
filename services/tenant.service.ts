import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { Tenant, TenantUpdate } from '@/types';

export async function getTenant(options?: RequestOptions): Promise<Tenant> {
  const { tenant } = await apiClient.get<{ tenant: Tenant }>('/tenants/me', options);
  return tenant;
}

/** Owner-only. */
export async function updateTenant(updates: TenantUpdate): Promise<Tenant> {
  const { tenant } = await apiClient.patch<{ tenant: Tenant }>('/tenants/me', updates);
  return tenant;
}
