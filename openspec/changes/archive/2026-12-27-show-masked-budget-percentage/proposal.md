# Show budget percentage on the masked Plan view (shared-wallet guests)

## Why

When a member views a shared wallet whose owner has hidden the budget amounts,
the Plan page masks every monetary value (`•••`) but still renders a progress
bar for how much of the budget (total and per category) has been consumed. The
bar conveys a rough fill, but without a number the guest can't tell whether they
are at 40% or 60% — there is no precise reference point.

The server already sends `progressPercent` (0–100, spent ÷ budget) on both the
budget and each category specifically for this masked view; today it only drives
the bar width. Surfacing the number gives the guest an exact reference without
revealing the underlying amounts.

## What changes

- On the masked Plan view, display the consumed **percentage** next to each
  progress bar — the total-budget bar and every category bar.
- The percentage is the server-provided `progressPercent`, rounded. When it
  exceeds 100% (over budget) it is shown in the negative/alert color as an
  at-a-glance signal; otherwise it uses the muted text color.
- No monetary value is revealed — only the percentage and the existing bar. The
  masked `•••` amount indicators are unchanged.

## Impact

- Affected specs: `budget-management` (masked-budget presentation).
- Affected code: `app/(tabs)/budget.tsx` (masked total + category bars gain a
  percentage label).
- No backend change — `progressPercent` is already in the budget payload.
