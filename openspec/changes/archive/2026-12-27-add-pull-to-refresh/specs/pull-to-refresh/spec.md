# Pull to Refresh — Delta

## ADDED Requirements

### Requirement: Pull-to-refresh on data screens
Every scrollable data screen MUST support a pull-to-refresh gesture on mobile platforms — dashboard, transactions, alerts, budget, and analysis detail. Pulling the screen down past the system threshold MUST re-fetch the data the screen is currently presenting and update it in place when the fetch resolves.

Refresh MUST target the data actually on screen — implemented by refetching the
**active** queries — so no screen has to declare which data to reload.

#### Scenario: User pulls the dashboard to refresh
- **Given** the user is on the dashboard with balances and budget showing
- **When** they pull down past the threshold and release
- **Then** the dashboard's balance, transactions, and budget data are refetched and the displayed values update when the requests resolve

#### Scenario: User pulls the transactions list to refresh
- **Given** the user is viewing the transactions list
- **When** they pull down past the threshold and release
- **Then** the transactions are refetched and the list reflects any new or changed rows

### Requirement: Visible refresh indicator and label
While a pull-to-refresh is in progress the app MUST show a refresh indicator
(spinner) and a textual label that reads "Pull to refresh" before the refetch is
running and "Refreshing…" while it runs. The indicator MUST use the app's accent
color and respect the active light/dark theme. The indicator MUST disappear once
the refetch settles (success or failure).

#### Scenario: Indicator reflects refresh state
- **Given** a data screen
- **When** the user triggers a pull-to-refresh
- **Then** a themed spinner with a "Refreshing…" label is shown until the refetch settles, after which it is hidden

#### Scenario: Failed refresh still clears the indicator
- **Given** a refresh is in progress and the network request fails
- **When** the request settles with an error
- **Then** the indicator is hidden (the screen is not left spinning indefinitely)

### Requirement: Default for new scrollable screens
New scrollable screens MUST get pull-to-refresh without bespoke wiring. The app
MUST provide a reusable refreshable scroll container that is the default building
block for new screens, and a shared refresh control that list-based screens
(`SectionList`/`FlatList`) attach to. Adding a new screen with the shared
container MUST yield a working pull-to-refresh with no extra code.

#### Scenario: A newly added screen refreshes by default
- **Given** a developer builds a new data screen using the shared refreshable
  scroll container
- **When** the screen renders on mobile
- **Then** pull-to-refresh works and refetches the screen's active data with no screen-specific refresh code

### Requirement: Non-pull platforms degrade gracefully
The refreshable container MUST render as a normal scroll view on platforms without
a pull-to-refresh gesture (web), and MUST NOT error or show a broken indicator
there. The absence of the gesture on web is acceptable.

#### Scenario: Web renders without pull-to-refresh
- **Given** the app running on web
- **When** a refreshable screen renders
- **Then** it scrolls normally and shows no pull-to-refresh control, with no errors
