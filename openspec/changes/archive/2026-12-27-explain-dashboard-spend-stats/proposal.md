# explain-dashboard-spend-stats

## Why
The "Spent this period" card shows three figures — Projected, Daily avg, and
Fixed — that are each derived from a specific (and non-obvious) calculation.
Users have no way to learn what they mean. Making each stat tappable, opening a
clear explanation written like a financial advisor (with the formula), turns the
card into something the user can actually understand and act on.

## What changes
- `dashboard`: ADDED — each of the Projected, Daily avg, and Fixed stats on the
  "Spent this period" card MUST be tappable and carry an information affordance
  (icon). Tapping one MUST open the shared information bottom-sheet explaining, in
  plain financial-advisor language, what the figure represents, how it is
  calculated (including the formula), and how to act on it.

## Impacted capabilities
- `dashboard` (ADDED)

## Out of scope
- The web dashboard layout (this targets the mobile "Spent this period" card).
- Changing how any figure is computed — explanations only.
