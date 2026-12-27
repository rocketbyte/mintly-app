# add-pace-variance-percent

## Why
The Daily-avg value is coloured by pace but doesn't say how far over/under budget
it is. Showing the backend's signed `variancePct` in the card header (under the
days-left indicator), in the same colour as the daily-average value, gives an
immediate "how far off" read without crowding the stat row.

## What changes
- `dashboard`: MODIFIED — the "Spent this period" card shows the spending-pace
  `variancePct` in its header area, under the days-left text, as a signed
  percentage (`+N%` / `−N%` / `0%`), coloured the same as the daily-average
  value, hidden when null.

## Impacted capabilities
- `dashboard` (MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/add-pace-variance-percent/` (producer).
See `openspec.link.json`.

## Out of scope
- Any client-side recomputation — the value comes from the backend.
