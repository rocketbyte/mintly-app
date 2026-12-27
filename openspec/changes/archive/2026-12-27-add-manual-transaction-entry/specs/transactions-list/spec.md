# Transactions List — Delta

## MODIFIED Requirements

### Requirement: Manual add
The Transactions screen MUST expose an "Add transaction" call-to-action,
realized as a floating action button (FAB), that is available to every
authenticated user (it MUST NOT be gated behind admin role like the edit and
delete actions). Activating it MUST open a transaction-entry form presented on
the shared bottom-sheet surface (a draggable, spring-in sheet on mobile; a
centered dialog on web).

The form MUST collect: an amount, a direction toggle (Expense / Income), a
merchant, a category chosen from the backend's supported categories, and a date
(at minimum a Today / Yesterday quick-select). It MUST also accept an optional
note. Submit MUST be disabled until the amount is greater than zero and the
merchant is non-empty. On submit, the entry MUST be created via the API with
`source: "manual"` and the direction mapped to `transactionType`
(`credit` = income, `debit` = expense); the created entry MUST appear in the
visible list and dependent balances/budgets MUST refresh. While the create
request is in flight the submit control MUST show a busy state, and a failure
MUST surface an error without losing the entered values.

#### Scenario: User logs a cash expense
- **Given** an authenticated user on the Transactions screen
- **When** they tap the Add FAB, enter amount 12, keep "Expense", set merchant "Chipotle", pick the "Food & Dining" category, leave the date on "Today", and submit
- **Then** a transaction is created with `source: "manual"` and `transactionType: "debit"`, the sheet closes, and the new row appears in the list

#### Scenario: User logs manual income
- **Given** the Add transaction form is open
- **When** the user toggles to "Income", enters an amount and merchant, and submits
- **Then** the entry is created with `transactionType: "credit"` and is counted as income in the balance

#### Scenario: Submit is blocked until required fields are valid
- **Given** the Add transaction form is open with an empty merchant or a zero/blank amount
- **When** the user attempts to submit
- **Then** the submit control is disabled and no request is made

#### Scenario: Entry point is available to all users
- **Given** a non-admin authenticated user on the Transactions screen
- **When** the screen renders
- **Then** the Add transaction FAB is visible and usable
