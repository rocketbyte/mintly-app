# Tasks — server-side-transaction-filtering (consumer / mintly-app)

## Implementation
- [x] Add `useDebouncedValue` hook for the search input (~250ms).
- [x] `useTransactions(filters)`: accept a `TransactionQuery`, key the infinite query by `txKeys.list(filters)`, forward filters to `getTransactions`, and add `placeholderData: keepPreviousData` so the list doesn't flash empty between filter changes.
- [x] Transactions screen: hoist filter state above the data hook; map the date chip to `startDate`/`endDate` (YYYY-MM-DD); pass `category` and the debounced `search`; remove the client-side `filtered` memo; group `sections` over the server-returned rows.
- [x] Remove now-unused imports (`isAfter`, `resolveCategoryKey`).

## Verification
- [ ] Manual: searching makes one request after the debounce and returns matches on merchant or note; results don't depend on how far the user scrolled first.
- [ ] Manual: selecting a category/date refetches only matching rows; scrolling pages within the filtered set.
- [ ] Manual: day grouping and per-day totals look identical to before.
- [ ] Manual (network panel): switching filters fetches fewer rows than the old fetch-all-then-filter path.

## Cross-repo handoff
- [ ] Land after the mywallet producer deploy (search-matches-note + index).
- [ ] Archive both change folders the same day once verified.
