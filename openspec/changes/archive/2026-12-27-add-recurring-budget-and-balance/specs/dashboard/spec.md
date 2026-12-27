# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Budget glance
The dashboard MUST surface a compact view of budget progress for the current calendar month: total spent vs total budget, the remaining balance, plus the two categories closest to or over their limits. The total budget and remaining balance MUST come from the server-computed budget payload (`totalBudget` and `balance`), NOT from a hardcoded client default. When the shown budget was carried forward from a prior month, the glance MAY indicate so.

#### Scenario: No budget configured
- **Given** the user has never set a budget
- **When** the dashboard renders
- **Then** the budget glance shows a CTA to set a budget instead of progress numbers

#### Scenario: Balance comes from the server
- **Given** the server returns a budget with `totalBudget: 3800` and `balance: 2559.50`
- **When** the budget glance renders
- **Then** it shows `$3,800` as the cap and `$2,559.50` (or its labeled equivalent) as remaining, with no `3800` fallback applied

### Requirement: Refresh on focus
When the dashboard tab regains focus, the app MUST refresh balance and recent transactions if more than a configured staleness window (default 60 seconds) has passed since the last fetch. Additionally, after the user saves a budget, the dashboard's budget glance MUST reflect the new limits and balance without requiring an app restart.

#### Scenario: Glance updates after save
- **Given** the dashboard shows a $3,000 cap
- **When** the user saves a new $4,000 budget on the setup screen and returns
- **Then** the dashboard budget glance shows the $4,000 cap and the recomputed balance
