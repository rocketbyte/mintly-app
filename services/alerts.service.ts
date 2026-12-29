import { apiClient, type RequestOptions } from '@/lib/api-client';
import type { Alert } from '@/types';

export async function getAlerts(options?: RequestOptions): Promise<Alert[]> {
  const { alerts } = await apiClient.get<{ alerts: Alert[] }>('/alerts', options);
  return alerts;
}

export async function markAlertRead(id: string): Promise<Alert> {
  const { alert } = await apiClient.patch<{ alert: Alert }>(`/alerts/${id}/read`, {});
  return alert;
}
