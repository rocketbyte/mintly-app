# scope-fixed-expense-window-and-surface-total

## Why
Users can mark transactions as fixed expenses, but the dashboard gives no sense
of how much of a period's spend is committed/recurring. The "Spent this period"
card already shows period stats (remaining, daily average); adding a **fixed
expenses** total there lets the user see, at a glance, the sum of their recurring
costs for the period. The number is computed and served by the backend (the same
balance aggregation that powers the card), so the client just renders it.

## What changes
- `dashboard`: ADDED — the "Spent this period" card MUST display a fixed-expenses
  stat alongside the existing remaining / daily-average stats, showing the total
  of fixed expenses in the selected period as returned by the balance endpoint
  (`fixedExpenses`). When there are no fixed expenses in the period, it MUST show
  zero (not be hidden), so the slot is stable.

## Impacted capabilities
- `dashboard` (ADDED)

## Out of scope
- The propagation-window behavior (backend-only; see the mywallet side).
- Tapping the stat to drill into the fixed-expense transactions.
- Any web-specific dashboard layout changes beyond surfacing the same number.

## Cross-repo
Paired with `mywallet/openspec/changes/scope-fixed-expense-window-and-surface-total/`
(producer). The backend ships the `fixedExpenses` total first; this side reads it
from the existing balance query (TanStack Query) and renders it. See
`openspec.link.json`.
