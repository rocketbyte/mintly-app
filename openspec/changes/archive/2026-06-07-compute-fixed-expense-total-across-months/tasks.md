# Tasks — compute-fixed-expense-total-across-months

## Implementation
- [x] Remove `fixedExpenses` from the `Balance` type; add a `FixedExpensesSummary { total }` type.
- [x] `transactions.service.ts`: add `getFixedExpensesSummary()` hitting `GET /transactions/fixed-expenses`.
- [x] Add a `fixedExpenseKeys` query-key factory and a `useFixedExpensesSummary()` TanStack Query hook (own cache entry, period-independent).
- [x] `use-dashboard-data`: source `fixedExpenses` from `useFixedExpensesSummary().data?.total` instead of the balance query.
- [x] Invalidate `fixedExpenseKeys.all` in `invalidateTransactionDependents` so the stat refreshes after marking/unmarking fixed.

## Tests / Verification
- [ ] Manual: dashboard FIXED stat matches `GET /transactions/fixed-expenses`.
- [ ] Manual: switching the dashboard period leaves the FIXED stat unchanged.
- [ ] Manual: marking a transaction fixed updates the FIXED stat after invalidation.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy (needs the new endpoint).
- [ ] Archive both change folders the same day once verified.
