# Tasks — explain-dashboard-spend-stats

## Implementation
- [x] Extract a generic `InfoSheet` (content-based: `{ title, body } | null`) from `TransactionOptionInfoSheet`; refactor the option sheet to delegate to it.
- [x] `constants/dashboard-stat-explanations.ts`: `DashboardStatKey` (`projected | dailyAvg | fixed`) + advisor-tone `{ title, body }` with formulas.
- [x] `MobileDashboard` BudgetHero: make each stat a Pressable with an info icon; open `InfoSheet` with the matching content (available on every tap).

## Verification
- [ ] Manual: tapping each of Projected / Daily avg / Fixed opens its explanation; re-tap works.
