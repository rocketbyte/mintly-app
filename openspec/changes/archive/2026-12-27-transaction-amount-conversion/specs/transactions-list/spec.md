# Transactions List — Delta

## ADDED Requirements

### Requirement: Convert amount action
The transaction row's options sheet MUST offer a "Convert amount" action that applies a user-supplied conversion rate to the transaction's amount.
The action MUST let the user choose an operation — multiply or divide — and enter
a positive rate, and MUST show a live preview of the resulting amount before
confirming. On confirm it MUST patch the transaction's amount (new magnitude =
current magnitude × or ÷ the rate) via the API and update the row in place. The
transaction's direction (income vs expense sign) MUST be preserved; only the
magnitude changes. Confirm MUST be disabled until a positive rate is entered. The
step MUST be presented within the same options bottom sheet, consistent with the
other row actions on both web and mobile.

#### Scenario: Multiply to convert an amount
- **Given** an expense of 1 in the options sheet
- **When** the user opens "Convert amount", chooses multiply, enters 58.5, and confirms
- **Then** the amount becomes 58.5 (still an expense) and the row updates in place

#### Scenario: Divide to convert an amount
- **Given** an amount of 117
- **When** the user chooses divide and enters 2
- **Then** the previewed and saved amount is 58.5

#### Scenario: Confirm is blocked without a valid rate
- **Given** the Convert step is open with an empty or zero rate
- **When** the user tries to confirm
- **Then** the confirm control is disabled and nothing is patched

#### Scenario: Direction is preserved
- **Given** an income transaction
- **When** it is converted
- **Then** it remains income (positive) after the conversion
