# Dashboard — Delta

## ADDED Requirements

### Requirement: Mobile header account menu
The mobile dashboard header MUST render an account-menu affordance (e.g. an avatar or kebab icon) in the top-right. Tapping it MUST open a menu surface (bottom sheet, modal, or platform-equivalent) containing, at minimum:

- The signed-in user's email (or the literal string "Signed in" when the email is unavailable).
- A theme-toggle row, parity with the web sidebar's existing theme toggle.
- A "Sign out" row that initiates the confirmation flow described in the `authentication-client` capability's `Sign-out` requirement.

The menu MUST be reachable without leaving the dashboard tab. The menu MUST close on background tap, on cancellation of the sign-out dialog, or after a successful sign-out.

The web layout MUST remain unchanged — the existing sidebar already exposes sign-out and the theme toggle, so the new affordance is mobile-only.

#### Scenario: Menu opens with current email and toggles
- **Given** the user is signed in with email `user@example.com` on mobile
- **When** they tap the header menu icon
- **Then** the menu surface opens, the email is shown at the top, the theme-toggle row reflects the current theme, and a "Sign out" row is visible

#### Scenario: Menu closes on background tap
- **Given** the menu is open
- **When** the user taps outside the menu surface
- **Then** the menu closes without invoking sign-out or changing the theme

#### Scenario: Web layout untouched
- **Given** a web build
- **When** the dashboard renders
- **Then** no new header menu affordance is shown; sign-out and theme toggle remain in the existing sidebar
