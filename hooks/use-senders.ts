import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSenders, addSender, removeSender, type WatchedSender } from '@/services';
import { senderKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';

/** The tenant's watched bank senders (pre-populated by the backend backfill). */
export function useSenders() {
  const ready = useSessionReady();
  return useQuery<WatchedSender[]>({
    queryKey: senderKeys.list(),
    queryFn: ({ signal }) => getSenders({ signal }),
    enabled: ready,
  });
}

/**
 * Adds a sender (address or domain). On success the entry is merged into the
 * cached list (idempotent adds may return an entry that is already there).
 */
export function useAddSender(source?: 'manual' | 'onboarding') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (value: string) => addSender(value, source),
    onSuccess: (sender) => {
      queryClient.setQueryData<WatchedSender[]>(senderKeys.list(), (current) => {
        if (!current) return [sender];
        if (current.some((s) => s.id === sender.id)) return current;
        return [...current, sender].sort((a, b) => a.value.localeCompare(b.value));
      });
    },
  });
}

export function useRemoveSender() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeSender(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<WatchedSender[]>(senderKeys.list(), (current) =>
        current?.filter((s) => s.id !== id),
      );
    },
  });
}
