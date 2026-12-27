# Tasks — add-pull-to-refresh

## Reusable pieces
- [ ] `hooks/use-refresh.ts`: `useRefresh()` → `{ refreshing, onRefresh }` that
      awaits `queryClient.refetchQueries({ type: 'active' })`, clearing state in a
      `finally`.
- [ ] `components/AppRefreshControl.tsx`: `useRefreshControl()` (themed
      `RefreshControl`) and `RefreshableScrollView` (default scroll container).

## Wire into existing screens
- [ ] `components/dashboard/MobileDashboard.tsx`: ScrollView → refresh control.
- [ ] `app/(tabs)/alerts.tsx`: ScrollView → refresh control.
- [ ] `app/(tabs)/budget.tsx`: ScrollView → refresh control.
- [ ] `app/(tabs)/transactions.tsx`: SectionList `refreshControl={useRefreshControl()}`.
- [ ] `app/analysis/[id].tsx`: ScrollView → refresh control.

## Verification
- [ ] Pull each screen down → themed spinner + "Refreshing…" → data updates.
- [ ] Kill the network and pull → spinner clears (no infinite spin).
- [ ] Web: screens still scroll, no control, no error.
- [ ] New-screen check: a scaffold using `RefreshableScrollView` refreshes with no
      extra code.

## Archive
- [ ] After verifying on a device, archive into `specs/pull-to-refresh/`.
