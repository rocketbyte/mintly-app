# add-transaction-options-menu

## Why
A transaction row exposes a single inline action today: a trash button that
deletes the row. The two most common corrections a user actually needs — fixing
a transaction the AI marked with the wrong direction (income vs expense) and
re-categorizing it — have no inline path at all; the user has to delete and
re-create. We want to reclaim that row affordance: replace the bare trash icon
with a compact "more options" (⋮) control that opens a small menu, with Delete
demoted to the last option.

## What changes
- `transactions-list`: MODIFIED — each row's inline action MUST be a "more
  options" (⋮) control instead of a standalone delete button. Opening it MUST
  present, in order: **Mark as income / Mark as expense** (a single toggle whose
  label reflects the row's current direction), **Change category** (opens a
  picker of supported categories), and **Delete** (still confirmation-gated).
- `transactions-list`: MODIFIED — "Mark as income/expense" MUST patch the row's
  `transactionType` (`credit` for income, `debit` for expense) via the API and
  update the row in place. "Change category" MUST patch `category` to a key drawn
  from the backend's supported-categories endpoint (falling back to the local
  canonical map if the endpoint has not loaded), and update the row in place.

## Impacted capabilities
- `transactions-list` (MODIFIED)

## Out of scope
- Editing merchant/amount/date inline — full edit remains a separate form
  (existing "Edit existing transaction" requirement is unchanged).
- Bulk / multi-select actions.
- Changing the delete confirmation behavior.

## Cross-repo
Paired with `mywallet/openspec/changes/add-transaction-options-menu/` (producer).
The backend ships first so this side can rely on `GET /api/transactions/categories`
and a `transactionType`-aware `PATCH`. See `openspec.link.json`.
