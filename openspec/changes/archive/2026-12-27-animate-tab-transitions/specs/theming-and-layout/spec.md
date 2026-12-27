# Theming and Layout — Delta

## MODIFIED Requirements

### Requirement: Mobile navigation = bottom tabs
Mobile platforms (iOS, Android) MUST use a bottom tab bar with at least:
Dashboard, Transactions, Chat, Alerts. The alerts tab MUST render an unread-count
badge. Switching tabs MUST animate the screen change with a soft transition (e.g.
shift or fade), not an instant swap, so navigation feels native.

#### Scenario: Switching tabs animates between screens
- **Given** a mobile user on the Dashboard tab
- **When** they tap the Transactions tab
- **Then** the screen transitions to Transactions with a soft animation rather than swapping instantly

#### Scenario: Alerts tab badge
- **Given** there are unread alerts
- **When** the bottom tab bar renders
- **Then** the Alerts tab shows an unread-count badge
