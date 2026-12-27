# Dashboard — Delta

## ADDED Requirements

### Requirement: Daily average excludes fixed expenses
The "Daily avg" stat MUST be the period's **variable (non-fixed) expense** total
divided by the number of days elapsed, so it reflects real day-to-day
discretionary spending rather than committed fixed costs. The variable-expense
total MUST come from the backend balance endpoint's `variableExpenses` field
(which honors the selected period filter) and MUST NOT be recomputed from
individual transactions on the client. The divisor MUST track the month's
progress — e.g. on the 7th of the month the average divides by 7.

#### Scenario: Daily average reflects only variable spend
- **Given** the selected period reports `debits: 1800` with `variableExpenses: 600`, on the 6th day of the period
- **When** the "Daily avg" stat renders
- **Then** it shows 100 (600 ÷ 6), not 300 (1800 ÷ 6)

#### Scenario: All-fixed period averages zero
- **Given** the period's expenses are entirely fixed (`variableExpenses: 0`)
- **When** the "Daily avg" stat renders
- **Then** it shows 0
