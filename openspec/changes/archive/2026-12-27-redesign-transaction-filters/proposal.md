# redesign-transaction-filters

## Why
The transactions screen stacked two full-width horizontal chip rows under the
search bar: a date row and a category row listing all ~14 categories. On a phone
this is cluttered and hard to scan — the category strip is a long sideways scroll
where the selected value is easily lost off-screen, the rows eat vertical space
above the list, and the month chip was even hardcoded to the literal label
"Apr". It reads like a desktop filter bar squeezed onto a phone rather than a
native, intuitive mobile control.

## What changes
- `transactions-list`: MODIFIED — the category filter MUST be a single compact
  control (a dropdown "pill") that opens the shared bottom sheet listing the
  categories (each with its colour badge) plus an "All categories" option, rather
  than an inline horizontal strip of every category. The pill MUST reflect the
  active selection (badge + label) and turn active/accent when set, with a one-tap
  clear.
- `transactions-list`: ADDED — the date-scope filter MUST be presented the same
  way: a compact pill (All time / Last 7 days / Last 30 days / This month) that
  opens a bottom sheet, with a correct dynamic label (no hardcoded month). The two
  pills MUST sit on one tidy row beneath the search bar.

## Impacted capabilities
- `transactions-list` (MODIFIED + ADDED)

## Notes
- The transactions screen is shared across mobile and web (no `.web` variant);
  the pills open the shared `BottomSheet`, which already presents as a sheet at
  mobile width and a centered dialog on desktop web, so the redesign is correct
  on both. The request targeted mobile, where the improvement is largest.

## Out of scope
- The search input, pagination, row actions, and the Add-transaction FAB.
- Multi-select category filtering (still one category at a time).
- Adding new date ranges beyond the existing four.
