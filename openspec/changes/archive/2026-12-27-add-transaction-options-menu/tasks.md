# Tasks — add-transaction-options-menu

## Implementation
- [x] Align the `Transaction` type to the backend camelCase DTO (`userId`, `isIncome`, `aiConfidence`, `createdAt`) and add a `TransactionUpdate` patch type. Fix the affected store usages (`selectors`, `chat.slice`, `transactions.slice`).
- [x] `transactions.service.ts`: type `updateTransaction` with `TransactionUpdate`; add `getCategories()` hitting `GET /transactions/categories`.
- [x] Store: add a `updateTransaction(id, patch)` action (optimistic in-place update + rollback) and a `supportedCategories` list with `fetchSupportedCategories()` (falls back to local `CATEGORY_LIST`).
- [x] Add a `MoreIcon` (⋮) to the icons module.
- [x] Build `TransactionActionsMenu` component: a modal with "Mark as income/expense", "Change category" (category picker step), and "Delete".
- [x] In `transactions.tsx`, replace the trash button with the ⋮ control wired to the menu; call `fetchSupportedCategories` on mount.

## Tests / Verification
- [ ] Manual: open the menu on a row, flip income/expense, confirm it persists and the amount sign/color updates.
- [ ] Manual: change a category from the picker and confirm the badge + label update and persist.
- [ ] Manual: delete from the menu still shows a confirmation.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy.
- [ ] Archive both change folders the same day once verified.
