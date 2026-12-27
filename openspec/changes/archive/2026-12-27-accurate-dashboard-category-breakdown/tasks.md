# Tasks — accurate-dashboard-category-breakdown (consumer / mintly-app)

## Implementation
- [x] Add `byCategory` to the `Balance` type.
- [x] `useDashboardData`: derive `categoryBreakdown` from `balance.byCategory` (fold synonyms to canonical keys, sort desc); fall back to summing period transactions only while the balance is still loading.

## Verification
- [ ] Manual: the donut total equals the "spent" card for every period (no 102-vs-105 drift).
- [ ] Manual: changing the period updates both together.
- [ ] Manual: a period with many transactions shows a complete breakdown matching the card.

## Cross-repo handoff
- [ ] Land after the mywallet producer deploy (balance returns `byCategory`).
- [ ] Archive both change folders the same day once verified.
