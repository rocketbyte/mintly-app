# accurate-dashboard-category-breakdown

## Why
The dashboard's "spent" card and its Categories breakdown could show different
totals. The card uses the server balance aggregate (every row in the period),
but the Categories donut summed a *separate* client query
(`useDashboardTransactions`, capped at 200 rows) and rounded independently. Two
fetches + a row cap + independent rounding let the two numbers drift — e.g. a
card reading 102 while the categories summed to 105.

The backend now returns the category breakdown inside the balance response
(`byCategory`), computed in the same aggregation as the totals, so the client can
render a breakdown that is guaranteed to match the card.

## What changes
- `dashboard`: ADDED — the Categories breakdown MUST be sourced from the period
  balance's `byCategory` aggregation (the same source as the "spent" total), so
  the breakdown's total equals the card's spent and is not limited by any
  client-side page size. While the balance is still loading, the screen MAY fall
  back to summing the period transactions, but the displayed total MUST remain
  consistent with the spent card.

## Impacted capabilities
- `dashboard` (ADDED)

## Cross-repo
Paired with `mywallet/openspec/changes/accurate-dashboard-category-breakdown/`
(producer), which adds `byCategory` to `GET /transactions/balance`. The backend
ships first. See `openspec.link.json`.

## Out of scope
- The period-reflection and scrollable-list behavior (covered by
  `dashboard-category-breakdown-by-period`).
- Showing an income/credit breakdown (only debit spend is grouped).
