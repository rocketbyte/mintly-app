# Dashboard — Delta

## ADDED Requirements

### Requirement: Category breakdown matches the spent total
The dashboard category breakdown MUST be sourced from the period balance's `byCategory` aggregation, the same source as the "spent" total, so the breakdown's total equals the spent shown on the card.
The breakdown MUST NOT be limited by a client-side page size (it comes from a
server aggregation over the whole period). While the balance is still loading the
screen MAY fall back to summing the period's transactions, but the breakdown's
total and the spent card MUST remain consistent.

#### Scenario: Donut total equals the spent card
- **Given** the dashboard shows a period whose spent is $1,800
- **When** the Categories card renders from the balance `byCategory`
- **Then** the breakdown's total is $1,800 — the same value as the spent card — and the per-category amounts sum to it

#### Scenario: Large period is not undercounted
- **Given** a period with more than 200 transactions
- **When** the Categories card renders
- **Then** it reflects every category's spend from the server aggregation, not just the most recent 200 rows, and still matches the spent card
