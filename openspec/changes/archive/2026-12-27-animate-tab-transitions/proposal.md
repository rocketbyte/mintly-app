# animate-tab-transitions

## Why
On mobile, switching bottom tabs swaps screens instantly with no transition, which
reads as web-like and abrupt. A soft cross-fade between tab screens makes
navigation feel like a native app, consistent with the bottom-sheet motion work.

## What changes
- `theming-and-layout` (MODIFIED "Mobile navigation = bottom tabs"): mobile tab
  switches MUST use a soft fade transition between screens.
- Implementation: set `animation: 'fade'` on the mobile `Tabs` `screenOptions`
  (React Navigation bottom-tabs v7). The web sidebar layout is unaffected.

## Impacted capabilities
- `theming-and-layout` (MODIFIED)

## Out of scope
- Web navigation (sidebar) — no transition change.
- Per-screen custom transitions or shared-element animations.

## Cross-repo
Frontend-only.
