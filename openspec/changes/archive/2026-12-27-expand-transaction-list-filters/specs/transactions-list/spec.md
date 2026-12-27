# Transactions List — Delta

## ADDED Requirements

### Requirement: Transaction-type filter
The screen MUST offer a transaction-type filter presented as a compact pill,
consistent with the date and category pills, that opens the shared bottom sheet
with exactly three single-select options: **All types** (default), **Fixed
expenses**, and **Recurrent**. Selecting Fixed expenses MUST scope the list to
transactions with `isFixedExpense: true`; selecting Recurrent MUST scope it to
transactions with `isRecurrent: true`. The scoping MUST be applied server-side —
the request carries `isFixedExpense=true` or `isRecurrent=true` — so pagination
and the empty-result state operate on the filtered set, consistent with the
other filters.

The pill MUST reflect the active selection (label plus active/accent state) and
MUST offer a one-tap clear back to All types. The type filter MUST combine with
the date-scope, category, and search filters, and changing it MUST reset
pagination. All option and pill labels MUST be localized (en/es).

#### Scenario: User views only fixed expenses
- **Given** the transactions screen with a mixed list
- **When** the user taps the type pill and selects "Fixed expenses"
- **Then** the list refetches with `isFixedExpense=true` and shows only fixed-expense rows, and the pill shows "Fixed expenses" in its active state

#### Scenario: User views only recurrent transactions
- **Given** the transactions screen
- **When** the user selects "Recurrent" from the type sheet
- **Then** the list refetches with `isRecurrent=true` and shows only recurrent rows

#### Scenario: Type filter combines with other filters
- **Given** the date scope is "This month" and category is "Subscriptions"
- **When** the user selects "Fixed expenses"
- **Then** the request carries the date range, the category, and `isFixedExpense=true`, and the list shows only rows matching all three

#### Scenario: Clearing the type filter
- **Given** the type filter is set to "Recurrent"
- **When** the user taps the pill's clear control (or chooses "All types")
- **Then** the filter resets, the pill returns to its inactive state, and the list shows all transaction types again

#### Scenario: No matches shows the empty state
- **Given** the user has no recurrent transactions in the selected date range
- **When** the type filter is "Recurrent"
- **Then** the "no transactions match" message appears with the clear-filters CTA

## MODIFIED Requirements

### Requirement: Date-scope filter
The screen MUST offer a date-scope filter presented as a compact pill that opens the shared bottom sheet.
The options MUST include All time, Last 7 days, Last 30 days, This month, and
**Last month**, and the pill's label MUST reflect the current selection
dynamically (it MUST NOT show a hardcoded month name). "Last month" MUST scope
the list to the previous calendar month — from its first day through its last
day, inclusive — computed from the current date at selection time and sent to the
API as `startDate`/`endDate`. Selecting any option MUST scope the list to that
range and dismiss the sheet. The date pill MUST sit on the single filter row
beneath the search bar together with the other filter pills.

#### Scenario: Scoping to the last 7 days
- **Given** the transactions screen
- **When** the user taps the date pill and selects "Last 7 days"
- **Then** the list shows only transactions from the last 7 days and the pill label reads "Last 7 days"

#### Scenario: Scoping to last month
- **Given** today is 2026-07-16
- **When** the user selects "Last month" from the date sheet
- **Then** the list requests `startDate=2026-06-01&endDate=2026-06-30` and shows only June 2026 transactions, and the pill reads "Last month"

#### Scenario: Last month handles year boundaries
- **Given** today is any day in January
- **When** the user selects "Last month"
- **Then** the range covers December 1 through December 31 of the previous year

#### Scenario: Date label is not hardcoded
- **Given** the date filter is set to "This month"
- **When** the pill renders in any calendar month
- **Then** its label reads "This month" rather than a fixed month abbreviation
