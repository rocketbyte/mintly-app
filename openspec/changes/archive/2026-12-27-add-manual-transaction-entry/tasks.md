# Tasks — add-manual-transaction-entry (consumer / mintly-app)

## Implementation
- [x] Add a `PlusIcon` to the icons module.
- [x] Build `AddTransactionSheet`: bottom-sheet form (amount, Expense/Income toggle, merchant, in-sheet category picker from supported categories, Today/Yesterday date, optional note) with submit gated on amount > 0 and non-empty merchant; busy state while creating.
- [x] Add an Add-transaction FAB to `app/(tabs)/transactions.tsx`, visible to all users, opening the sheet.
- [x] Wire submit to `useCreateTransaction` (`source: "manual"`, direction → signed amount + `isIncome`); close on success, alert on error.

## Verification
- [ ] Manual (mobile): tap FAB, log a cash expense, confirm it appears with the expense color and persists after refresh.
- [ ] Manual (mobile): toggle Income, submit, confirm it counts as income in the balance.
- [ ] Manual (web): FAB opens the centered dialog and the same flow works.
- [ ] Confirm submit stays disabled with a blank merchant or zero amount.

## Cross-repo handoff
- [ ] Land after the mywallet `source`-validation deploy.
- [ ] Archive both change folders the same day once verified.
