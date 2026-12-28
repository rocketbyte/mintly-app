import { useEffect, useRef } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useGmailStatus } from '@/hooks/use-gmail-status';
import { getAuthClient } from '@/lib/firebase';
import { gmailKeys } from '@/lib/query-keys';
import { startEmailConnect, unlinkMyGmail } from '@/services';

const GOOGLE = 'google.com';

/** The Gmail address of someone who signed in with Google; null for the others. */
export function googleAddress(): string | null {
  const user = getAuthClient().currentUser;
  return user?.providerData.find((provider) => provider.providerId === GOOGLE)?.email ?? null;
}

/** Opens Google's permission page for an address, and looks again when the user comes back. */
export function useConnectGmail() {
  const { refetch } = useGmailStatus();
  const isAway = useRef(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || !isAway.current) return;
      isAway.current = false;
      void refetch();
    });
    return () => subscription.remove();
  }, [refetch]);

  return useMutation({
    mutationFn: async (email: string) => {
      const { authUrl } = await startEmailConnect(email, 'gmail');
      isAway.current = true;
      if (Platform.OS === 'web') window.open(authUrl, '_blank', 'noopener,noreferrer');
      else await Linking.openURL(authUrl);
    },
  });
}

/** Stops reading the linked mail. */
export function useDisconnectGmail() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationFn: () => unlinkMyGmail(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gmailKeys.all }),
  });
}
