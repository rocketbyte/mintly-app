# Transactions List — Delta

## MODIFIED Requirements

### Requirement: Filters
Activity MUST filter by period (including a custom range), income or expense, several categories, amount range, card, currency, every month, recurring and needing review, and sort by date or amount. Period, category, type and paid with MUST always be visible, in the same place and order, and each MUST say its current choice. Any other filter in use MUST be shown after them and be removable by itself. When the choice differs from the starting one, one action MUST return to it. The search is not part of it: it has its own way to be emptied.

#### Scenario: Combining filters
- **When** the user chooses last month, expenses, two categories and at least 1,000
- **Then** the four fixed filters read "Last month", "2 categories", "Expenses" and "Paid with", an amount filter follows them, and removing it updates the list and its total

#### Scenario: Clearing
- **Given** last month and groceries are chosen
- **When** the user presses Clear
- **Then** the list shows every category of this month, newest first, and Clear disappears

#### Scenario: No matches
- **Given** filters that match nothing
- **When** the list loads
- **Then** it says no transaction matches and offers to clear the filters and the search

#### Scenario: Nothing yet this month
- **Given** the starting choice, and no transaction this month
- **When** the list loads
- **Then** it says that there are none this month, and offers to add one or to see all of them

## ADDED Requirements

### Requirement: Each filter asks one question
Pressing a filter MUST open only its own choices. A filter with a single choice MUST apply it at once. A filter with several choices or typed values MUST wait for the user to confirm, and closing it without confirming MUST change nothing.

#### Scenario: Single choice
- **When** the user presses the period and then Last month
- **Then** the choices close and the list shows last month

#### Scenario: Closing without confirming
- **Given** the categories are open and Food was marked
- **When** the user closes them without confirming
- **Then** the list and the filter stay as they were

#### Scenario: Keyboard on desktop
- **Given** the choices of a filter are open on desktop
- **When** the user presses Escape
- **Then** they close and the focus returns to that filter

### Requirement: The result is known before confirming
While several choices are being made, the button that confirms them MUST say how many transactions they leave. It MUST work while the number is not known yet, and MUST NOT show the number of an earlier choice.

#### Scenario: Two categories
- **Given** 17 transactions of groceries and food this month
- **When** the user marks both
- **Then** the button reads "Show 17 transactions"

#### Scenario: Slow connection
- **Given** the count has not arrived
- **When** the user presses the button
- **Then** the filters are applied

### Requirement: All filters in one place
One control MUST list every filter with its current choice, and let the user change any of them from there.

#### Scenario: Looking for the amount
- **When** the user opens all filters
- **Then** each filter is one row with its name and its choice, and pressing Amount asks for its limits

### Requirement: A table on wide screens
From 1024 px the list MUST be a table with name, category, paid with, date and amount in columns. Its date and amount headings MUST change the order and say which one is active.

#### Scenario: Largest first
- **When** the user presses the heading Amount
- **Then** the largest amounts come first, and the heading says so to a screen reader too

#### Scenario: Phone
- **Given** a screen under 1024 px
- **Then** each transaction is a row with its category and how it was paid under the name, and nothing scrolls sideways except the filters
