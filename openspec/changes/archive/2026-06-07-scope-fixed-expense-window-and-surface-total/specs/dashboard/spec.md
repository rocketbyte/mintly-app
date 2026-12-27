# Dashboard — Delta

## ADDED Requirements

### Requirement: Period fixed-expense total
The "Spent this period" card MUST display a fixed-expenses stat alongside its
existing remaining / daily-average stats. The value MUST be the period's
fixed-expense total as returned by the balance endpoint (`fixedExpenses`) — the
client MUST NOT recompute it from individual transactions. The stat MUST be
present whenever the card renders, showing `0` (formatted) when the period has no
fixed expenses, so the layout slot is stable. The value MUST update when the
selected period changes (driven by the same balance query key).

#### Scenario: Card shows the period fixed-expense total
- **Given** the selected period's balance reports `fixedExpenses: 1200`
- **When** the "Spent this period" card renders
- **Then** it shows a fixed-expenses stat formatted as the tenant's currency for 1,200, beside remaining and daily average

#### Scenario: Period changes
- **Given** the card is showing this month's fixed-expense total
- **When** the user switches the period to last month
- **Then** the fixed-expenses stat updates to last month's total from the refetched balance

#### Scenario: No fixed expenses in the period
- **Given** the selected period's balance reports `fixedExpenses: 0`
- **When** the card renders
- **Then** the fixed-expenses stat is shown as zero rather than hidden
