# Dashboard — Delta

## MODIFIED Requirements

### Requirement: Period fixed-expense total
The "Spent this period" card MUST display a fixed-expenses stat alongside its
existing remaining / daily-average stats. Its value MUST be the `total` returned
by the dedicated fixed-expense summary endpoint (`GET /transactions/fixed-expenses`)
— the de-duplicated total of the user's fixed expenses across the previous and
current calendar month (an expense recurring in both months counted once). The
client MUST read it from that endpoint's own TanStack Query cache entry (separate
from the balance query) and MUST NOT recompute it from individual transactions.

This stat MUST NOT change when the dashboard period picker changes (the figure is
period-independent). It MUST refresh after a transaction is marked/unmarked fixed
(the fixed-expense query is invalidated alongside the other transaction-derived
caches). The stat MUST be present whenever the card renders, showing `0`
(formatted) when the endpoint reports none, so the layout slot is stable.

#### Scenario: Card shows the cross-month fixed-expense total
- **Given** `GET /transactions/fixed-expenses` returns `{ total: 1260 }`
- **When** the "Spent this period" card renders
- **Then** it shows a fixed-expenses stat formatted as the tenant's currency for 1,260, beside remaining and daily average

#### Scenario: Period change does not affect the stat
- **Given** the card is showing the fixed-expense total
- **When** the user switches the dashboard period (e.g. to "This week" or "Last quarter")
- **Then** the fixed-expenses stat is unchanged (it is sourced from its own period-independent query)

#### Scenario: Updates after marking a transaction fixed
- **Given** the card is showing the current fixed-expense total
- **When** the user marks another transaction as a fixed expense
- **Then** the fixed-expense summary query is invalidated and the stat reflects the new total on refetch

#### Scenario: No fixed expenses
- **Given** `GET /transactions/fixed-expenses` returns `{ total: 0 }`
- **When** the card renders
- **Then** the fixed-expenses stat is shown as zero rather than hidden
