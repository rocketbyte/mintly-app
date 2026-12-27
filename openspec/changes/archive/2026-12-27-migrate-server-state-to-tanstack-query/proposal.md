# migrate-server-state-to-tanstack-query

## Why
Server data is fetched and cached three different ways today, and the
inconsistency leaks into the UX:

1. **Zustand slices** imperatively fetch and hold server data — `transactions`,
   `balance`, `dashboardTransactions`, `alerts`, `supportedCategories`, plus
   `me`/`user`. The auth slice hand-orchestrates the post-login fetch order.
2. **TanStack Query** already owns one slice of server state — the budget
   (`useBudget`) — and the dashboard glance reads it through that cache.
3. **Ad-hoc `useState`/`useEffect`** hooks fetch the rest — daily/monthly
   analysis (`use-latest-analysis`, `use-latest-monthly-analysis`), the analysis
   detail screen, and Gmail link status (inline in `LinkGmailCard`).

Because these layers don't share a cache, the same datum can disagree between
screens: editing a transaction updates the list but not the dashboard balance or
the budget's spent totals until a manual refetch; the analysis hooks each refetch
on every mount with no dedup; nothing revalidates on reconnect. There is no
single source of truth for any server resource, which is exactly what the
"information shown is consistent across pages" requirement needs.

This change makes **TanStack Query the single owner of all server state**, with
Zustand reduced to genuinely client-only state (auth session, theme, chat
streaming UI, the selected dashboard period). One cache entry per resource means
a mutation on any screen is reflected everywhere through targeted invalidation,
requests are deduped and revalidated automatically, and loading/error states are
uniform.

## What changes
- `state-management`: MODIFIED — the store no longer holds server data. Server
  resources are read through TanStack Query hooks backed by a shared query-key
  registry; mutations update the cache and invalidate dependents. Zustand keeps
  only `AuthSlice` (session), `UiSlice` (theme), `ChatSlice` (streaming + history),
  and the selected dashboard period.
- `app-bootstrap`: MODIFIED — the auth listener installs the token provider and
  flips `authStatus`; it no longer fans out domain fetches. Data loads
  declaratively via query `enabled` gates. The first-sight tenant-provisioning
  race is preserved by making `useTenant` (and all domain queries) dependent on a
  successful `/me` query, so `/me` still runs alone first. Sign-out clears the
  query cache instead of resetting individual slices.

## Impacted capabilities
- `state-management` (MODIFIED)
- `app-bootstrap` (MODIFIED)

## Out of scope
- Backend/API contract changes — this is a client-internal refactor; every
  service function and endpoint stays the same.
- Persisting the query cache to disk (offline-first). Caching stays in-memory for
  this change.
- Moving chat message history or the theme flag out of Zustand — those are
  client state and stay.
- Visual redesign of any screen; behavior and layout are unchanged.

## Cross-repo
None. Frontend-only; no paired backend change.
