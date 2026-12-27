# add-transaction-comment

## Why
A transaction row's ⋮ menu lets the user flip income/expense, change category, and
delete — but there's no way to attach a free-text note. Users want to annotate a
transaction ("reimbursable", "split with Ana", "why this was expensive") and come
back later to read or amend it. The data already supports it: transactions carry a
`note` field end-to-end (backend model + `PATCH /transactions/:id`, and the
client's `Transaction`/`TransactionUpdate` types and optimistic update). Only the
UI affordance is missing.

## What changes
- `transactions-list` (MODIFIED): the row options menu MUST add an "Add comment"
  option. Selecting it opens an inline editor pre-filled with the transaction's
  existing comment, so the user can read, amend, or clear it. Saving MUST persist
  the comment to the transaction's `note` via the API and update the row in place
  (optimistically). The option's label reflects whether a comment already exists.

## Impacted capabilities
- `transactions-list` (MODIFIED)

## Out of scope
- Backend changes — `note` is already readable and writable via the existing
  transaction endpoints.
- Showing the comment text on the row itself (the list layout is unchanged); this
  change is about creating/editing/viewing the comment from the menu.
- Comment history/threads — a transaction has a single comment that is amended in
  place.

## Cross-repo
Frontend-only. Reuses the existing `note` field on the transactions API contract.
