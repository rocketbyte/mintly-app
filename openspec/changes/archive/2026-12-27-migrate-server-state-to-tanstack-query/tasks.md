# Tasks — migrate-server-state-to-tanstack-query

## Foundation
- [x] Add `lib/query-keys.ts` with hierarchical key factories for every server resource.
- [x] Add `useSessionReady()` (authStatus === Authenticated && `useMe` success) as the shared `enabled` gate.

## Query/mutation hooks
- [x] `hooks/use-me.ts`: `useMe`, `useTenant` (dependent), and `useIsAdmin/useIsGuest/useUserRole` derived from `useMe`.
- [x] `hooks/use-transactions.ts`: `useTransactions` (infinite), `useSupportedCategories`, `useCreateTransaction`, `useUpdateTransaction`, `useDeleteTransaction` (optimistic + invalidation).
- [x] `hooks/use-balance.ts`: `useBalance(period)`, `useDashboardTransactions(period)`; refetch-on-focus for dashboard staleness.
- [x] `hooks/use-alerts.ts`: `useAlerts`, `useMarkAlertRead` (optimistic).
- [x] `hooks/use-gmail-status.ts`: `useGmailStatus`.
- [x] Analysis: `use-latest-analysis.ts` / `use-latest-monthly-analysis.ts` rewritten as query-backed (same contract); `hooks/use-analysis.ts` adds `useAnalysisById`. Runner hooks kept (single-flight poll) and now reconcile via the cache.
- [x] Keep `useBudget`; re-home its keys into the registry.

## Wire consumers
- [x] `auth.slice.ts`: listener installs token provider + sets `authStatus`; drop domain fan-out; sign-out → `queryClient.clear()` + reset chat. (`_layout.tsx` already only calls `bootstrapAuth`.)
- [x] `use-dashboard-data.ts`: read balance/transactions/budget from queries; period stays in store (moved to `UiSlice`).
- [x] `transactions.tsx`: list via `useTransactions`; menu actions via mutation hooks; categories via `useSupportedCategories`.
- [x] `MobileDashboard.tsx` / `index.web.tsx`: analysis + role + displayName via hooks.
- [x] `alerts.tsx` + tabs `_layout.tsx`: `useAlerts` + `useMarkAlertRead`.
- [x] `budget.tsx`: profile via `useTenant`; keep `useBudget`/`useSaveBudget`.
- [x] `analysis/[id].tsx`: `useAnalysisById` + regenerate writes back to the cache.
- [x] `LinkGmailCard.tsx`: `useGmailStatus`.
- [x] `HeaderMenu.tsx`: email via `useMe`.
- [x] `chat.slice.ts`: auto-log via create-transaction service + invalidate via `queryClient`.

## Cleanup
- [x] Delete `transactions.slice.ts`, `alerts.slice.ts`, `dashboard.slice.ts` and their `store/types.ts` interfaces; trim `store/index.ts`, `store/slices/index.ts`, `store/selectors.ts`; remove unused `store/utils.ts`.
- [x] `npx tsc --noEmit` clean.

## Verification
- [ ] Manual: edit a transaction → list, dashboard balance, and budget spent all update without a manual refresh.
- [ ] Manual: sign out / sign in as another user → no stale data.
- [ ] Manual: dashboard period switch refetches balance + recent transactions.
