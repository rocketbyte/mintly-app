# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Recent activity
The dashboard MUST show the most recent N (default 5) transactions for the selected period, each showing merchant, amount with sign, category, and date. Tapping an item MUST navigate to the transaction detail (or the transactions list scoped to that item — v1 may use either). Transactions that belong to a recurring group MUST display an additional "recurring" pill; tapping the pill MUST scope the transactions list to that group's `recurringGroupId`.

#### Scenario: Netflix row in recent activity
- **Given** the most recent Netflix charge is part of group `rg_netflix_abc`
- **When** the dashboard renders that row
- **Then** the row shows a "recurring" pill, and tapping the pill navigates to the transactions list filtered to `rg_netflix_abc`
