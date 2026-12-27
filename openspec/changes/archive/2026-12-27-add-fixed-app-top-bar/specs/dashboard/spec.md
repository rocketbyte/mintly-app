# Dashboard — Delta

## ADDED Requirements

### Requirement: Dashboard header carries only the period picker
The dashboard's in-content header MUST NOT display a time-of-day greeting, the
wallet switcher, or the account/avatar button. Wallet identity, the read-only
notice, and the account menu are provided by the fixed app top bar (see
`theming-and-layout`). The dashboard header MUST retain the period picker that
scopes the screen's aggregate values.

#### Scenario: No greeting on the dashboard
- **Given** an authenticated user opens the dashboard
- **When** the dashboard header renders
- **Then** no time-of-day greeting (e.g. "Good morning, …") is shown

#### Scenario: Wallet switcher and avatar are not duplicated in the dashboard
- **Given** the fixed top bar already shows the wallet switcher and profile button
- **When** the dashboard header renders
- **Then** it does not render its own wallet switcher or avatar, only the period picker
