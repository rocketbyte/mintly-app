# Dashboard — Delta

## ADDED Requirements

### Requirement: Spending glance leads on mobile
On mobile, the "Spent this period" budget glance MUST be the first card after
the period picker (and the Gmail-link prompt when shown), with the balance
summary immediately after it. Both MUST remain above the fold; the reorder
changes emphasis, not availability.

#### Scenario: Opening the dashboard
- **Given** a signed-in user on mobile with a configured budget
- **When** the dashboard renders
- **Then** the first summary card is "Spent this period" (amount, budget limit, stacked category bar, projected/daily-avg/fixed stats), followed by the balance card
