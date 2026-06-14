import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unlinkMyGmail } from '@/services';
import { gmailKeys } from '@/lib/query-keys';

/**
 * Disconnects the signed-in user's own Gmail account (stops the backend sync
 * workflow). On success it invalidates the cached Gmail status so the UI flips
 * back to the unconnected state and the dashboard's "Connect Gmail" card
 * reappears.
 */
export function useUnlinkGmail() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationFn: () => unlinkMyGmail(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: gmailKeys.all });
    },
  });
}
