# Tasks — scope-fixed-expense-window-and-surface-total

## Implementation
- [x] Add `fixedExpenses: number` to the `Balance` type (mirrors the backend DTO).
- [x] `use-dashboard-data`: expose `fixedExpenses` from the balance query (TanStack Query — no client recompute), defaulting to `0` while loading.
- [x] `MobileDashboard` `BudgetHero` ("Spent this period"): add a "FIXED" stat next to REMAINING / DAILY AVG, formatted as currency.
- [x] Mirror the stat on the web dashboard's equivalent "spent this period" card.

## Tests / Verification
- [ ] Manual: mark a recurring transaction fixed; the dashboard "Spent this period" card shows the fixed-expense total for the period.
- [ ] Manual: switch periods and confirm the fixed-expenses stat refetches/updates.
- [ ] Manual: a period with no fixed expenses shows 0, not a blank slot.

## Cross-repo handoff
- [ ] Land after the mywallet backend deploy (needs the `fixedExpenses` field).
- [ ] Archive both change folders the same day once verified.
