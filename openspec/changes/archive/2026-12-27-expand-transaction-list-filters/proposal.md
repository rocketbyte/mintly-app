# expand-transaction-list-filters

## Why
The transactions screen lets users mark rows as fixed expenses and as recurrent,
and shows per-row indicators for both — but there is no way to *view* just those
rows. Reviewing "my fixed costs" or "my recurring charges" means scrolling the
whole list hunting for icons. Separately, the date-scope filter offers All time /
Last 7 days / Last 30 days / This month, but not the most common review window
after a month closes: **last month**. Both gaps surfaced as direct user requests.

## What changes
- `transactions-list`: ADDED — a transaction-type filter, presented as a third
  compact pill next to the date and category pills, opening the shared bottom
  sheet with All types / Fixed expenses / Recurrent. Selecting Fixed expenses or
  Recurrent scopes the list server-side via the new `isFixedExpense=true` /
  `isRecurrent=true` query params on `GET /api/transactions`.
- `transactions-list`: MODIFIED — the date-scope filter gains a "Last month"
  option that scopes the list to the previous calendar month (first through last
  day, inclusive), computed dynamically from today's date and sent as
  `startDate`/`endDate`.

## Impacted capabilities
- `transactions-list` (ADDED + MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/expand-transaction-list-filters/`
(producer), which adds the `isFixedExpense` and `isRecurrent` boolean filters to
`GET /api/transactions`. The backend ships first; the "Last month" option needs
no backend change (it reuses `startDate`/`endDate`). See `openspec.link.json`.

## Dependencies
Builds on the pending `redesign-transaction-filters` (pill + bottom-sheet filter
bar) and `server-side-transaction-filtering` (filters sent to the API) changes.
Archive those before (or together with) this one.

## Out of scope
- Combining fixed AND recurrent in one selection (the type filter is
  single-select, like the category filter).
- Filtering for "not fixed" / "not recurrent".
- A custom date-range picker; only the fixed presets change.
