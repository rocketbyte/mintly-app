# Tasks — remove-frontend-dummy-data

## Implementation
- [x] `hooks/use-dashboard-data.ts`: drop `DEFAULT_BUDGET_LIMIT` (budget cap falls back to 0, not 3800); compute `daysElapsed`/`daysLeft` from the real current-month calendar instead of the hardcoded 18/12; daily average divides by real days elapsed.
- [x] `components/dashboard/MobileDashboard.tsx`: remove the fabricated `PACE: '+4%'` stat from the budget hero.
- [x] `app/(tabs)/index.web.tsx`: remove the fabricated `'+4% vs March'` sub from the daily-avg stat (now shows real days-left).

## Tests
- [ ] Dashboard test: with no budget and no transactions, `budgetLimit`, `remaining`, `pct`, and `dailyAvg` are all 0.
- [ ] Dashboard test: `daysLeft` matches the real days remaining in the current month, not 12.
