# dashboard-category-breakdown-by-period

## Why
The dashboard's Categories card (donut + legend) was driven by the budget's
category list, not by the selected period. Two problems followed:

1. Changing the period filter did nothing to the card — it always showed the
   budget's per-category `spent`, regardless of whether the user picked This week,
   Last month, or Year to date. That contradicts the dashboard contract that the
   selected period drives the screen's aggregates.
2. Only the top five categories were rendered, with no way to see the rest, so a
   user couldn't review spending in every category.

The card header was also a hardcoded "April", unrelated to the chosen period.

## What changes
- `dashboard`: ADDED — the dashboard MUST show a per-category spending breakdown
  for the selected period, derived from that period's transactions (expenses
  grouped by category), so it updates whenever the period filter changes. The card
  header MUST reflect the selected period rather than a fixed month.
- `dashboard`: ADDED — the category list MUST make every category with spending
  reachable (e.g. a scrollable list), not just a fixed top few, each showing the
  category and its amount. The donut centre MUST show the period's total spend.

## Impacted capabilities
- `dashboard` (ADDED)

## Notes
- The breakdown is computed from the dashboard's period transactions query (the
  same cache that already drives recent activity), so no new request is added.
- Budget-based views (the Budget glance / spent-vs-budget bar) are unchanged;
  this change only re-sources the Categories card.

## Out of scope
- The web dashboard's own category visualization.
- Server-side category aggregation (kept client-side over the period's rows).
- Tapping a category to drill into its transactions.
