# lower-add-transaction-fab

## Why
The "Add transaction" floating button sat with a noticeable gap above the bottom
tab bar, so it read as floating mid-screen rather than anchored to the bottom
corner. Nudging it down to sit just above the tab bar looks more deliberate.

## What changes
- `transactions-list`: ADDED — the Add-transaction FAB MUST sit near the bottom
  edge, just above the bottom tab bar with only a small clearance, so it reads as
  anchored to the bottom-right corner. It MUST still clear the tab bar (never
  overlap it).

## Impacted capabilities
- `transactions-list` (ADDED)

## Out of scope
- The FAB's size, colour, icon, or action.
- Its horizontal position (stays bottom-right).
