# Tasks — show-max-daily-average-in-info

## Implementation
- [x] `use-dashboard-data`: expose `maxDailyAverage` (= pace `expectedDailyAverage`).
- [x] `InfoSheet`/`InfoContent`: support an optional `footer` line rendered as a highlighted callout.
- [x] `MobileDashboard`: when opening the Daily-avg sheet, append a dynamic footer with the max daily average (omit when no budget).

## Verification
- [ ] Manual: with a budget, the Daily-avg sheet ends with the max-daily target; with no budget, the line is absent.
