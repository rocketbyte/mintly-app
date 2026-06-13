import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMe } from '@/services';
import { meKeys } from '@/lib/query-keys';
import { useAppStore } from '@/store';
import type { Language } from '@/lib/i18n';
import type { Me } from '@/types';
import { useMe } from './use-me';

/**
 * Apply the saved per-account language to the store once `/me` resolves.
 * Until then the store holds the device-locale default (set in `ui.slice`), so
 * a new account with no saved preference keeps the device language. Mounted
 * once near the app root.
 */
export function useSyncLanguage(): void {
  const saved = useMe().data?.language;
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  useEffect(() => {
    if (saved && saved !== language) setLanguage(saved);
    // Only react to the server value changing — the store value is downstream
    // of it, so depending on `language` here would fight optimistic updates.
  }, [saved]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Change the UI language. Updates the store immediately (instant re-render),
 * persists to the account via `PATCH /me`, and writes the returned record into
 * the `/me` cache. On failure the store reverts to the previous language.
 */
export function useUpdateLanguage() {
  const queryClient = useQueryClient();
  const setLanguage = useAppStore((s) => s.setLanguage);

  return useMutation<Me, Error, Language, { previous: Language }>({
    mutationFn: (language) => updateMe({ language }),
    onMutate: (language) => {
      const previous = useAppStore.getState().language;
      setLanguage(language); // optimistic — UI switches instantly
      return { previous };
    },
    onError: (_err, _language, context) => {
      if (context) setLanguage(context.previous);
    },
    onSuccess: (me) => {
      queryClient.setQueryData<Me>(meKeys.me, (prev) => (prev ? { ...prev, ...me } : me));
    },
  });
}
