# Tasks — exclude-fixed-from-daily-average

## Implementation
- [x] `Balance` type: add `variableExpenses: number`.
- [x] `use-dashboard-data`: source `dailyAvg` from `balance.variableExpenses / daysElapsed` instead of the all-in expense total.

## Verification
- [ ] Manual: with fixed expenses in the period, "Daily avg" drops to the variable-only figure.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy.
- [ ] Archive both change folders the same day.
