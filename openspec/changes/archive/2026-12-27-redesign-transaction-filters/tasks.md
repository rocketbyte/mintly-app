# Tasks — redesign-transaction-filters

## Implementation
- [x] Build `components/TransactionFiltersBar.tsx`: a row of two dropdown pills (Date, Category) that each open the shared `BottomSheet`; pills reflect the active selection and accent when set; the category pill shows the selected badge + label with a one-tap clear.
- [x] Date sheet: All time / Last 7 days / Last 30 days / This month (dynamic label, no hardcoded month). Category sheet: "All categories" + supported categories with colour badges and a checkmark on the active one.
- [x] Replace the two stacked horizontal chip `ScrollView`s in `app/(tabs)/transactions.tsx` with `<TransactionFiltersBar />`; keep the existing `dateFilter`/`catFilter` ids so the filtering logic is unchanged.
- [x] Remove the dead `DATE_CHIPS`/`CAT_CHIPS` constants, the unused `ScrollView`/`CATEGORY_LIST` imports, and the unused chip styles.

## Verification
- [ ] Manual (mobile): both pills sit on one row; tapping each opens a bottom sheet; selecting updates the list and the pill; the category pill shows the selected badge and clears in one tap.
- [ ] Confirm the month option always reads "This month" (not "Apr").
- [ ] Manual (web): pills open the centered dialog and filtering still works.
- [ ] Confirm the empty-filter message still appears when a filter yields no rows.
