# relocate-mobile-period-selector

## Why
On the mobile dashboard the period was shown twice in the header: the large
title rendered the period's long label (e.g. "April 2026"), and a separate
"📅 This month ›" chip sat on its own row directly below it. The chip duplicated
information already in the title and read as an orphaned control floating under
the header rather than a deliberately placed selector. Users perceived the
period picker as misplaced.

## What changes
- `dashboard`: ADDED — on the mobile dashboard the period selector MUST be the
  header's period label itself: the long period label is the tappable trigger
  (with a chevron affordance) that opens the period picker, and there MUST NOT be
  a separate period chip below the header. This removes the duplicate label and
  gives the selector one prominent, well-placed home. The picker still opens the
  shared bottom-sheet surface; only the trigger's placement and form change.
- Implemented by giving the shared `PeriodPicker` an `inline` variant (the header
  title trigger) alongside the existing `chip` variant; the mobile dashboard uses
  `inline`. The web dashboard keeps the compact `chip`.

## Impacted capabilities
- `dashboard` (ADDED)

## Out of scope
- The web dashboard's trigger (keeps the compact chip).
- The set of presets and the sheet/dialog presentation (covered by
  `unify-period-picker-sheet`).
- Any change to the header greeting or account avatar.
