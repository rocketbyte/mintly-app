# Tasks — dashboard-category-breakdown-by-period

## Implementation
- [x] `useDashboardData`: add `categoryBreakdown` (CategorySpend[]) derived from the period's `dashboardTransactions` — expenses grouped by canonical category, sorted by spend desc. Keep `topCategories` (budget) for the Budget glance.
- [x] `CategoriesDonut`: take `categoryBreakdown` + a `periodLabel`; render the donut from the period breakdown with the period's total spend in the centre; header shows the period label (drop the hardcoded "April").
- [x] Make the legend a scrollable list of all categories (dot + label + % share + amount), `nestedScrollEnabled`, capped height.
- [x] Empty state when the period has no spending.

## Verification
- [ ] Manual: change the period (This week / Last month / Year to date) — the donut and legend amounts update to that period.
- [ ] Manual: with many categories, the legend scrolls and every category's amount is reachable.
- [ ] Manual: the card header shows the selected period, never a hardcoded "April".
- [ ] Manual: a period with no expenses shows the empty state, not a broken chart.
