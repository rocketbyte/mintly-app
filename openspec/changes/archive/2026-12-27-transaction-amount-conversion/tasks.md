# Tasks — transaction-amount-conversion (mintly-app, frontend-only)

## Implementation
- [x] Add a "Convert amount" row + a `convert` step to `TransactionActionsMenu`: a multiply/divide segmented toggle, a positive-rate input, a live result preview, and a Convert button (disabled until the rate is valid).
- [x] Preserve direction: convert the magnitude (`Math.abs(amount)`) and patch the new magnitude; the optimistic patch and backend keep the existing sign/type.
- [x] Wire `onConvert` in `transactions.tsx` to `updateTransaction({ amount })`.

## Verification
- [ ] Manual (mobile): open a row's options, Convert, multiply by a rate — the amount updates and keeps its sign/colour; divide works too.
- [ ] Manual: the result preview updates live and Convert is disabled until a positive rate is entered.
- [ ] Manual (web): the Convert step appears in the same dialog and works.

## Notes
- No backend/currency change — email-synced transactions have no reliable currency, so currency is intentionally not modeled or displayed.
