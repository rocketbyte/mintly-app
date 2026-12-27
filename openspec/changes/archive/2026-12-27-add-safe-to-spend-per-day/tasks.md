# Tasks — add-safe-to-spend-per-day

## Implementation
- [x] `SpendingPace` type + `use-dashboard-data`: expose `safeToSpendPerDay`.
- [x] Daily-avg info-sheet footer: go-forward guidance from `safeToSpendPerDay` ("spend up to $X/day for the rest of the month"); "budget used up" when 0; omitted when null.

## Verification
- [ ] Manual: with budget remaining, the sheet shows the per-day safe amount; when overspent, the used-up message; no budget hides the line.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy.
- [ ] Archive both change folders the same day.
