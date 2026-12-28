# persist-navigation-state

**Depends on** `clarify-dashboard-budget-status`: built on top of it, so all the screen changes stay
together.

## Why
Refreshing the page, or signing in from a link, loses the user's place. Filters, the
dashboard period and the chat reset; deep links end on the dashboard; the back button
does nothing on a page opened directly; and hosting serves the dashboard's HTML for
every address.

## What changes
- `navigation-state` (new): what survives a refresh, how back behaves, and which menu
  entry is highlighted. The desktop menu now also shows on Settings.
- `app-bootstrap`: return to the requested page after sign-in; wait for the saved wallet
  before loading its data.

## Impacted capabilities
- `navigation-state` (ADDED), `app-bootstrap` (ADDED requirements)

## Out of scope
- Restoring scroll position, open sheets or half-filled forms.
- Syncing view state between devices or tabs.

## Cross-repo
None.
