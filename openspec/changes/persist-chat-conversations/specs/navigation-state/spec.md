# Navigation State — Delta

## MODIFIED Requirements

### Requirement: Refresh keeps the user's place
Refreshing the web app MUST keep the current page, the dashboard period, the transaction filters and search, and the open conversation. A new visit MUST start with the default period and filters. Signing out MUST clear all of them.

#### Scenario: Filtered list
- **Given** the transactions list filtered to "Groceries, last month"
- **When** the user refreshes
- **Then** the same filters are active and the same results load

#### Scenario: Period across midnight
- **Given** "This month" was selected yesterday
- **When** the app is used today
- **Then** the period includes today

#### Scenario: Earlier conversation
- **Given** an earlier conversation opened from History
- **When** the user refreshes
- **Then** that conversation opens again

#### Scenario: Another account in the same tab
- **Given** saved filters and a conversation of one user
- **When** a different user is signed in
- **Then** the filters are the defaults, and only the conversations of the new user can be seen
