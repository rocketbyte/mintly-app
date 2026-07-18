import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMe } from '@/services';
import { meKeys } from '@/lib/query-keys';
import type { AlertPreferences, Me } from '@/types';
import { useMe } from './use-me';

/** All alert kinds default on when the account has no stored preference. */
const ALL_ON: AlertPreferences = {
  overBudget: true,
  largeTransaction: true,
  lowBalance: true,
  weeklySummary: true,
};

/**
 * The account's resolved alert preferences from `/me`. Falls back to all-on
 * while `/me` is loading or when the backend omits the object (older servers),
 * so the switches render on by default.
 */
export function useAlertPreferences(): AlertPreferences {
  const stored = useMe().data?.alertPreferences;
  return { ...ALL_ON, ...(stored ?? {}) };
}

/**
 * Flip a single alert preference. Updates the `/me` cache immediately (the
 * switch moves at once), persists a one-key patch via `PATCH /me`, and writes
 * the server's fresh record back. On failure the cache reverts to its previous
 * value, snapping the switch back. Mirrors `useUpdateTheme`.
 */
export function useUpdateAlertPreference() {
  const queryClient = useQueryClient();

  return useMutation<Me, Error, Partial<AlertPreferences>, { previous?: Me }>({
    mutationFn: (patch) => updateMe({ alertPreferences: patch }),
    onMutate: (patch) => {
      const previous = queryClient.getQueryData<Me>(meKeys.me);
      if (previous) {
        queryClient.setQueryData<Me>(meKeys.me, {
          ...previous,
          alertPreferences: { ...ALL_ON, ...(previous.alertPreferences ?? {}), ...patch },
        });
      }
      return { previous };
    },
    onError: (_err, _patch, context) => {
      if (context?.previous) queryClient.setQueryData<Me>(meKeys.me, context.previous);
    },
    onSuccess: (me) => {
      queryClient.setQueryData<Me>(meKeys.me, (prev) => (prev ? { ...prev, ...me } : me));
    },
  });
}
