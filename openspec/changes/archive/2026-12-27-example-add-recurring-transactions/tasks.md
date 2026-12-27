# Tasks — add-recurring-transactions (frontend)

## Types
- [ ] Extend `Transaction` type with `recurringGroupId: string | null`.
- [ ] Add `RecurringGroup` type matching the backend's `/transactions/recurring` payload.

## Services
- [ ] Add `getRecurringGroups()` in `services/transactions.service.ts`.
- [ ] Extend `getTransactions` query to accept `recurringGroupId`.

## Store
- [ ] Add `recurringFilter: string | null` to `TransactionsSlice` plus a setter.
- [ ] Reset pagination when `recurringFilter` changes.

## UI
- [ ] Dashboard: render a small "recurring" pill on rows with `recurringGroupId`. Tap shows a sheet with the group's history.
- [ ] Transactions list: add a "Recurring" filter chip in the filter row. Tapping a recurring pill from any row scopes the list to that group.
- [ ] Empty state when filter yields no rows.

## Tests
- [ ] Component test: pill renders only when `recurringGroupId` is non-null.
- [ ] Store test: `recurringFilter` change clears `transactions` and refetches.

## Cross-repo handoff
- [ ] Backend deployed (or feature-flag on) before this PR merges.
- [ ] Archive backend and frontend change folders the same day.
