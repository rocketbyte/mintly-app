# add-fixed-expense-tagging

## Why
Some expenses repeat every month with the same merchant, amount, and category —
rent, a subscription, a membership. Users want to mark these as **fixed
expenses** so they're easy to recognize at a glance in the transactions list.
The row's "more options" (⋮) sheet is the natural home for that action, and a
small badge on the row is the natural way to surface the result.

## What changes
- `transactions-list`: ADDED — the per-row options sheet MUST offer a "Mark as
  fixed expense" / "Unmark fixed expense" toggle whose label reflects the row's
  current state. Selecting it MUST patch the transaction's `isFixedExpense` via
  the API and update the row in place (optimistically), rolling back on failure.
  Because the backend propagates the flag to all transactions sharing the same
  category/amount/merchant, the rest of the recurring group reflects the change
  after the list refetches.
- `transactions-list`: ADDED — a transaction flagged `isFixedExpense` MUST render
  a distinct, consistent indicator (icon) on its row so fixed expenses are
  visually distinguishable from one-off ones.

## Impacted capabilities
- `transactions-list` (ADDED)

## Out of scope
- Filtering or grouping the list by fixed-expense status.
- Any budgeting/analysis surface that consumes the flag.
- Changing the existing income/expense, category, comment, convert, or delete
  options — this only adds the fixed-expense toggle.

## Cross-repo
Paired with `mywallet/openspec/changes/add-fixed-expense-tagging/` (producer).
The backend ships first so this side can rely on the `isFixedExpense` field and
its group propagation through `PATCH /transactions/:id`. See `openspec.link.json`.
