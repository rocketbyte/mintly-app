# add-manual-transaction-entry

## Why
The transactions screen is read-only today: a user can filter, search, edit, and
delete rows, but there is no way to *create* one. Every transaction has to arrive
through the email pipeline. That leaves out cash spending and any account the
user has not connected by email — exactly the activity people most want to track
by hand. The `transactions-list` capability already requires an "Add
transaction" CTA, and the service (`createTransaction`) and mutation hook
(`useCreateTransaction`) already exist; only the entry point and form are
missing. This change builds them, following the app's established sheet and
animation design.

## What changes
- `transactions-list`: MODIFIED — the "Add transaction" CTA is realized as a
  floating action button (FAB) on the Transactions screen, available to **every
  authenticated user** (not gated behind admin like edit/delete), so cash and
  manual records can be logged. Tapping it opens an `AddTransactionSheet` built
  on the shared `BottomSheet` (spring-in sheet on mobile, centered dialog on
  web). The form collects amount, an Expense/Income toggle, merchant, category
  (via an in-sheet picker drawn from the backend's supported categories), date
  (Today/Yesterday quick-select), and an optional note. Submit is disabled until
  amount > 0 and merchant is non-empty; on submit the draft is created via
  `useCreateTransaction` (`source: "manual"`) and the list/balances refresh.

## Impacted capabilities
- `transactions-list` (MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/add-manual-transaction-entry/`
(producer), which validates the `source` field and corrects the create
contract. The backend ships first so the manual form always writes a validated
`source: "manual"`. See `openspec.link.json`.

## Out of scope
- Arbitrary calendar date selection — Today/Yesterday quick-select only for v1
  (no new date-picker dependency).
- Per-row currency selection — the draft uses the tenant default; multi-currency
  manual entry is a later change.
- Editing merchant/amount/date of existing rows (already covered by the edit
  flow) and any change to delete confirmation.
- A second entry point on the dashboard — the Transactions FAB is the single CTA
  for now.
