# Tasks — add-spending-pace-projection

## Implementation
- [x] `SpendingPace` type (+ status union); `getSpendingPace(period)` service; `spendingPaceKeys`; `useSpendingPace(period)` TanStack hook.
- [x] `use-dashboard-data`: expose `dailyAvg`, `projectedExpenses`, `paceStatus` from the pace query.
- [x] `MobileDashboard` card: PROJECTED replaces REMAINING; DAILY AVG coloured by status (status→colour helper, amber added).

## Verification
- [ ] Manual: over-pace shows red daily avg + projected; under shows green; no budget neutral.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy.
- [ ] Archive both change folders the same day.
