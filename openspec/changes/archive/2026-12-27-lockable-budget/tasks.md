# Tasks — lockable-budget (consumer / mintly-app)

## Implementation
- [x] Add `locked` to the `Budget` type and `locked?` to `BudgetDraft`.
- [x] Budget screen: hydrate a `locked` state from the budget; add a lock switch (with a padlock icon) in the Total Budget `limitRow`, right of the amount.
- [x] When locked: total field `editable={false}` (dimmed) and category sliders `disabled`; `commitTotal`/`commitCat` no-op while locked.
- [x] `toggleLock` persists immediately via `useSaveBudget` (includes `locked` in the draft); the autosave path also sends `locked`.
- [x] Web layout fix: `minWidth: 0` on the amount input (so the flex `<input>` shrinks) + `flexShrink: 0` on the lock control, so the switch isn't pushed off the row / overflowing on web.

## Verification
- [ ] Manual: lock → total field and sliders freeze; the switch stays usable to unlock.
- [ ] Manual: lock, reload the app, reopen budget → still locked.
- [ ] Manual (web + mobile): the switch sits on the right near the amount and behaves the same.

## Cross-repo handoff
- [ ] Land after the mywallet producer deploy (budget returns/accepts `locked`).
- [ ] Archive both change folders the same day once verified.
