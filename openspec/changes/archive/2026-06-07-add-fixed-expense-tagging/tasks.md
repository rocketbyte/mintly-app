# Tasks — add-fixed-expense-tagging

## Implementation
- [x] Add `isFixedExpense: boolean` to the `Transaction` type and `isFixedExpense?: boolean` to `TransactionUpdate`.
- [x] `applyPatch` (use-transactions): mirror `isFixedExpense` so the optimistic row updates before the request settles.
- [x] Add a `PinIcon` (fixed-expense indicator) to the icons module.
- [x] `TransactionActionsMenu`: add a "Mark as fixed expense" / "Unmark fixed expense" toggle row and an `onToggleFixedExpense(id, next)` prop.
- [x] `transactions.tsx`: wire `onToggleFixedExpense` to `updateTx.mutate({ id, patch: { isFixedExpense } })`, and render the indicator icon on rows where `isFixedExpense` is true.

## Tests / Verification
- [ ] Manual: open the ⋮ menu on a row, mark as fixed expense, confirm the indicator appears and persists.
- [ ] Manual: confirm other transactions with the same merchant/amount/category show the indicator after refetch.
- [ ] Manual: unmark and confirm the indicator clears across the group.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy.
- [ ] Archive both change folders the same day once verified.
