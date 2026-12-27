# Tasks — constrain-category-budgets-to-total

## Implementation
- [x] In `app/(tabs)/budget.tsx`, compute the total allocated across categories and, per category, derive `headroom = total − (allocated − thisCategory)`.
- [x] Bound each category slider with `max={headroom}` (min 0) instead of `max={total}`; display the value clamped to its headroom.
- [x] Clamp a category to its headroom on commit (`commitCat`) so an autosave can never persist a sum greater than the total.
- [x] Add a live "allocated X of Y · Z left to allocate" indicator to the category section.

## Tests
- [ ] Component test: with $10,000 total and $5,000 allocated elsewhere, a category slider's max is $5,000.
- [ ] Component test: raising one category lowers the others' max so the sum stays ≤ total.
- [ ] Component test: the unallocated indicator reflects total − allocated.
