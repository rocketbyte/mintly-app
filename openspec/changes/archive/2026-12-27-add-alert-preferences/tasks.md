# Tasks — add-alert-preferences

## Implementation
- [x] Add `AlertPreferences` (`overBudget`, `largeTransaction`, `lowBalance`,
      `weeklySummary` booleans) to the `Me` type and `alertPreferences` to `UpdateMeInput`.
- [x] Add a `useAlertPreferences` hook that reads `me.alertPreferences` resolved with
      all-true defaults, and a `useUpdateAlertPreference` hook that optimistically writes
      the `/me` cache and persists a partial via `updateMe({ alertPreferences })`, reverting
      on error (mirrors `useUpdateTheme`).
- [x] In `app/(tabs)/budget.tsx`, drive each of the four Alerts switches from the resolved
      preference and call the update hook on toggle (map label → key).

## Tests
- [x] Existing frontend suite green (`npm test`, 43 passing) and `tsc --noEmit` clean.

## Cross-repo handoff
- [ ] Producer (`mywallet/add-alert-preferences`) deployed with `alertPreferences` accepted
      on `PATCH /me` before merging this side.
- [ ] Archive both change folders the same day.
