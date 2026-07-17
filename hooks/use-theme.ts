import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMe } from '@/services';
import { meKeys } from '@/lib/query-keys';
import { useAppStore } from '@/store';
import type { Me, Theme } from '@/types';
import { useMe } from './use-me';

/**
 * Apply the saved per-account theme to the store once `/me` resolves. Until
 * then the store holds the light default (set in `ui.slice`), so a new account
 * with no saved preference renders light — the dark switch defaults off. The
 * saved value, not the OS scheme, is authoritative. Mounted once near the app
 * root.
 */
export function useSyncTheme(): void {
  const saved = useMe().data?.theme;
  const setDark = useAppStore((s) => s.setDark);

  useEffect(() => {
    if (saved) setDark(saved === 'dark');
    // Only react to the server value changing — the store `isDark` is downstream
    // of it, so depending on it here would fight optimistic updates.
  }, [saved]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Set the UI theme to an explicit value. Applies to the store immediately
 * (instant re-render), persists to the account via `PATCH /me`, and writes the
 * returned record into the `/me` cache. On failure the store reverts to the
 * previous theme.
 *
 * The target is passed as the mutation variable rather than derived from the
 * current store value, because React Query runs `onMutate` before `mutationFn`;
 * deriving inside `mutationFn` would read the already-flipped state and persist
 * the opposite theme.
 */
export function useUpdateTheme() {
  const queryClient = useQueryClient();
  const setDark = useAppStore((s) => s.setDark);

  return useMutation<Me, Error, Theme, { previous: boolean }>({
    mutationFn: (theme) => updateMe({ theme }),
    onMutate: (theme) => {
      const previous = useAppStore.getState().isDark;
      setDark(theme === 'dark'); // optimistic — UI switches instantly
      return { previous };
    },
    onError: (_err, _theme, context) => {
      if (context) setDark(context.previous);
    },
    onSuccess: (me) => {
      queryClient.setQueryData<Me>(meKeys.me, (prev) => (prev ? { ...prev, ...me } : me));
    },
  });
}
