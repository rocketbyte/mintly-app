# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Fixed app top bar (mobile surfaces)
On mobile surfaces (iOS, Android, and mobile web), the app MUST render a single
persistent top bar that is pinned inside the top safe area and does NOT scroll
with screen content. The bar MUST be shared across every authenticated tab
(Dashboard, Transactions, Chat, Alerts, Plan) — switching tabs MUST NOT change
or remove it.

The bar MUST contain, as a minimum: the Mintly brand mark, the wallet switcher,
an alerts affordance with an unread-count badge, and a profile/account affordance.
The profile affordance MUST navigate to the dedicated Account & Settings screen.
The wallet switcher MUST preserve its existing behavior: a static "My Wallet"
label for single-wallet users and a tappable wallet picker for users with more
than one wallet.

Per-screen, content-specific controls (e.g. the dashboard period picker, the
transactions filter bar) MUST remain within each screen's own scroll area and
MUST NOT be moved into the fixed bar.

#### Scenario: Bar stays pinned while scrolling
- **Given** an authenticated mobile user on the dashboard with content taller than the viewport
- **When** the user scrolls the dashboard to the bottom
- **Then** the top bar — including the wallet switcher and profile button — remains fixed in place and does not scroll away

#### Scenario: Profile button opens Account & Settings
- **Given** the fixed top bar is visible
- **When** the user taps the profile/avatar button
- **Then** the Account & Settings screen opens

#### Scenario: Alerts affordance reflects unread count
- **Given** there are unread alerts
- **When** the top bar renders
- **Then** the alerts affordance shows the unread count, and tapping it navigates to the Alerts tab

## ADDED Requirements

### Requirement: Account & Settings screen
The app MUST provide a dedicated Account & Settings screen, separate from the
Plan (budget) screen, that hosts personal/account preferences: the signed-in
identity and sign-out, the light/dark appearance toggle, the UI language picker,
and the email-sync (Gmail) connection. On mobile it MUST be reachable from the
top bar's profile affordance; on web it MUST be reachable from the sidebar. As a
pushed full-screen route (no tab bar), it MUST provide its own back affordance.

Account/preference controls MUST NOT also live on the Plan screen — Settings is
their single home (sign-out MAY additionally remain on the web sidebar as a
shortcut).

#### Scenario: Opening settings from the avatar
- **Given** an authenticated mobile user
- **When** they tap the profile avatar in the top bar
- **Then** the Account & Settings screen opens with Account, Appearance, Language, and Email-sync sections, and a back control returns to the previous screen

#### Scenario: Settings reachable on web
- **Given** an authenticated web user viewing the sidebar
- **When** they click the Settings entry
- **Then** the Account & Settings screen opens
