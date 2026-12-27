# compute-fixed-expense-total-across-months

## Why
The dashboard's fixed-expense stat used to read the balance endpoint's
`fixedExpenses` field. That figure is moving to a dedicated backend endpoint
(`GET /transactions/fixed-expenses`) — a range-independent rolling total of fixed
expenses across the previous and current calendar month (recurring ones counted
once). The dashboard must read it from the new endpoint via its own TanStack
Query instead of the balance response.

## What changes
- `dashboard`: MODIFIED — the fixed-expense stat in the "Spent this period" card
  is sourced from the dedicated fixed-expense summary endpoint's own TanStack
  Query cache entry (not the balance query). It MUST NOT change when the period
  picker changes, MUST refresh after a transaction is marked/unmarked fixed, MUST
  NOT be recomputed client-side, and MUST show `0` when the endpoint reports none.

## Impacted capabilities
- `dashboard` (MODIFIED)

## Builds on
- `scope-fixed-expense-window-and-surface-total` (must archive first — this
  MODIFIES the "Period fixed-expense total" requirement it introduced).

## Cross-repo
Paired with `mywallet/openspec/changes/compute-fixed-expense-total-across-months/`
(producer). The backend adds `GET /transactions/fixed-expenses` and drops the
balance field; this side switches the dashboard stat to the new endpoint's query.
See `openspec.link.json`.

## Out of scope
- New dashboard layout or a drill-down into the fixed-expense transactions.
