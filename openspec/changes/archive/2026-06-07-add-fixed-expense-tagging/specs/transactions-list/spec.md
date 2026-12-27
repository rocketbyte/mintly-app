# Transactions List — Delta

## ADDED Requirements

### Requirement: Mark as fixed expense
The per-row "more options" sheet MUST offer a fixed-expense toggle. Its label
MUST reflect the row's current state — "Mark as fixed expense" when the row is
not flagged, and "Unmark fixed expense" when it is. Selecting it MUST patch the
transaction's `isFixedExpense` (the opposite of its current value) via
`PATCH /transactions/:id` and update the visible row in place optimistically,
rolling back if the request fails.

The backend propagates the flag to every transaction sharing the row's
category/amount/merchant; the client is NOT required to mark those sibling rows
optimistically, but they MUST reflect the new state once the list refetches.

#### Scenario: User marks a recurring charge as fixed
- **Given** a transaction that is not yet a fixed expense
- **When** the user opens the row's ⋮ menu and taps "Mark as fixed expense"
- **Then** the row shows the fixed-expense indicator immediately and `PATCH /transactions/:id` is called with `{ isFixedExpense: true }`

#### Scenario: User unmarks a fixed expense
- **Given** a transaction already flagged as a fixed expense
- **When** the user opens the ⋮ menu and taps "Unmark fixed expense"
- **Then** the indicator is removed from the row and `PATCH /transactions/:id` is called with `{ isFixedExpense: false }`

### Requirement: Fixed-expense indicator
A transaction whose `isFixedExpense` is `true` MUST display a distinct, stable
indicator (icon) on its row, visually separate from the category badge and
amount, so fixed expenses are recognizable at a glance. Transactions that are not
flagged MUST NOT show the indicator.

#### Scenario: Fixed expense is visually distinguished
- **Given** a list containing one fixed-expense transaction and several one-off transactions
- **When** the list renders
- **Then** only the fixed-expense row shows the indicator icon
