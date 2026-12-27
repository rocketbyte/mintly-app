# include-fixed-in-projected-spend

## Why
The backend's `projectedExpenses` now includes committed fixed costs on top of
the projected variable spend, so the dashboard's "Projected" stat reflects the
full expected month-end spend. No client code change is needed (the app already
renders `projectedExpenses`); the field's meaning is updated.

## What changes
- `dashboard`: MODIFIED — the "Projected" stat reflects projected variable spend
  **plus** fixed costs (from the backend `projectedExpenses`). The Daily-avg
  colour is unchanged (still the variable pace).

## Impacted capabilities
- `dashboard` (MODIFIED)

## Cross-repo
Paired with `mywallet/openspec/changes/include-fixed-in-projected-spend/`
(producer). See `openspec.link.json`.

## Out of scope
- Any client code change — the value comes straight from the backend field.
