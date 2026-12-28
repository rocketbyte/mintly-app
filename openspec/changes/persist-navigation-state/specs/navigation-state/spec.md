# Navigation State — Delta

## ADDED Requirements

### Requirement: Refresh keeps the user's place
Refreshing the web app MUST keep the current page, the dashboard period, the transaction filters and search, and the chat conversation. A new visit MUST start with defaults, and signing out MUST clear them.

#### Scenario: Filtered list
- **Given** the transactions list filtered to "Groceries, last month"
- **When** the user refreshes
- **Then** the same filters are active and the same results load

#### Scenario: Period across midnight
- **Given** "This month" was selected yesterday
- **When** the app is used today
- **Then** the period includes today

#### Scenario: Another account in the same tab
- **Given** saved filters and chat of one user
- **When** a different user is signed in
- **Then** the filters are the defaults and the chat is empty

### Requirement: Back always works
A back control MUST return to the previous page, or to a sensible parent page when the page was opened directly.

#### Scenario: Settings opened from a link
- **Given** Settings is the first page opened
- **When** the user presses Back
- **Then** the dashboard opens

### Requirement: The menu shows the current page
The desktop menu MUST be visible on every page it leads to, MUST highlight exactly the entry for the current page, and selecting it again MUST NOT add to the history. Every entry MUST be a real link that works with the keyboard.

#### Scenario: Plan
- **When** the user opens Plan
- **Then** only Plan is highlighted

#### Scenario: Keyboard
- **Given** the focus is on the Plan entry
- **When** the user presses Enter
- **Then** Plan opens

### Requirement: Every address loads its own page
Opening or refreshing any valid address MUST load that page's own document, and an unknown address MUST lead to the dashboard.

#### Scenario: Refresh on an insight
- **Given** an insight's address
- **When** it is refreshed on the hosted app
- **Then** the insight opens without showing the dashboard first
