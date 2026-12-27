# Dashboard — Delta

## ADDED Requirements

### Requirement: Balance matches the selected period
For the current month the dashboard MUST show the budget balance, stating when it is based on income. For any other period, without a budget, or when budget values are hidden, it MUST show income minus expenses for that period.

#### Scenario: Last month
- **Given** last month had 3,000 of income and 2,000 of expenses
- **When** the user selects "Last month"
- **Then** the balance shows 1,000

### Requirement: Budget progress needs a single month
Progress against the monthly budget MUST be shown only when the selected period lies within one calendar month.

#### Scenario: Last 90 days
- **When** the user selects "Last 90 days"
- **Then** total spending appears without a budget limit or progress
