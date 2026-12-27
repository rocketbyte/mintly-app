# Tasks — add-staged-bootstrap-loading

## Implementation
- [x] Add a `BootstrapPhase` type (`'preparing' | 'validating-session' | 'loading-wallet' | 'loading-data' | 'ready'`) and a `useBootstrapStatus(fontsLoaded)` hook that derives `{ phase, ready }` from: `fontsLoaded`, `authStatus`, and the settled state of the required first-paint queries (`useMe`, `useTenant`, `useWallets`, and the dashboard set — balance, dashboard transactions, budget, fixed-expenses summary, spending pace, alerts — all for the current period). "Settled" = `isSuccess || isError` (not just success), so a failed required request still opens the gate. The pure reducer lives in `hooks/bootstrap-phase.ts` (React-free, unit-testable).
- [x] Restructure `app/_layout.tsx` so the `QueryClientProvider` always mounts and the loading gate lives in a `RootNavigator` child *inside* it. Keep `LanguageSync` / `ThemeSync` mounted so preferences are applied before first paint.
- [x] Replace the fonts/auth-only early-return loader with a `BootstrapOverlay` that covers the always-mounted Stack until `ready`, then fades out. Unauthenticated users skip the data phases (gate opens after fonts + auth resolve). Route gating runs underneath so the correct group is mounted when the overlay lifts.
- [x] Render a localized phase label from `useBootstrapStatus().phase` instead of the hard-coded "Loading fonts…" / "Connecting…" strings.
- [x] Add a soft fade-in (opacity, 250ms) — the overlay fades out once when the gate opens, revealing the fully-populated screen behind it.
- [x] Required-set queries are fetched by the gate and dedupe with the dashboard's own calls (same keys/period), so no required-set spinner or reflow appears on the first authenticated screen. Secondary content (AI notes, analyses) still streams in as before.

## i18n
- [x] Added `bootstrap.preparing / validatingSession / loadingWallet / loadingData` to both `lib/i18n/messages/en.ts` and `es.ts`.

## Preference pre-hydration (no launch flash)
- [x] Persist `theme` and `language` to AsyncStorage on change (`ui.slice` `setDark` / `setLanguage`), mirroring the wallet-slice pattern (web `window` guard included).
- [x] Hydrate both from storage at store creation and expose a `prefsHydrated` flag; fold it into the gate's `preparing` phase and hold the native splash until it is true — so the first painted frame (overlay included) is already in the correct theme + language. `/me` still reconciles via `useSyncTheme` / `useSyncLanguage` (a no-op when the cache matches).

## Tests
- [x] Unit tests for `resolveBootstrapPhase` (10 cases) covering every phase transition, the "failed required request still opens the gate" case, and the "hard /me failure opens the gate" case. Test glob broadened to include `hooks/__tests__`. Full suite: 42 passing.
- [x] `tsc --noEmit` clean; `expo export --platform web` bundles all routes with no import/runtime errors.
- [ ] Manual on-device check: cold launch shows advancing phase labels and the dashboard fades in once with balance/transactions/budget present and no visible reflow. _(Left for a device/simulator run.)_

## Cross-repo handoff
- [ ] None — mintly-app-local change; no backend contract involved.
