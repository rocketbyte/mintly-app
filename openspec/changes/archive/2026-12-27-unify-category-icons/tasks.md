# Tasks — unify-category-icons

## Implementation
- [x] Add a reusable `CategoryBadge` component (tinted tile + category emoji) backed by the `CATEGORIES` map, with `size`/`radius` props and an "other" fallback for unknown keys.
- [x] Use `CategoryBadge` in the mobile transactions row (`components/TransactionItem.tsx`), replacing the SVG `CategoryIcon` + inline tile.
- [x] Use `CategoryBadge` in the transactions tab list (`app/(tabs)/transactions.tsx`), replacing the SVG `CategoryIcon` + inline tile; keep other icon imports (e.g. `TrashIcon`).
- [x] Use `CategoryBadge` on the budget settings screen (`app/(tabs)/budget.tsx`) so both screens render through the same component (single source of truth).
- [x] Remove now-unused tile styles / `CategoryIcon` imports left behind by the swaps.

## Tests
- [ ] (If/when these get component tests) assert a known category renders its emoji and an unknown category falls back to "other".
