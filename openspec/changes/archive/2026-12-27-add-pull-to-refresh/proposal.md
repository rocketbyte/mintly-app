# add-pull-to-refresh

## Why
The app has no way to manually refresh a screen's data. TanStack Query refetches
on its own staleness timer (and not at all on web focus, by config), so a user
looking at the dashboard, transactions, alerts, or budget can be staring at stale
numbers with no gesture to pull fresh data. On mobile, pull-to-refresh is the
expected, universal affordance for exactly this. We want it on every data screen,
and on by default for any screen added later.

## What changes
- New capability `pull-to-refresh`: every scrollable data screen MUST support
  pull-to-refresh on mobile (iOS/Android). Pulling down past a threshold MUST
  refetch the data the screen is currently showing and MUST surface a visible
  refresh indicator with a "Pull to refresh" / "Refreshing…" label until the
  refetch settles.
- Refresh is generic: it refetches the **active** queries (those the visible
  screen has mounted), so it works for any screen without per-screen wiring of
  which keys to refetch.
- A reusable `RefreshableScrollView` becomes the default scroll container for new
  screens, so pull-to-refresh is automatic; list-based screens (`SectionList`/
  `FlatList`) opt in by passing the shared refresh control.
- Wire it into the existing data screens: dashboard, transactions, alerts,
  budget, and analysis detail.

## Impacted capabilities
- `pull-to-refresh` (ADDED)

## Out of scope
- Web pull-to-refresh. The gesture is mobile-only; on web the control is inert
  (consistent with the repo's web/native split). A web refresh affordance can be
  a later change.
- Background auto-refresh / polling changes — staleTime and focus behavior are
  unchanged.
- The chat screen (a streaming conversation, not a refetchable data list).

## Cross-repo
Frontend-only. No backend contract changes; refresh reuses existing GET endpoints
via the existing query hooks.
