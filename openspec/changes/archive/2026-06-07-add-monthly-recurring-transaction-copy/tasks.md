# Tasks — add-monthly-recurring-transaction-copy

## Implementation
- [x] Add `isRecurrent: boolean` to the `Transaction` type and `isRecurrent?: boolean` to `TransactionUpdate`; add `recurring` to `TransactionSource`.
- [x] `applyPatch` (use-transactions): mirror `isRecurrent` for the optimistic update.
- [x] Add a `RepeatIcon` (recurrent indicator) to the icons module.
- [x] `TransactionActionsMenu`: add a "Mark as recurrent" / "Unmark recurrent" toggle row + `onToggleRecurrent(id, next)` prop.
- [x] `transactions.tsx`: wire `onToggleRecurrent` to `updateTx.mutate({ id, patch: { isRecurrent } })`; render the indicator on rows where `isRecurrent` is true.
- [x] Default `isRecurrent: false` in the manual/chat transaction drafts.

## Tests / Verification
- [ ] Manual: toggle recurrent on a row; confirm indicator + persistence.
- [ ] Manual: unmark clears the indicator.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy (needs the `isRecurrent` field).
- [ ] Archive both change folders the same day once verified.
