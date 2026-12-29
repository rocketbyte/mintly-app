import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAlerts, markAlertRead } from '@/services';
import { alertKeys, insightsKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import type { Alert } from '@/types';

export function useAlerts() {
  const ready = useSessionReady();
  return useQuery<Alert[]>({
    queryKey: alertKeys.all,
    queryFn: ({ signal }) => getAlerts({ signal }),
    enabled: ready,
  });
}

/** Marks alerts read at once, and puts back those the server did not accept. */
export function useMarkAlertsRead() {
  const qc = useQueryClient();
  return useMutation<void, Error, string[], { previous?: Alert[] }>({
    mutationFn: async (ids) => {
      const results = await Promise.allSettled(ids.map(markAlertRead));
      const failed = results.find((result) => result.status === 'rejected');
      if (failed) throw failed.reason;
    },
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: alertKeys.all });
      const previous = qc.getQueryData<Alert[]>(alertKeys.all);
      qc.setQueryData<Alert[]>(alertKeys.all, (alerts) =>
        alerts?.map((alert) => (ids.includes(alert.id) ? { ...alert, read: true } : alert)),
      );
      return { previous };
    },
    onError: (_error, _ids, context) => qc.setQueryData(alertKeys.all, context?.previous),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: alertKeys.all });
      void qc.invalidateQueries({ queryKey: insightsKeys.all });
    },
  });
}
