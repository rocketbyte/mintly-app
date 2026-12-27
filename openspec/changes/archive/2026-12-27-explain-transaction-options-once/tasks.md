# Tasks — explain-transaction-options-once

## Implementation
- [x] Store (`UiSlice`): add session-only `seenExplanations: Record<string, boolean>` + `markExplanationSeen(key)` (no persistence → clears on app close).
- [x] `constants/transaction-explanations.ts`: `ExplanationKey` union + plain-language `{ title, body }` for recurrent, fixedExpense, transactionType, convert, category.
- [x] Add an `InfoIcon` to the icons module.
- [x] `TransactionOptionInfoSheet` component: a `BottomSheet` with the info icon, title, body, and a "Got it" button.
- [x] `transactions.tsx`: an `explain(key)` helper (show once via store) wired into the option handlers (recurrent/fixed-expense on mark, type, convert, category); render the info sheet.

## Verification
- [ ] Manual: first mark-recurrent shows the explanation; second is silent; fixed-expense has its own; relaunch shows again.
