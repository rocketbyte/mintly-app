# Transactions List — Delta

## ADDED Requirements

### Requirement: Filters
Activity MUST filter by period (including a custom range), income or expense, several categories, amount range, card, currency and needing review, and sort by date or amount. Active filters MUST be visible as chips that can be removed one by one.

#### Scenario: Combining filters
- **When** the user chooses last month, expenses, two categories and at least 1,000
- **Then** four chips appear, and removing one updates the list and its total

#### Scenario: No matches
- **Given** filters that match nothing
- **When** the list loads
- **Then** it says no transaction matches and offers to clear the filters

### Requirement: Totals for what is shown
The list MUST show the income, expenses and count of the whole filtered set, from the server, per currency.

#### Scenario: More than one page
- **Given** 120 matching transactions with 50 loaded
- **Then** the totals describe the 120

### Requirement: One meaning per period
The same period name MUST cover the same dates everywhere, with today included.

#### Scenario: Last 7 days
- **Given** today is December 27
- **When** the user chooses Last 7 days on any screen
- **Then** it covers December 21 to 27

### Requirement: Complete transaction form
Adding and editing MUST allow any past date, the wallet's currency by default, a card, and a note, and MUST show each problem beside its field without losing what was typed.

#### Scenario: Server rejects the amount
- **Given** the server rejects a transaction
- **When** the answer arrives
- **Then** the form stays open with the message beside the field and the other fields unchanged

### Requirement: Review doubtful transactions
A transaction that needs review MUST say so and offer Confirm and Edit.

#### Scenario: Confirming
- **When** the user confirms it
- **Then** the mark disappears without changing its data
