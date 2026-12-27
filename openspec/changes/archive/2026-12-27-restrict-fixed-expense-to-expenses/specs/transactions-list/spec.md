# Transactions List — Delta

## ADDED Requirements

### Requirement: Fixed-expense option hidden for income
The per-row options sheet MUST NOT offer the "Mark as fixed expense" toggle for
income (credit / positive-amount) transactions, since a fixed expense is by
definition an expense. The option MUST remain available for expense (debit) rows.
This restriction applies only to the fixed-expense toggle; the recurrent toggle
MUST stay available on income rows.

#### Scenario: Income row omits the fixed-expense option
- **Given** a transaction rendered as income (positive amount)
- **When** the user opens the row's ⋮ options sheet
- **Then** no "Mark as fixed expense" toggle is shown, while the other options (including "Mark as recurrent") are

#### Scenario: Expense row keeps the fixed-expense option
- **Given** a transaction rendered as an expense (negative amount)
- **When** the user opens the row's ⋮ options sheet
- **Then** the "Mark as fixed expense" toggle is shown
