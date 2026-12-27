# show-fixed-pending-in-info

## Why
The Fixed stat's explanation says what fixed expenses are, but not how much is
still pending this month. Adding the backend `reservedForFixed` as a footer — the
same pattern as the Daily-avg sheet — tells the user how much of their committed
costs is still to be paid.

## What changes
- `dashboard`: ADDED — the Fixed stat's explanation sheet ends with a dynamic
  footer stating the remaining fixed amount still to pay this month
  (`reservedForFixed`), with the amount emphasised; when nothing is pending it
  says the month's fixed bills are all paid.

## Impacted capabilities
- `dashboard` (ADDED)

## Cross-repo
Paired with `mywallet/openspec/changes/show-fixed-pending-in-info/` (producer).
See `openspec.link.json`.

## Out of scope
- Any client-side recomputation — the value comes from the backend.
