# Surface recurring transactions in the UI

> Example change — paired with `../../../mywallet/openspec/changes/example-add-recurring-transactions/`.

## Why
The backend now infers recurring groups (Netflix, rent, gym, etc.). Users should be able to see them: dashboard rows belonging to a recurring group should be visually marked, and the transactions list should let users filter to a single recurring group.

## What changes
- **dashboard**: recent activity rows that have a `recurringGroupId` get a small "recurring" badge and an "expected next: …" sub-line.
- **transactions-list**: filter chip "Recurring" toggles a query parameter; tapping a recurring badge scopes the list to that group.
- **state-management**: the `TransactionsSlice` carries a new `recurringFilter` field; the `DashboardSlice`'s row data includes `recurringGroupId`.

## Impacted capabilities
- `dashboard` (MODIFIED)
- `transactions-list` (MODIFIED)
- `state-management` (MODIFIED)

## Out of scope
- A dedicated "Recurring" tab — postponed until the feature ships and we see usage.
- User-driven group editing — separate change.

## Cross-repo
Paired with backend change. Backend MUST be deployed before this UI is merged so the new fields are always present.
