# Tasks — expand-transaction-list-filters

## Implementation
- [x] Add `lastMonth` to `DATE_FILTER_OPTIONS` in `components/TransactionFiltersBar.tsx` and map it in `buildTransactionFilters` (`app/(tabs)/transactions.tsx`) to the previous calendar month's first/last day (inclusive) via date-fns `subMonths`/`startOfMonth`/`endOfMonth` (year boundary handled by date-fns).
- [x] Add a third "Type" pill to `TransactionFiltersBar` (All types / Fixed expenses / Recurrent) opening the shared `BottomSheet`, with active/accent state (Pin/Repeat icon when set) and one-tap clear, following the existing pill pattern.
- [x] Thread a `typeFilter` state through the transactions screen into the filters object (`isFixedExpense: true` / `isRecurrent: true` / omitted) so `useTransactions` sends it and pagination resets on change (filters are part of the query key).
- [x] Extend the API client transaction-list params (`TransactionQuery` in `services/transactions.service.ts`) with `isFixedExpense` / `isRecurrent`.
- [x] Add en/es strings: `filters.lastMonth`, `filters.type`, `filters.allTypes`, `filters.fixedExpenses`, `filters.recurrent`, `filters.clearType`.

## Verification
- [ ] Manual: three pills fit on the filter row (mobile + web dialog); each opens its sheet; selections update the list and pill states.
- [ ] "Last month" shows only the previous calendar month's rows (verify against a known June row on a July date) and the label is localized, not a month name.
- [ ] "Fixed expenses" / "Recurrent" show only flagged rows, combine with category + date + search, paginate correctly, and the empty state appears with the clear CTA when nothing matches.

## Cross-repo handoff
- [ ] Ensure the backend flag filters are deployed before merging this side.
- [ ] Archive both change folders the same day.
