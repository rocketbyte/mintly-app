# Show % of budget in the category donut center (remove redundant total)

## Why

The dashboard's Categories donut prints the period's **total amount spent** in its
center ("SPENT $1,234"). That same total is already shown above it on the
"Spent this period" card (and the balance card), so the donut center just
duplicates a number the user has already seen. A more useful, non-redundant
summary in that spot is **how much of the budget has been consumed** as a
percentage.

## What changes

- The category donut center MUST show the percentage of budget consumed (e.g.
  "68% of budget") instead of the total spent amount, whenever a budget exists
  for the period.
- The percentage MUST use the dashboard's existing budget-fill value (`pct`),
  which already works for members whose budget amounts are masked (it falls back
  to the server-computed progress percent), so no amount is revealed.
- When the percentage exceeds 100% (over budget) it MUST be shown in the
  negative/alert color.
- When there is **no** budget for the period, "% of budget" is meaningless, so
  the donut center MUST fall back to the existing total-spent amount.

## Impact

- Affected specs: `dashboard` (category donut center).
- Affected code: `components/dashboard/MobileDashboard.tsx` (`CategoriesDonut`
  center + call site passes the budget percentage); i18n catalogs gain an
  "of budget" string.
- No backend change.
