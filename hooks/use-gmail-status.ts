import { useQuery } from '@tanstack/react-query';
import { getMyGmailStatus } from '@/services';
import { gmailKeys } from '@/lib/query-keys';
import { useSessionReady } from '@/hooks/use-me';
import { useWalletContext } from '@/hooks/use-wallets';
import type { GmailAccountStatus } from '@/types';

/**
 * Gmail link status for the signed-in user. Resolves to `null` when no account
 * is linked (the service maps the API's 404 to null).
 */
export function useGmailStatus() {
  const ready = useSessionReady();
  // A member looks at someone else's wallet, which their own mail has no part in.
  const { isReadOnly } = useWalletContext();
  return useQuery<GmailAccountStatus | null>({
    queryKey: gmailKeys.statusMe(),
    queryFn: ({ signal }) => getMyGmailStatus({ signal }),
    enabled: ready && !isReadOnly,
  });
}
