import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAlerts, markAlertRead } from '@/services';
import { alertKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { Alert } from '@/types';

/** The alerts query object — exposes load/settle state for the launch gate. */
export function useAlertsQuery() {
  const ready = useSessionReady();
  return useQuery<Alert[]>({
    queryKey: alertKeys.all,
    queryFn: getAlerts,
    enabled: ready,
    staleTime: 30_000,
  });
}

/** The caller's alerts. Empty array until loaded so callers can read it directly. */
export function useAlerts(): Alert[] {
  return useAlertsQuery().data ?? [];
}

/** Marks an alert read, flipping the flag optimistically in the alerts cache. */
export function useMarkAlertRead() {
  const qc = useQueryClient();
  return useMutation<Alert, Error, string, { prev?: Alert[] }>({
    mutationFn: (id) => markAlertRead(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: alertKeys.all });
      const prev = qc.getQueryData<Alert[]>(alertKeys.all);
      qc.setQueryData<Alert[]>(alertKeys.all, (alerts) =>
        alerts?.map((a) => (a.id === id ? { ...a, read: true } : a)),
      );
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(alertKeys.all, ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: alertKeys.all }),
  });
}
