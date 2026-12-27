# Transactions List — Delta

## ADDED Requirements

### Requirement: Recurring group filter
The transactions screen MUST accept a `recurringGroupId` filter, applied either via the "Recurring" filter chip (which lists the user's known groups) or via deep-link from a recurring pill elsewhere in the app. When active, the list MUST contain only transactions whose `recurringGroupId` matches. Clearing the filter MUST restore the full list.

#### Scenario: User taps a recurring pill on the dashboard
- **Given** a Netflix recurring pill on the dashboard
- **When** the user taps it
- **Then** the app navigates to Transactions with the `recurringGroupId` filter set to Netflix's group id and the list shows only Netflix rows
