# add-safe-to-spend-per-day

## Why
The Daily-avg explanation's dynamic line currently states a flat sustainable rate.
A forward-looking "you can still spend up to $X/day for the rest of the month"
number is clearer and more actionable — it adapts to what's already been spent and
tells the user what to do next. The backend now provides it as `safeToSpendPerDay`.

## What changes
- `dashboard`: MODIFIED — the Daily-avg explanation sheet's dynamic line presents
  the backend `safeToSpendPerDay` ("you can still spend up to $X/day for the rest
  of the month and stay on budget"); when it is 0 the line says the variable
  budget is used up; the line is omitted when there is no budget (null).

## Impacted capabilities
- `dashboard` (MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/add-safe-to-spend-per-day/` (producer).
See `openspec.link.json`.

## Out of scope
- The header variance % and the daily-avg colour are unchanged.
