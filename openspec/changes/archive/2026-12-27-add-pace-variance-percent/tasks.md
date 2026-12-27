# Tasks — add-pace-variance-percent

## Implementation
- [x] `SpendingPace` type: add `variancePct: number | null`.
- [x] `use-dashboard-data`: expose `paceVariancePct`.
- [x] `MobileDashboard`: show a signed `+N%`/`−N%`/`0%` tag in the card header under "Nd left", coloured like the daily-average value; hidden when null.

## Verification
- [ ] Manual: over-pace shows "+N%" red; under shows "−N%" green; no budget hides it.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy.
- [ ] Archive both change folders the same day.
