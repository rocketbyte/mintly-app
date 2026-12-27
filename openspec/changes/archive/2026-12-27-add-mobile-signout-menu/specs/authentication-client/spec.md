# Authentication (Client) — Delta

## MODIFIED Requirements

### Requirement: Sign-out
The app MUST expose a sign-out action that calls Firebase `signOut` and lets the root layout's auth subscription react. The sign-out action MUST NOT manually redirect or clear store state — that is the bootstrap layer's job.

On **mobile** builds, a sign-out trigger MUST be discoverable from the primary navigation surface without requiring the user to drill into a settings sub-screen. The dashboard header MUST expose a menu affordance (e.g. an avatar or kebab icon, top-right) that opens a menu surface containing a "Sign out" row. The pre-existing sign-out control inside the budget-setup screen MAY remain as a secondary path.

On **web** builds, the existing sidebar sign-out item satisfies this requirement and MUST be preserved.

Sign-out MUST be guarded by a confirmation dialog ("Sign out of MyWallet?") with cancel and confirm options. Cancel MUST close the dialog without invoking `signOut`. Confirm MUST invoke `signOut` exactly once and dismiss the menu.

#### Scenario: Mobile user signs out from the dashboard header
- **Given** an authenticated user on the mobile dashboard
- **When** they tap the header menu icon, then tap "Sign out", then confirm in the dialog
- **Then** Firebase `signOut` is invoked exactly once and the root auth subscription navigates the user back to the auth screen

#### Scenario: Mobile user opens the menu and cancels sign-out
- **Given** the sign-out confirmation dialog is shown
- **When** the user taps "Cancel"
- **Then** the dialog closes, `signOut` is NOT called, and the user remains on the dashboard

#### Scenario: Sign-out is reachable without leaving the tab bar
- **Given** an authenticated mobile user on the dashboard tab
- **When** they want to sign out
- **Then** the trigger is reachable from the current tab — no navigation into Budget Setup or any other tab is required
