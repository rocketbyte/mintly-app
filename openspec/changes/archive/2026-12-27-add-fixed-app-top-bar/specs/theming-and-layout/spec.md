# Theming and Layout — Delta

## ADDED Requirements

### Requirement: Fixed app top bar (mobile surfaces)
On mobile surfaces (iOS, Android, and mobile web), the app MUST render a single
persistent top bar that is pinned inside the top safe area and does NOT scroll
with screen content. The bar MUST be shared across every authenticated tab
(Dashboard, Transactions, Chat, Alerts, Plan) — switching tabs MUST NOT change
or remove it.

The bar MUST contain, as a minimum: the Mintly brand mark, the wallet switcher,
an alerts affordance with an unread-count badge, and a profile/account affordance
that opens the account menu (theme toggle, budget/plan, sign-out). The wallet
switcher MUST preserve its existing behavior: a static "My Wallet" label for
single-wallet users and a tappable wallet picker for users with more than one
wallet.

Per-screen, content-specific controls (e.g. the dashboard period picker, the
transactions filter bar) MUST remain within each screen's own scroll area and
MUST NOT be moved into the fixed bar.

#### Scenario: Bar stays pinned while scrolling
- **Given** an authenticated mobile user on the dashboard with content taller than the viewport
- **When** the user scrolls the dashboard to the bottom
- **Then** the top bar — including the wallet switcher and profile button — remains fixed in place and does not scroll away

#### Scenario: Bar persists across tabs
- **Given** the user is on the Dashboard tab
- **When** they switch to the Transactions, Chat, Alerts, or Plan tab
- **Then** the same fixed top bar remains visible with the wallet switcher and profile button

#### Scenario: Profile button opens the account menu
- **Given** the fixed top bar is visible
- **When** the user taps the profile/avatar button
- **Then** the account menu opens with theme toggle, budget/plan, and sign-out actions

#### Scenario: Alerts affordance reflects unread count
- **Given** there are unread alerts
- **When** the top bar renders
- **Then** the alerts affordance shows the unread count, and tapping it navigates to the Alerts tab

### Requirement: Read-only wallet notice is pinned in the top bar
When the active wallet is another member's wallet (read-only), the app MUST show
a professional read-only notice within the fixed top bar identifying whose wallet
is being viewed. The notice MUST stay pinned (not scroll away) for as long as the
read-only wallet is active, and MUST disappear when the user switches back to
their own wallet.

#### Scenario: Member views a shared wallet
- **Given** the user has switched to a wallet shared with them as a member
- **When** any tab renders
- **Then** the fixed top bar shows a professional read-only notice naming the wallet owner, pinned above the scrolling content

#### Scenario: Switching back clears the notice
- **Given** the read-only notice is shown for a shared wallet
- **When** the user switches back to "My Wallet"
- **Then** the read-only notice is removed from the top bar

## MODIFIED Requirements

### Requirement: Safe area handling
Screens with edge content (auth, onboarding) MUST respect
`react-native-safe-area-context` insets on mobile so content never collides with
the notch, dynamic island, or home indicator.

Within the authenticated tab layout, the **fixed app top bar owns the top safe
-area inset**. Individual tab screens MUST NOT additionally claim the top inset
(doing so would double-pad the layout); they consume only the insets the top bar
does not provide (e.g. the bottom inset where relevant). Pushed full-screen
routes outside the tab layout (e.g. the analysis detail screen) remain
responsible for their own safe-area insets.

#### Scenario: Tab screen does not double-pad the top
- **Given** the fixed top bar is rendered and owns the top inset
- **When** a tab screen (Dashboard, Transactions, Chat, Alerts, Plan) renders
- **Then** its content begins directly below the top bar with no extra status-bar-height gap
