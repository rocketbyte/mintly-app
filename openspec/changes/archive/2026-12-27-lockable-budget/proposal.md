# lockable-budget

## Why
After setting up a monthly budget, a user wants to protect it from accidental
changes — a stray tap on a slider or the total field shouldn't silently alter a
carefully set plan. They asked for a lock switch in the Total Budget card that
freezes the cap and the category sliders, and the lock should persist (not reset
on reload).

## What changes
- `budget-management`: ADDED — the Total Budget card MUST include a lock switch
  on the right side, near the amount. When locked, the total cap field MUST be
  read-only and every category slider MUST be disabled, so neither can be
  changed. The lock state MUST be persisted on the budget (so it survives reloads
  and other devices) and reflected when the screen loads. Toggling the lock MUST
  save immediately.

## Impacted capabilities
- `budget-management` (ADDED)

## Cross-repo
Paired with `mywallet/openspec/changes/lockable-budget/` (producer), which adds
the persisted `locked` flag to the budget. The backend ships first. See
`openspec.link.json`.

## Out of scope
- Locking individual categories (the lock is whole-budget).
- The Alerts/Account sections of the screen.
