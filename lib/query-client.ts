import { QueryClient } from '@tanstack/react-query';

/**
 * Single app-wide TanStack Query client. Lives in its own module so both the
 * React provider (`app/_layout.tsx`) and non-React code (e.g. the auth slice on
 * sign-out) can reference the same instance.
 *
 * Conservative defaults: data is fresh for a short window, retried once, and
 * not refetched on web window focus (the app drives its own refreshes).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});
