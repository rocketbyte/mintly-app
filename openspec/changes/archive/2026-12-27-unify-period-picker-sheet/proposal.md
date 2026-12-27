# unify-period-picker-sheet

## Why
The dashboard's period picker opens its choices in a raw centered `Modal` card.
That card looks the same on every platform — a small floating box in the middle
of the screen — so on mobile it reads as a misplaced desktop dropdown rather
than a native sheet. Every other transient surface in the app (the transaction
"more options" menu, the add-transaction form) already goes through the shared
`BottomSheet`, which rises as a draggable, spring-in sheet on mobile and renders
as a centered dialog on web. The period picker is the odd one out, and the
inconsistency is most visible exactly where users interact with it most.

A second, pre-existing gap is reconciled here: the requirement listed presets
(this week, this quarter, this year, custom range) that the code never
implemented — it only offered This month / Last month / Last 30 / Last 90 / Year
to date. The relative presets are cheap to add and bring code and spec back in
line; a custom date-range picker needs a calendar UI (and a date-picker
dependency / native rebuild) and is deferred to its own change.

A third issue surfaced during implementation: the shared `BottomSheet` chose its
presentation purely by **platform** (`Platform.OS === 'web'`), not by **width**.
But the app already switches to the mobile tab layout below the desktop
breakpoint, so at mobile width in a browser every sheet — the period picker and
all transaction modals — still rendered as a desktop-style centered card. The
fix is centralized in `BottomSheet`: present the centered dialog only at
desktop width on web, and the bottom sheet at mobile width (native or narrow
web).

## What changes
- `theming-and-layout`: ADDED — shared transient surfaces MUST choose their
  presentation by form factor via the shared breakpoint helper: a bottom sheet at
  mobile width (native or a browser below the desktop breakpoint) and a centered
  dialog at desktop width on web. Fixes all sheets at once.
- `dashboard`: MODIFIED — the period picker's choices MUST be presented on the
  shared bottom-sheet surface (`BottomSheet`), matching the transaction modals:
  a sheet at mobile width and a centered dialog at desktop width on web. The
  inline chip trigger is unchanged, and it stays the single `PeriodPicker` shared
  by both dashboards.
- `dashboard`: MODIFIED — the offered presets are reconciled with the code to a
  defined, calendar-aligned set: **This week, This month, Last month, This
  quarter, This year, Last 30 days, Last 90 days**. Custom range is explicitly
  deferred to a later change.

## Impacted capabilities
- `theming-and-layout` (ADDED)
- `dashboard` (MODIFIED)

## Out of scope
- A custom date-range calendar picker (deferred — needs a date-picker UI).
- Restyling the trigger chip or moving the picker's position on the dashboard.
- Any backend change — this is a presentation/preset-list adjustment only.
