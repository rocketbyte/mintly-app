# Transactions List — Delta

## ADDED Requirements

### Requirement: Mark as recurrent
The per-row "more options" sheet MUST offer a recurrent toggle. Its label MUST
reflect the row's current state — "Mark as recurrent" when the row is not
recurrent, and "Unmark recurrent" when it is. Selecting it MUST patch the
transaction's `isRecurrent` (the opposite of its current value) via
`PATCH /transactions/:id` and update the visible row in place optimistically,
rolling back if the request fails.

#### Scenario: User marks a transaction recurrent
- **Given** a transaction that is not yet recurrent
- **When** the user opens the row's ⋮ menu and taps "Mark as recurrent"
- **Then** the row shows the recurrent indicator immediately and `PATCH /transactions/:id` is called with `{ isRecurrent: true }`

#### Scenario: User unmarks a recurrent transaction
- **Given** a transaction already flagged recurrent
- **When** the user opens the ⋮ menu and taps "Unmark recurrent"
- **Then** the indicator is removed from the row and `PATCH /transactions/:id` is called with `{ isRecurrent: false }`

### Requirement: Recurrent indicator
A transaction whose `isRecurrent` is `true` MUST display a distinct, stable
indicator (icon) on its row, visually separate from the category badge, amount,
and any fixed-expense indicator. Transactions that are not recurrent MUST NOT
show the indicator.

#### Scenario: Recurrent transaction is visually distinguished
- **Given** a list containing one recurrent transaction and several non-recurrent ones
- **When** the list renders
- **Then** only the recurrent row shows the recurrent indicator icon
