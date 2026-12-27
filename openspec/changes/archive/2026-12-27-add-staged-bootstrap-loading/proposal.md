# add-staged-bootstrap-loading

## Why
Today the launch gate (`app/_layout.tsx`) hides the splash as soon as fonts load
and `authStatus` leaves `Unknown`, then drops the user onto the tabs while
`/me`, `/tenants/me`, wallets, and the dashboard queries are still in flight.
Each query resolves on its own schedule, so the first screen paints empty and
then visibly re-lays-out several times as data pops in — the "reloading" flicker
the user sees. The loading text is also uninformative ("Connecting…"), giving no
signal about whether auth, the wallet, or the data is the thing being waited on.

We want the app to hold a single, descriptive loading screen until the last
required request has settled, then reveal the fully-populated first screen once,
with a soft fade — and no further layout-shifting updates after that first paint.

## What changes
- `app-bootstrap`: MODIFIED — the launch gate is extended past auth+fonts to also
  wait for the **required first-paint data set** to settle before the first real
  screen renders. Settled means every required query has either succeeded or
  errored (a failed request must not hang the gate forever).
- `app-bootstrap`: ADDED — the loading screen MUST show a phase label reflecting
  what is currently blocking (validating your session, loading your wallet,
  loading your data), driven by the current bootstrap stage.
- `app-bootstrap`: ADDED — once the gate opens, the first real screen MUST fade
  in softly and MUST NOT trigger a follow-up data-driven re-render/layout shift
  for the required set; that data is already present at first paint.

## Impacted capabilities
- `app-bootstrap` (MODIFIED + ADDED)

## Out of scope
- Per-screen skeleton loaders for *non-required* / secondary data (e.g. AI notes,
  analysis) — those may still stream in after first paint; only the required
  first-paint set is gated.
- Background refetches after the app is up (pull-to-refresh, stale refetch,
  wallet switch) — this change governs the cold-launch first paint only.
- Any backend contract change. The required set is assembled from existing
  endpoints; nothing new is requested from the server.

## Cross-repo
This change is mintly-app-local (`--no-pair`). It only reorders and gates client
render timing over existing API responses; the backend has no contract to change.
