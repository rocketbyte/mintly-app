import { QueryClient } from '@tanstack/react-query';
import { isTemporary } from '@/lib/api-error';

/** How long data is shown without asking for it again. A write marks it old at once. */
export const FRESH_MS = 60_000;

/**
 * Single app-wide TanStack Query client. Lives in its own module so both the
 * React provider (`app/_layout.tsx`) and non-React code (e.g. the auth slice on
 * sign-out) can reference the same instance.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: FRESH_MS,
      retry: (count, error) => count < 1 && isTemporary(error),
      refetchOnWindowFocus: false,
    },
  },
});
