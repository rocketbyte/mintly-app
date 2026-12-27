# add-monthly-recurring-transaction-copy

## Why
The backend is adding a `isRecurrent` flag and a monthly job that re-creates
recurrent transactions each month. The app needs to let the user set that flag —
from the same per-row "more options" sheet that already hosts the fixed-expense
toggle — and to show, at a glance, which transactions are recurrent.

## What changes
- `transactions-list`: ADDED — the per-row options sheet MUST offer a "Mark as
  recurrent" / "Unmark recurrent" toggle whose label reflects the row's current
  state. Selecting it MUST patch the transaction's `isRecurrent` via the API and
  update the row in place optimistically, rolling back on failure.
- `transactions-list`: ADDED — a transaction with `isRecurrent: true` MUST render
  a distinct, consistent indicator (icon) on its row.

## Impacted capabilities
- `transactions-list` (ADDED)

## Out of scope
- Any UI for managing a recurrence series, schedule, or end date.
- Surfacing future/generated occurrences before the monthly job creates them.

## Cross-repo
Paired with `mywallet/openspec/changes/add-monthly-recurring-transaction-copy/`
(producer). The backend ships the `isRecurrent` field and the generation job;
this side adds the toggle (reusing the existing options sheet + optimistic update
via TanStack Query) and the row indicator. See `openspec.link.json`.
