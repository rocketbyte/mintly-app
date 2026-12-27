# App Bootstrap — Delta

## MODIFIED Requirements

### Requirement: Splash blocks UI until ready
A continuous loading screen MUST cover the app until all launch prerequisites are
met: (a) all required fonts have loaded, (b) `authStatus` has resolved out of
`Unknown`, and (c) when `authStatus` is `Authenticated`, every request in the
**required first-paint data set** has settled. A request counts as settled when
it has either succeeded or failed — a failed required request MUST NOT hold the
gate open indefinitely. When `authStatus` is `Unauthenticated`, condition (c)
does not apply and the auth stack renders as soon as (a) and (b) hold.

The loading screen begins as the native splash and, once fonts load, hands off
seamlessly (no blank frame, same background) to an in-app overlay that can show
the phase label. The native splash MUST NOT be dismissed before the in-app
overlay is painted.

The required first-paint data set is the minimum needed to render the first
authenticated screen without visible backfill: the session identity (`/me`), the
tenant profile (`/tenants/me`), the wallet list, and the dashboard's own data
(balance, dashboard transactions, budget, alerts). Secondary/derived content
(AI notes, analyses) is explicitly excluded and MAY arrive after first paint.

Once all applicable conditions are met, the splash MUST be hidden in the same
frame the app paints its first real screen, and that screen MUST already contain
the required data.

#### Scenario: Cold start with cached auth
- **Given** a previously signed-in user opens the app
- **When** fonts load and Firebase reports the cached user within the timeout window
- **Then** the loading screen remains until the required first-paint data set has settled
- **And** the splash then hides and the user lands on the fully-populated main tabs

#### Scenario: A required request fails at launch
- **Given** an authenticated user whose dashboard request returns an error at launch
- **When** every other required request has settled
- **Then** the gate opens rather than hanging, and the app renders its first screen with the errored section in its own empty/error state

## ADDED Requirements

### Requirement: Phase-aware loading indicator
While the launch gate is closed, the loading screen MUST display a human-readable
label describing the stage currently blocking readiness, derived from the
bootstrap sequence. At minimum the app MUST distinguish these phases:

1. Preparing the app (fonts / assets not yet loaded)
2. Validating the session (auth state still `Unknown`)
3. Loading the wallet (authenticated; identity/tenant/wallet not yet settled)
4. Loading the data (wallet known; dashboard data not yet settled)

The label MUST advance forward through the phases as each completes and MUST be
localized through the existing translation catalog (no hard-coded English
strings). The label MUST reflect the actual current stage, never a fixed string.

#### Scenario: Label tracks the active stage
- **Given** an authenticated cold start
- **When** the identity and tenant have loaded but the dashboard data has not
- **Then** the loading label reads the "loading the data" phase, not "validating the session"

#### Scenario: Offline / auth timeout
- **Given** the device has no connectivity and auth has not resolved
- **When** the 5-second auth timeout has not yet elapsed
- **Then** the loading label reads the "validating the session" phase

### Requirement: Presentation preferences hydrate before first paint
The theme and language preferences are account-scoped (`/me`) but MUST be cached
locally and restored at store creation so the **first painted frame is already
in the correct theme and language** — no light→dark flash and no wrong-language
loading text. The launch gate MUST NOT reveal any frame (loading overlay
included) until this local hydration has completed; when local storage is
unavailable the gate MUST NOT block on it. When `/me` later resolves, its values
reconcile with the cached ones (a no-op when they match) and refresh the cache
for the next launch. On the first-ever launch (no cache yet), the loading screen
MAY use device/default values until `/me` resolves.

#### Scenario: Returning dark-mode user relaunches
- **Given** a user whose last session persisted `theme = dark`
- **When** the app cold-starts
- **Then** the very first visible frame (the loading overlay) is dark, and the app never appears light first

#### Scenario: Loading text matches the saved language
- **Given** a user whose persisted language is Spanish
- **When** the loading screen appears before `/me` resolves
- **Then** the phase labels are rendered in Spanish

### Requirement: Soft reveal without post-paint reflow
When the launch gate opens, the first real screen MUST become visible via a soft
transition (a brief opacity fade-in) rather than an instant hard cut. After that
first paint, the required first-paint data set MUST NOT cause a further
data-driven re-render or layout shift — the values are already resolved and
present when the screen mounts. Loading placeholders for the required set MUST
NOT appear on the first authenticated screen (they were satisfied by the gate).

#### Scenario: First paint is stable
- **Given** an authenticated cold start whose required data has settled
- **When** the first screen fades in
- **Then** the balance, recent transactions, and budget are present in that first paint
- **And** no spinner or skeleton for those sections appears, and the layout does not jump as additional required responses arrive
