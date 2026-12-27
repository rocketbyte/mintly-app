# Transactions List — Delta

## MODIFIED Requirements

### Requirement: Category filter
The screen MUST offer a category filter presented as a single compact control (a dropdown "pill"), not an inline strip listing every category.
Activating the pill MUST open the shared bottom sheet listing the supported
categories, each with its colour badge, plus an "All categories" option that
clears the filter. Selecting a category MUST scope the list to that category and
dismiss the sheet. The pill MUST reflect the active selection (the category's
badge and label) and present an active/accent state when a category is set, with
a one-tap control to clear back to all.

#### Scenario: Filtering to one category
- **Given** the transactions screen
- **When** the user taps the category pill and selects "Groceries" from the sheet
- **Then** the list shows only Groceries transactions and the pill shows the Groceries badge and label in its active state

#### Scenario: Clearing the category filter
- **Given** a category filter is active
- **When** the user taps the pill's clear control (or chooses "All categories")
- **Then** the filter resets and the list shows all categories again

## ADDED Requirements

### Requirement: Date-scope filter
The screen MUST offer a date-scope filter presented as a compact pill that opens the shared bottom sheet.
The options MUST include All time, Last 7 days, Last 30 days, and This month, and
the pill's label MUST reflect the current selection dynamically (it MUST NOT show
a hardcoded month name). Selecting an option MUST scope the list to that range and
dismiss the sheet. The date pill and the category pill MUST sit together on a
single row beneath the search bar.

#### Scenario: Scoping to the last 7 days
- **Given** the transactions screen
- **When** the user taps the date pill and selects "Last 7 days"
- **Then** the list shows only transactions from the last 7 days and the pill label reads "Last 7 days"

#### Scenario: Date label is not hardcoded
- **Given** the date filter is set to "This month"
- **When** the pill renders in any calendar month
- **Then** its label reads "This month" rather than a fixed month abbreviation
