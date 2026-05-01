import { apiClient } from '@/lib/api-client';
import type { Alert } from '@/types';

export async function getAlerts(): Promise<Alert[]> {
  const { alerts } = await apiClient.get<{ alerts: Alert[] }>('/alerts');
  return alerts;
}

export async function markAlertRead(id: string): Promise<Alert> {
  const { alert } = await apiClient.patch<{ alert: Alert }>(`/alerts/${id}/read`, {});
  return alert;
}
