# Design — add-pull-to-refresh

## Engine: native RefreshControl, not a custom gesture
All target screens scroll through either `ScrollView` (dashboard, alerts, budget,
analysis) or `SectionList` (transactions), and **both accept the `refreshControl`
prop**. React Native's `RefreshControl` is therefore the one engine that works
uniformly across every screen, on iOS and Android, without per-screen gesture
math. A bespoke Reanimated overscroll header would have to be re-integrated
separately for `SectionList` and is far more brittle — rejected for this change.

## What "refresh" does: refetch active queries
All server data is in TanStack Query. The refresh action calls:

```ts
queryClient.refetchQueries({ type: 'active' });
```

`type: 'active'` refetches exactly the queries the **currently mounted** screen is
observing — dashboard balance/budget, the transactions infinite list, alerts, etc.
This is why no screen needs to declare its keys: whatever the visible screen reads
is what gets refreshed. The promise resolves when all those refetches settle, which
drives the indicator's lifetime.

## Pieces
- `hooks/use-refresh.ts` — `useRefresh()` returns `{ refreshing, onRefresh }`.
  `onRefresh` sets `refreshing`, awaits `refetchQueries({ type: 'active' })`, and
  clears it in a `finally` so a failed refetch never leaves the spinner stuck.
- `components/AppRefreshControl.tsx`:
  - `useRefreshControl()` — builds a themed `<RefreshControl>` wired to
    `useRefresh()`: `tintColor`/`colors` = accent, `progressBackgroundColor` =
    card, `title` = "Pull to refresh" / "Refreshing…", `titleColor` = dim.
  - `RefreshableScrollView` — a `ScrollView` that injects that control. The
    default scroll container for new screens.
- List screens (`SectionList`/`FlatList`) pass `refreshControl={useRefreshControl()}`.

## Indicator / label
The native control supplies the spinner and (on iOS) the "Pull to refresh" /
"Refreshing…" title beneath it; on Android it renders the accent-tinted circular
spinner. We theme tint + title color so it matches light/dark. The label text and
spinner satisfy the "indicator + text" requirement; exact vertical ordering is the
platform-native layout. (A fully custom animated header is possible later but is
not worth the cross-list brittleness now.)

## Web
`RefreshControl` is inert under react-native-web, so `RefreshableScrollView`
degrades to a plain `ScrollView` with no gesture and no error — matching the
repo's web/native split. No `.web.tsx` override needed.

## Files
- `hooks/use-refresh.ts` (new)
- `components/AppRefreshControl.tsx` (new)
- `app/(tabs)/alerts.tsx`, `app/(tabs)/budget.tsx`, `app/(tabs)/transactions.tsx`,
  `components/dashboard/MobileDashboard.tsx`, `app/analysis/[id].tsx` (wire in)
