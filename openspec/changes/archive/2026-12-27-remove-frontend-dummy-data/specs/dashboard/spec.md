# Dashboard — Delta

## ADDED Requirements

### Requirement: No fabricated values (zero state)
The dashboard MUST NOT invent placeholder or default values to fill empty data. Every aggregate (balance, total spent, budget cap, remaining, percentage, daily average, days) MUST be derived from backend data or the real calendar. For a first-time user with no transactions and no budget, every monetary value MUST render as 0 and category lists MUST be empty.

#### Scenario: Brand-new account shows zeros
- **Given** a user who has just signed in for the first time, with no transactions and no budget
- **When** the dashboard renders
- **Then** total spent, budget cap, remaining, and percentage all show 0 and the budget glance shows the "set a budget" CTA — no `3800` cap, no fabricated "days left", no invented pace

## MODIFIED Requirements

### Requirement: Budget glance
The dashboard MUST surface a compact view of budget progress for the current calendar month: total spent vs total budget, plus the two categories closest to or over their limits. The total budget, remaining, and percentage MUST come from the server-computed budget payload; when no budget is set they MUST be 0 (with no hardcoded default cap), and the "set a budget" CTA MUST be shown instead of progress numbers.

#### Scenario: No budget configured
- **Given** the user has not set a budget for the current month
- **When** the dashboard renders
- **Then** the budget glance shows a CTA to set a budget instead of progress numbers, and any cap/remaining values are 0 rather than a default

### Requirement: Balance summary
The dashboard MUST display income, expenses, and net for the selected period in the tenant's configured currency, taken directly from the backend balance aggregate (which is 0 when there are no transactions). Numbers MUST be formatted with appropriate locale-aware separators. Derived figures shown alongside the balance — daily average and days remaining — MUST be computed from the real calendar (days elapsed / remaining in the current month); daily average MUST be 0 when nothing has been spent. No pace/trend figure MAY be displayed unless it is derived from actual data.

#### Scenario: Currency from tenant profile
- **Given** the tenant's currency is `EUR`
- **When** the dashboard renders
- **Then** all monetary values use the Euro symbol and European grouping

#### Scenario: No spending yet
- **Given** a user with no transactions this period
- **When** the dashboard renders
- **Then** income, expenses, net, and daily average all show 0, and no fabricated pace figure is shown
